from typing import Optional, List
from pydantic import BaseModel, ConfigDict
from .user_schemas import UserResponse


class PractitionerBase(BaseModel):
    pass


class PractitionerCreate(PractitionerBase):
    user_id: int


class PractitionerUpdate(BaseModel):
    pass


class PractitionerResponse(PractitionerBase):
    practitioner_id: int
    user_id: int
    model_config = ConfigDict(from_attributes=True)


class PractitionerWithUserResponse(PractitionerResponse):
    user: UserResponse


class PractitionerListResponse(BaseModel):
    total: int
    practitioners: List[PractitionerWithUserResponse]
    page: int = 1
    per_page: int = 10