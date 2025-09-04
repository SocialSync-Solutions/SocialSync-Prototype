from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends, status, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from sqlalchemy.orm import selectinload
from typing import Optional, List
from datetime import date
import sys
import os

# Add parent directory to path to import shared modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from shared.database import (
    db_manager, 
    get_db, 
    User, 
    ASDPatient, 
    ASDPractitioner,
    PatientPractitioner
)
from shared.schemas import (
    PatientCreate,
    PatientUpdate,
    PatientResponse,
    PatientWithUserResponse,
    PatientListResponse,
    PatientPractitionerAssignment,
    PatientPractitionerResponse
)
from shared.utils import CurrentUser, DatabaseSession, RoleChecker


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Starting Patient Service...")
    yield
    # Shutdown
    print("Shutting down Patient Service...")
    await db_manager.close()


app = FastAPI(
    title="Patient Service",
    description="Patient management microservice",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "patient"}


@app.post("/patients", response_model=PatientResponse, status_code=status.HTTP_201_CREATED)
async def create_patient(
    patient_data: PatientCreate,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin", "practitioner"]))
):
    """Create a new patient (requires admin or practitioner role)."""
    # Check if user exists
    result = await db.execute(
        select(User).where(User.user_id == patient_data.user_id)
    )
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check if patient already exists
    result = await db.execute(
        select(ASDPatient).where(ASDPatient.user_id == patient_data.user_id)
    )
    existing_patient = result.scalar_one_or_none()
    
    if existing_patient:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Patient already exists for this user"
        )
    
    # Create new patient
    new_patient = ASDPatient(
        user_id=patient_data.user_id,
        enrollment_date=patient_data.enrollment_date
    )
    
    db.add(new_patient)
    await db.commit()
    await db.refresh(new_patient)
    
    return PatientResponse(
        patient_id=new_patient.patient_id,
        user_id=new_patient.user_id,
        enrollment_date=new_patient.enrollment_date
    )


@app.get("/patients", response_model=PatientListResponse)
async def get_patients(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin", "practitioner"]))
):
    """Get all patients with pagination (requires admin or practitioner role)."""
    # Build query
    query = select(ASDPatient).options(selectinload(ASDPatient.user))
    
    # Add search filter if provided
    if search:
        query = query.join(User).where(
            User.first_name.contains(search) |
            User.last_name.contains(search) |
            User.email_address.contains(search)
        )
    
    # Get total count
    count_query = select(func.count()).select_from(ASDPatient)
    if search:
        count_query = count_query.join(User).where(
            User.first_name.contains(search) |
            User.last_name.contains(search) |
            User.email_address.contains(search)
        )
    
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Apply pagination
    query = query.offset((page - 1) * per_page).limit(per_page)
    
    # Execute query
    result = await db.execute(query)
    patients = result.scalars().all()
    
    # Format response
    patient_responses = []
    for patient in patients:
        patient_response = PatientWithUserResponse(
            patient_id=patient.patient_id,
            user_id=patient.user_id,
            enrollment_date=patient.enrollment_date,
            user={
                "user_id": patient.user.user_id,
                "first_name": patient.user.first_name,
                "middle_name": patient.user.middle_name,
                "last_name": patient.user.last_name,
                "email_address": patient.user.email_address,
                "dob": patient.user.dob,
                "sex": patient.user.sex.value if hasattr(patient.user.sex, 'value') else patient.user.sex,
                "country": patient.user.country,
                "street_address": patient.user.street_address,
                "city": patient.user.city,
                "state": patient.user.state,
                "zip_code": patient.user.zip_code
            }
        )
        patient_responses.append(patient_response)
    
    return PatientListResponse(
        total=total,
        patients=patient_responses,
        page=page,
        per_page=per_page
    )


@app.get("/patients/{patient_id}", response_model=PatientWithUserResponse)
async def get_patient(
    patient_id: int,
    db: DatabaseSession = None,
    current_user: CurrentUser = None
):
    """Get a specific patient by ID."""
    # Get patient with user info
    result = await db.execute(
        select(ASDPatient)
        .options(selectinload(ASDPatient.user))
        .where(ASDPatient.patient_id == patient_id)
    )
    patient = result.scalar_one_or_none()
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # Check authorization: patient can see own data, practitioners can see their patients
    # For now, allow if current user is the patient or has practitioner role
    # TODO: Implement proper patient-practitioner relationship check
    
    return PatientWithUserResponse(
        patient_id=patient.patient_id,
        user_id=patient.user_id,
        enrollment_date=patient.enrollment_date,
        user={
            "user_id": patient.user.user_id,
            "first_name": patient.user.first_name,
            "middle_name": patient.user.middle_name,
            "last_name": patient.user.last_name,
            "email_address": patient.user.email_address,
            "dob": patient.user.dob,
            "sex": patient.user.sex.value if hasattr(patient.user.sex, 'value') else patient.user.sex,
            "country": patient.user.country,
            "street_address": patient.user.street_address,
            "city": patient.user.city,
            "state": patient.user.state,
            "zip_code": patient.user.zip_code
        }
    )


@app.put("/patients/{patient_id}", response_model=PatientResponse)
async def update_patient(
    patient_id: int,
    patient_data: PatientUpdate,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin", "practitioner"]))
):
    """Update patient information (requires admin or practitioner role)."""
    # Get patient
    result = await db.execute(
        select(ASDPatient).where(ASDPatient.patient_id == patient_id)
    )
    patient = result.scalar_one_or_none()
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # Update fields
    if patient_data.enrollment_date is not None:
        patient.enrollment_date = patient_data.enrollment_date
    
    await db.commit()
    await db.refresh(patient)
    
    return PatientResponse(
        patient_id=patient.patient_id,
        user_id=patient.user_id,
        enrollment_date=patient.enrollment_date
    )


@app.delete("/patients/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_patient(
    patient_id: int,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin"]))
):
    """Delete a patient (requires admin role)."""
    # Get patient
    result = await db.execute(
        select(ASDPatient).where(ASDPatient.patient_id == patient_id)
    )
    patient = result.scalar_one_or_none()
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    await db.delete(patient)
    await db.commit()


@app.post("/patients/{patient_id}/practitioners", response_model=PatientPractitionerResponse)
async def assign_practitioner_to_patient(
    patient_id: int,
    assignment: PatientPractitionerAssignment,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin", "practitioner"]))
):
    """Assign a practitioner to a patient."""
    # Verify patient exists
    patient_result = await db.execute(
        select(ASDPatient).where(ASDPatient.patient_id == patient_id)
    )
    patient = patient_result.scalar_one_or_none()
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # Verify practitioner exists
    practitioner_result = await db.execute(
        select(ASDPractitioner).where(ASDPractitioner.practitioner_id == assignment.practitioner_id)
    )
    practitioner = practitioner_result.scalar_one_or_none()
    
    if not practitioner:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Practitioner not found"
        )
    
    # Check if assignment already exists
    existing_result = await db.execute(
        select(PatientPractitioner).where(
            and_(
                PatientPractitioner.patient_id == patient_id,
                PatientPractitioner.practitioner_id == assignment.practitioner_id
            )
        )
    )
    existing = existing_result.scalar_one_or_none()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Assignment already exists"
        )
    
    # Create assignment
    new_assignment = PatientPractitioner(
        patient_id=patient_id,
        practitioner_id=assignment.practitioner_id
    )
    
    db.add(new_assignment)
    await db.commit()
    
    return PatientPractitionerResponse(
        patient_id=patient_id,
        practitioner_id=assignment.practitioner_id
    )


@app.get("/patients/{patient_id}/practitioners", response_model=List[PatientPractitionerResponse])
async def get_patient_practitioners(
    patient_id: int,
    db: DatabaseSession = None,
    current_user: CurrentUser = None
):
    """Get all practitioners assigned to a patient."""
    # Verify patient exists
    patient_result = await db.execute(
        select(ASDPatient).where(ASDPatient.patient_id == patient_id)
    )
    patient = patient_result.scalar_one_or_none()
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # Get assignments
    result = await db.execute(
        select(PatientPractitioner).where(PatientPractitioner.patient_id == patient_id)
    )
    assignments = result.scalars().all()
    
    return [
        PatientPractitionerResponse(
            patient_id=assignment.patient_id,
            practitioner_id=assignment.practitioner_id
        )
        for assignment in assignments
    ]


@app.delete("/patients/{patient_id}/practitioners/{practitioner_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_practitioner_from_patient(
    patient_id: int,
    practitioner_id: int,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin", "practitioner"]))
):
    """Remove a practitioner assignment from a patient."""
    # Get assignment
    result = await db.execute(
        select(PatientPractitioner).where(
            and_(
                PatientPractitioner.patient_id == patient_id,
                PatientPractitioner.practitioner_id == practitioner_id
            )
        )
    )
    assignment = result.scalar_one_or_none()
    
    if not assignment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Assignment not found"
        )
    
    await db.delete(assignment)
    await db.commit()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)