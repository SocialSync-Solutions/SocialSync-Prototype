from datetime import date
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict
from .user_schemas import UserResponse


class PatientBase(BaseModel):
    enrollment_date: date


class PatientCreate(PatientBase):
    user_id: int


class PatientUpdate(BaseModel):
    enrollment_date: Optional[date] = None


class PatientResponse(PatientBase):
    patient_id: int
    user_id: int
    model_config = ConfigDict(from_attributes=True)


class PatientWithUserResponse(PatientResponse):
    user: UserResponse


class PatientPractitionerAssignment(BaseModel):
    patient_id: int
    practitioner_id: int


class PatientPractitionerResponse(BaseModel):
    patient_id: int
    practitioner_id: int
    model_config = ConfigDict(from_attributes=True)


class PatientListResponse(BaseModel):
    total: int
    patients: List[PatientWithUserResponse]
    page: int = 1
    per_page: int = 10