from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends, status, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from sqlalchemy.orm import selectinload
from typing import Optional, List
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
    PractitionerCreate,
    PractitionerUpdate,
    PractitionerResponse,
    PractitionerWithUserResponse,
    PractitionerListResponse
)
from shared.utils import CurrentUser, DatabaseSession, RoleChecker


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Starting Practitioner Service...")
    yield
    # Shutdown
    print("Shutting down Practitioner Service...")
    await db_manager.close()


app = FastAPI(
    title="Practitioner Service",
    description="Practitioner management microservice",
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
    return {"status": "healthy", "service": "practitioner"}


@app.post("/practitioners", response_model=PractitionerResponse, status_code=status.HTTP_201_CREATED)
async def create_practitioner(
    practitioner_data: PractitionerCreate,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin"]))
):
    """Create a new practitioner (requires admin role)."""
    # Check if user exists
    result = await db.execute(
        select(User).where(User.user_id == practitioner_data.user_id)
    )
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check if practitioner already exists
    result = await db.execute(
        select(ASDPractitioner).where(ASDPractitioner.user_id == practitioner_data.user_id)
    )
    existing_practitioner = result.scalar_one_or_none()
    
    if existing_practitioner:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Practitioner already exists for this user"
        )
    
    # Create new practitioner
    new_practitioner = ASDPractitioner(
        user_id=practitioner_data.user_id
    )
    
    db.add(new_practitioner)
    await db.commit()
    await db.refresh(new_practitioner)
    
    return PractitionerResponse(
        practitioner_id=new_practitioner.practitioner_id,
        user_id=new_practitioner.user_id
    )


@app.get("/practitioners", response_model=PractitionerListResponse)
async def get_practitioners(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    db: DatabaseSession = None,
    current_user: CurrentUser = None
):
    """Get all practitioners with pagination."""
    # Build query
    query = select(ASDPractitioner).options(selectinload(ASDPractitioner.user))
    
    # Add search filter if provided
    if search:
        query = query.join(User).where(
            User.first_name.contains(search) |
            User.last_name.contains(search) |
            User.email_address.contains(search)
        )
    
    # Get total count
    count_query = select(func.count()).select_from(ASDPractitioner)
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
    practitioners = result.scalars().all()
    
    # Format response
    practitioner_responses = []
    for practitioner in practitioners:
        practitioner_response = PractitionerWithUserResponse(
            practitioner_id=practitioner.practitioner_id,
            user_id=practitioner.user_id,
            user={
                "user_id": practitioner.user.user_id,
                "first_name": practitioner.user.first_name,
                "middle_name": practitioner.user.middle_name,
                "last_name": practitioner.user.last_name,
                "email_address": practitioner.user.email_address,
                "dob": practitioner.user.dob,
                "sex": practitioner.user.sex.value if hasattr(practitioner.user.sex, 'value') else practitioner.user.sex,
                "country": practitioner.user.country,
                "street_address": practitioner.user.street_address,
                "city": practitioner.user.city,
                "state": practitioner.user.state,
                "zip_code": practitioner.user.zip_code
            }
        )
        practitioner_responses.append(practitioner_response)
    
    return PractitionerListResponse(
        total=total,
        practitioners=practitioner_responses,
        page=page,
        per_page=per_page
    )


@app.get("/practitioners/{practitioner_id}", response_model=PractitionerWithUserResponse)
async def get_practitioner(
    practitioner_id: int,
    db: DatabaseSession = None,
    current_user: CurrentUser = None
):
    """Get a specific practitioner by ID."""
    # Get practitioner with user info
    result = await db.execute(
        select(ASDPractitioner)
        .options(selectinload(ASDPractitioner.user))
        .where(ASDPractitioner.practitioner_id == practitioner_id)
    )
    practitioner = result.scalar_one_or_none()
    
    if not practitioner:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Practitioner not found"
        )
    
    return PractitionerWithUserResponse(
        practitioner_id=practitioner.practitioner_id,
        user_id=practitioner.user_id,
        user={
            "user_id": practitioner.user.user_id,
            "first_name": practitioner.user.first_name,
            "middle_name": practitioner.user.middle_name,
            "last_name": practitioner.user.last_name,
            "email_address": practitioner.user.email_address,
            "dob": practitioner.user.dob,
            "sex": practitioner.user.sex.value if hasattr(practitioner.user.sex, 'value') else practitioner.user.sex,
            "country": practitioner.user.country,
            "street_address": practitioner.user.street_address,
            "city": practitioner.user.city,
            "state": practitioner.user.state,
            "zip_code": practitioner.user.zip_code
        }
    )


@app.get("/practitioners/{practitioner_id}/patients")
async def get_practitioner_patients(
    practitioner_id: int,
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    db: DatabaseSession = None,
    current_user: CurrentUser = None
):
    """Get all patients assigned to a practitioner."""
    # Verify practitioner exists
    practitioner_result = await db.execute(
        select(ASDPractitioner).where(ASDPractitioner.practitioner_id == practitioner_id)
    )
    practitioner = practitioner_result.scalar_one_or_none()
    
    if not practitioner:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Practitioner not found"
        )
    
    # Get patient assignments with user info
    query = (
        select(ASDPatient)
        .join(PatientPractitioner, PatientPractitioner.patient_id == ASDPatient.patient_id)
        .options(selectinload(ASDPatient.user))
        .where(PatientPractitioner.practitioner_id == practitioner_id)
    )
    
    # Get total count
    count_query = (
        select(func.count())
        .select_from(PatientPractitioner)
        .where(PatientPractitioner.practitioner_id == practitioner_id)
    )
    
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Apply pagination
    query = query.offset((page - 1) * per_page).limit(per_page)
    
    # Execute query
    result = await db.execute(query)
    patients = result.scalars().all()
    
    # Format response
    patient_list = []
    for patient in patients:
        patient_dict = {
            "patient_id": patient.patient_id,
            "user_id": patient.user_id,
            "enrollment_date": patient.enrollment_date,
            "user": {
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
        }
        patient_list.append(patient_dict)
    
    return {
        "total": total,
        "patients": patient_list,
        "page": page,
        "per_page": per_page
    }


@app.delete("/practitioners/{practitioner_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_practitioner(
    practitioner_id: int,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin"]))
):
    """Delete a practitioner (requires admin role)."""
    # Get practitioner
    result = await db.execute(
        select(ASDPractitioner).where(ASDPractitioner.practitioner_id == practitioner_id)
    )
    practitioner = result.scalar_one_or_none()
    
    if not practitioner:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Practitioner not found"
        )
    
    await db.delete(practitioner)
    await db.commit()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)