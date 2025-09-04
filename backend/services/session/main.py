from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends, status, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, func
from sqlalchemy.orm import selectinload
from typing import Optional, List
from datetime import date, time
import sys
import os

# Add parent directory to path to import shared modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from shared.database import (
    db_manager,
    get_db,
    Session,
    ASDPatient,
    ASDPractitioner
)
from shared.schemas import (
    SessionCreate,
    SessionUpdate,
    SessionResponse,
    SessionWithDetailsResponse,
    SessionListResponse,
    SessionAvailabilityCheck,
    SessionAvailabilityResponse
)
from shared.utils import CurrentUser, DatabaseSession, RoleChecker


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Starting Session Service...")
    yield
    # Shutdown
    print("Shutting down Session Service...")
    await db_manager.close()


app = FastAPI(
    title="Session Service",
    description="Session scheduling and management microservice",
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
    return {"status": "healthy", "service": "session"}


@app.post("/sessions", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
async def create_session(
    session_data: SessionCreate,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin", "practitioner"]))
):
    """Create a new session (requires admin or practitioner role)."""
    # Verify patient exists
    patient_result = await db.execute(
        select(ASDPatient).where(ASDPatient.patient_id == session_data.patient_id)
    )
    if not patient_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # Verify practitioner exists
    practitioner_result = await db.execute(
        select(ASDPractitioner).where(ASDPractitioner.practitioner_id == session_data.practitioner_id)
    )
    if not practitioner_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Practitioner not found"
        )
    
    # Check for time conflicts
    conflict_query = select(Session).where(
        and_(
            Session.practitioner_id == session_data.practitioner_id,
            Session.session_date == session_data.session_date,
            or_(
                and_(
                    Session.session_start_time <= session_data.session_start_time,
                    Session.session_end_time > session_data.session_start_time
                ),
                and_(
                    Session.session_start_time < session_data.session_end_time,
                    Session.session_end_time >= session_data.session_end_time
                ),
                and_(
                    Session.session_start_time >= session_data.session_start_time,
                    Session.session_end_time <= session_data.session_end_time
                )
            )
        )
    )
    
    conflict_result = await db.execute(conflict_query)
    if conflict_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Session time conflicts with an existing session"
        )
    
    # Create new session
    new_session = Session(
        patient_id=session_data.patient_id,
        practitioner_id=session_data.practitioner_id,
        session_date=session_data.session_date,
        session_start_time=session_data.session_start_time,
        session_end_time=session_data.session_end_time
    )
    
    db.add(new_session)
    await db.commit()
    await db.refresh(new_session)
    
    return SessionResponse(
        session_id=new_session.session_id,
        patient_id=new_session.patient_id,
        practitioner_id=new_session.practitioner_id,
        session_date=new_session.session_date,
        session_start_time=new_session.session_start_time,
        session_end_time=new_session.session_end_time
    )


@app.get("/sessions", response_model=SessionListResponse)
async def get_sessions(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    patient_id: Optional[int] = None,
    practitioner_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: DatabaseSession = None,
    current_user: CurrentUser = None
):
    """Get sessions with filtering and pagination."""
    # Build query
    query = select(Session).options(
        selectinload(Session.patient).selectinload(ASDPatient.user),
        selectinload(Session.practitioner).selectinload(ASDPractitioner.user)
    )
    
    # Apply filters
    filters = []
    if patient_id:
        filters.append(Session.patient_id == patient_id)
    if practitioner_id:
        filters.append(Session.practitioner_id == practitioner_id)
    if start_date:
        filters.append(Session.session_date >= start_date)
    if end_date:
        filters.append(Session.session_date <= end_date)
    
    if filters:
        query = query.where(and_(*filters))
    
    # Get total count
    count_query = select(func.count()).select_from(Session)
    if filters:
        count_query = count_query.where(and_(*filters))
    
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Apply pagination and sorting
    query = query.order_by(Session.session_date.desc(), Session.session_start_time.desc())
    query = query.offset((page - 1) * per_page).limit(per_page)
    
    # Execute query
    result = await db.execute(query)
    sessions = result.scalars().all()
    
    # Format response
    session_responses = []
    for session in sessions:
        session_response = SessionWithDetailsResponse(
            session_id=session.session_id,
            patient_id=session.patient_id,
            practitioner_id=session.practitioner_id,
            session_date=session.session_date,
            session_start_time=session.session_start_time,
            session_end_time=session.session_end_time,
            patient={
                "patient_id": session.patient.patient_id,
                "user_id": session.patient.user_id,
                "enrollment_date": session.patient.enrollment_date
            } if session.patient else None,
            practitioner={
                "practitioner_id": session.practitioner.practitioner_id,
                "user_id": session.practitioner.user_id
            } if session.practitioner else None
        )
        session_responses.append(session_response)
    
    return SessionListResponse(
        total=total,
        sessions=session_responses,
        page=page,
        per_page=per_page
    )


@app.get("/sessions/{session_id}", response_model=SessionWithDetailsResponse)
async def get_session(
    session_id: int,
    db: DatabaseSession = None,
    current_user: CurrentUser = None
):
    """Get a specific session by ID."""
    # Get session with related data
    result = await db.execute(
        select(Session)
        .options(
            selectinload(Session.patient).selectinload(ASDPatient.user),
            selectinload(Session.practitioner).selectinload(ASDPractitioner.user)
        )
        .where(Session.session_id == session_id)
    )
    session = result.scalar_one_or_none()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    return SessionWithDetailsResponse(
        session_id=session.session_id,
        patient_id=session.patient_id,
        practitioner_id=session.practitioner_id,
        session_date=session.session_date,
        session_start_time=session.session_start_time,
        session_end_time=session.session_end_time,
        patient={
            "patient_id": session.patient.patient_id,
            "user_id": session.patient.user_id,
            "enrollment_date": session.patient.enrollment_date
        } if session.patient else None,
        practitioner={
            "practitioner_id": session.practitioner.practitioner_id,
            "user_id": session.practitioner.user_id
        } if session.practitioner else None
    )


@app.put("/sessions/{session_id}", response_model=SessionResponse)
async def update_session(
    session_id: int,
    session_data: SessionUpdate,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin", "practitioner"]))
):
    """Update session information (requires admin or practitioner role)."""
    # Get session
    result = await db.execute(
        select(Session).where(Session.session_id == session_id)
    )
    session = result.scalar_one_or_none()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    # Update fields
    if session_data.patient_id is not None:
        session.patient_id = session_data.patient_id
    if session_data.practitioner_id is not None:
        session.practitioner_id = session_data.practitioner_id
    if session_data.session_date is not None:
        session.session_date = session_data.session_date
    if session_data.session_start_time is not None:
        session.session_start_time = session_data.session_start_time
    if session_data.session_end_time is not None:
        session.session_end_time = session_data.session_end_time
    
    # Check for time conflicts if time/date/practitioner was changed
    if any([session_data.practitioner_id, session_data.session_date, 
            session_data.session_start_time, session_data.session_end_time]):
        
        conflict_query = select(Session).where(
            and_(
                Session.session_id != session_id,
                Session.practitioner_id == session.practitioner_id,
                Session.session_date == session.session_date,
                or_(
                    and_(
                        Session.session_start_time <= session.session_start_time,
                        Session.session_end_time > session.session_start_time
                    ),
                    and_(
                        Session.session_start_time < session.session_end_time,
                        Session.session_end_time >= session.session_end_time
                    ),
                    and_(
                        Session.session_start_time >= session.session_start_time,
                        Session.session_end_time <= session.session_end_time
                    )
                )
            )
        )
        
        conflict_result = await db.execute(conflict_query)
        if conflict_result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Session time conflicts with an existing session"
            )
    
    await db.commit()
    await db.refresh(session)
    
    return SessionResponse(
        session_id=session.session_id,
        patient_id=session.patient_id,
        practitioner_id=session.practitioner_id,
        session_date=session.session_date,
        session_start_time=session.session_start_time,
        session_end_time=session.session_end_time
    )


@app.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_session(
    session_id: int,
    db: DatabaseSession = None,
    _: bool = Depends(RoleChecker(allowed_roles=["admin", "practitioner"]))
):
    """Delete a session (requires admin or practitioner role)."""
    # Get session
    result = await db.execute(
        select(Session).where(Session.session_id == session_id)
    )
    session = result.scalar_one_or_none()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    await db.delete(session)
    await db.commit()


@app.post("/sessions/check-availability", response_model=SessionAvailabilityResponse)
async def check_availability(
    availability_check: SessionAvailabilityCheck,
    db: DatabaseSession = None,
    current_user: CurrentUser = None
):
    """Check if a time slot is available for a practitioner."""
    # Query for conflicting sessions
    conflict_query = select(Session).where(
        and_(
            Session.practitioner_id == availability_check.practitioner_id,
            Session.session_date == availability_check.session_date,
            or_(
                and_(
                    Session.session_start_time <= availability_check.start_time,
                    Session.session_end_time > availability_check.start_time
                ),
                and_(
                    Session.session_start_time < availability_check.end_time,
                    Session.session_end_time >= availability_check.end_time
                ),
                and_(
                    Session.session_start_time >= availability_check.start_time,
                    Session.session_end_time <= availability_check.end_time
                )
            )
        )
    )
    
    result = await db.execute(conflict_query)
    conflicting_sessions = result.scalars().all()
    
    available = len(conflicting_sessions) == 0
    
    return SessionAvailabilityResponse(
        available=available,
        conflicting_sessions=[
            SessionResponse(
                session_id=session.session_id,
                patient_id=session.patient_id,
                practitioner_id=session.practitioner_id,
                session_date=session.session_date,
                session_start_time=session.session_start_time,
                session_end_time=session.session_end_time
            )
            for session in conflicting_sessions
        ] if not available else None
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8004)