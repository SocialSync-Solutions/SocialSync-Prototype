from datetime import date, time
from typing import Optional, List
from sqlalchemy import String, Integer, Date, Time, Enum, ForeignKey, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import ENUM as PostgreSQLEnum
import enum
import os


class SexEnum(enum.Enum):
    MALE = "Male"
    FEMALE = "Female"
    OTHER = "Other"


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "Users"

    user_id: Mapped[int] = mapped_column("User_ID", Integer, primary_key=True, autoincrement=True)
    first_name: Mapped[str] = mapped_column("First_Name", String(255), nullable=False)
    middle_name: Mapped[Optional[str]] = mapped_column("Middle_Name", String(255), nullable=True)
    last_name: Mapped[str] = mapped_column("Last_Name", String(255), nullable=False)
    email_address: Mapped[str] = mapped_column("Email_Address", String(255), nullable=False, unique=True)
    dob: Mapped[date] = mapped_column("Dob", Date, nullable=False)
    sex: Mapped[SexEnum] = mapped_column("Sex", Enum(SexEnum, name='sex_enum', values_callable=lambda x: [e.value for e in x], create_type=False), nullable=False)
    country: Mapped[str] = mapped_column("Country", String(255), nullable=False)
    street_address: Mapped[str] = mapped_column("Street_Address", String(255), nullable=False)
    city: Mapped[str] = mapped_column("City", String(255), nullable=False)
    state: Mapped[str] = mapped_column("State", String(255), nullable=False)
    zip_code: Mapped[str] = mapped_column("Zip_Code", String(10), nullable=False)
    password: Mapped[str] = mapped_column("Password", String(255), nullable=False)

    # Relationships
    asd_patient: Mapped[Optional["ASDPatient"]] = relationship("ASDPatient", back_populates="user", cascade="all, delete-orphan")
    asd_practitioner: Mapped[Optional["ASDPractitioner"]] = relationship("ASDPractitioner", back_populates="user", cascade="all, delete-orphan")


class ASDPatient(Base):
    __tablename__ = "ASD_Patients"

    patient_id: Mapped[int] = mapped_column("Patient_ID", Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column("User_ID", Integer, ForeignKey("Users.User_ID", ondelete="CASCADE"), nullable=False)
    enrollment_date: Mapped[date] = mapped_column("Enrollment_Date", Date, nullable=False)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="asd_patient")
    sessions: Mapped[List["Session"]] = relationship("Session", back_populates="patient", cascade="all, delete-orphan")
    practitioners: Mapped[List["PatientPractitioner"]] = relationship("PatientPractitioner", back_populates="patient", cascade="all, delete-orphan")



class ASDPractitioner(Base):
    __tablename__ = "ASD_Practitioners"

    practitioner_id: Mapped[int] = mapped_column("Practitioner_ID", Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column("User_ID", Integer, ForeignKey("Users.User_ID", ondelete="CASCADE"), nullable=False)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="asd_practitioner")
    sessions: Mapped[List["Session"]] = relationship("Session", back_populates="practitioner", cascade="all, delete-orphan")
    patients: Mapped[List["PatientPractitioner"]] = relationship("PatientPractitioner", back_populates="practitioner", cascade="all, delete-orphan")



class PatientPractitioner(Base):
    __tablename__ = "patient_practitioner"

    patient_id: Mapped[int] = mapped_column("Patient_ID", Integer, ForeignKey("ASD_Patients.Patient_ID", ondelete="CASCADE"), primary_key=True)
    practitioner_id: Mapped[int] = mapped_column("Practitioner_ID", Integer, ForeignKey("ASD_Practitioners.Practitioner_ID", ondelete="CASCADE"), primary_key=True)

    # Relationships
    patient: Mapped["ASDPatient"] = relationship("ASDPatient", back_populates="practitioners")
    practitioner: Mapped["ASDPractitioner"] = relationship("ASDPractitioner", back_populates="patients")


class Session(Base):
    __tablename__ = "Sessions"

    session_id: Mapped[int] = mapped_column("Session_ID", Integer, primary_key=True, autoincrement=True)
    patient_id: Mapped[int] = mapped_column("Patient_ID", Integer, ForeignKey("ASD_Patients.Patient_ID", ondelete="CASCADE"), nullable=False)
    practitioner_id: Mapped[int] = mapped_column("Practitioner_ID", Integer, ForeignKey("ASD_Practitioners.Practitioner_ID", ondelete="CASCADE"), nullable=False)
    session_date: Mapped[date] = mapped_column("Session_Date", Date, nullable=False)
    session_start_time: Mapped[time] = mapped_column("Session_Start_Time", Time, nullable=False)
    session_end_time: Mapped[time] = mapped_column("Session_End_Time", Time, nullable=False)

    # Relationships
    patient: Mapped["ASDPatient"] = relationship("ASDPatient", back_populates="sessions")
    practitioner: Mapped["ASDPractitioner"] = relationship("ASDPractitioner", back_populates="sessions")

