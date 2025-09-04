from datetime import date, time, datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict, field_validator
from .patient_schemas import PatientResponse
from .practitioner_schemas import PractitionerResponse


class SessionBase(BaseModel):
    patient_id: int
    practitioner_id: int
    session_date: date
    session_start_time: time
    session_end_time: time

    @field_validator('session_end_time')
    @classmethod
    def validate_end_time(cls, v: time, info) -> time:
        if 'session_start_time' in info.data and v <= info.data['session_start_time']:
            raise ValueError('End time must be after start time')
        return v


class SessionCreate(SessionBase):
    pass


class SessionUpdate(BaseModel):
    patient_id: Optional[int] = None
    practitioner_id: Optional[int] = None
    session_date: Optional[date] = None
    session_start_time: Optional[time] = None
    session_end_time: Optional[time] = None


class SessionResponse(SessionBase):
    session_id: int
    model_config = ConfigDict(from_attributes=True)


class SessionWithDetailsResponse(SessionResponse):
    patient: Optional[PatientResponse] = None
    practitioner: Optional[PractitionerResponse] = None


class SessionListResponse(BaseModel):
    total: int
    sessions: List[SessionWithDetailsResponse]
    page: int = 1
    per_page: int = 10


class SessionAvailabilityCheck(BaseModel):
    practitioner_id: int
    session_date: date
    start_time: time
    end_time: time


class SessionAvailabilityResponse(BaseModel):
    available: bool
    conflicting_sessions: Optional[List[SessionResponse]] = None