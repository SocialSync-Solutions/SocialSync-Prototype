from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
import sys
import os

# Add parent directory to path to import shared modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from shared.database import db_manager, get_db, User, ASDPatient, ASDPractitioner
from shared.schemas import (
    UserCreate, 
    UserResponse, 
    UserLogin, 
    TokenResponse,
    PasswordChange,
    PasswordReset,
    RefreshTokenRequest,
    PasswordResetConfirm
)
from shared.utils import auth_service, CurrentUser, DatabaseSession


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Starting Auth Service...")
    # Create tables if they don't exist
    await db_manager.create_tables()
    yield
    # Shutdown
    print("Shutting down Auth Service...")
    await db_manager.close()


app = FastAPI(
    title="Auth Service",
    description="Authentication and user management microservice",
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
    return {"status": "healthy", "service": "auth"}


@app.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    role: Optional[str] = "patient",  # Default role
    db: DatabaseSession = None
):
    """Register a new user."""
    # Check if user already exists
    result = await db.execute(
        select(User).where(User.email_address == user_data.email_address)
    )
    existing_user = result.scalar_one_or_none()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Hash the password
    hashed_password = auth_service.hash_password(user_data.password)
    
    # Create new user
    new_user = User(
        first_name=user_data.first_name,
        middle_name=user_data.middle_name,
        last_name=user_data.last_name,
        email_address=user_data.email_address,
        dob=user_data.dob,
        sex=user_data.sex.value if hasattr(user_data.sex, 'value') else user_data.sex,
        country=user_data.country,
        street_address=user_data.street_address,
        city=user_data.city,
        state=user_data.state,
        zip_code=user_data.zip_code,
        password=hashed_password
    )
    
    db.add(new_user)
    await db.flush()  # Get the user_id without committing
    
    # Create role-specific entry
    if role == "patient":
        patient = ASDPatient(
            user_id=new_user.user_id,
            enrollment_date=user_data.dob  # Using DOB as enrollment date for now
        )
        db.add(patient)
    elif role == "practitioner":
        practitioner = ASDPractitioner(
            user_id=new_user.user_id
        )
        db.add(practitioner)
    
    await db.commit()
    await db.refresh(new_user)
    
    # Create tokens
    tokens = auth_service.create_token_pair(
        user_id=new_user.user_id,
        email=new_user.email_address,
        role=role
    )
    
    # Create response
    user_response = UserResponse(
        user_id=new_user.user_id,
        first_name=new_user.first_name,
        middle_name=new_user.middle_name,
        last_name=new_user.last_name,
        email_address=new_user.email_address,
        dob=new_user.dob,
        sex=new_user.sex.value if hasattr(new_user.sex, 'value') else new_user.sex,
        country=new_user.country,
        street_address=new_user.street_address,
        city=new_user.city,
        state=new_user.state,
        zip_code=new_user.zip_code
    )
    
    return TokenResponse(
        access_token=tokens["access_token"],
        refresh_token=tokens["refresh_token"],
        token_type=tokens["token_type"],
        expires_in=tokens["expires_in"],
        user=user_response
    )


@app.post("/login", response_model=TokenResponse)
async def login(
    credentials: UserLogin,
    db: DatabaseSession = None
):
    """Login user and return tokens."""
    # Get user by email
    result = await db.execute(
        select(User).where(User.email_address == credentials.email)
    )
    user = result.scalar_one_or_none()
    
    if not user or not auth_service.verify_password(credentials.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Determine user role
    role = "user"  # Default role
    
    # Check if user is a patient
    patient_result = await db.execute(
        select(ASDPatient).where(ASDPatient.user_id == user.user_id)
    )
    if patient_result.scalar_one_or_none():
        role = "patient"
    
    # Check if user is a practitioner
    practitioner_result = await db.execute(
        select(ASDPractitioner).where(ASDPractitioner.user_id == user.user_id)
    )
    if practitioner_result.scalar_one_or_none():
        role = "practitioner"
    
    # Create tokens
    tokens = auth_service.create_token_pair(
        user_id=user.user_id,
        email=user.email_address,
        role=role
    )
    
    # Create response
    user_response = UserResponse(
        user_id=user.user_id,
        first_name=user.first_name,
        middle_name=user.middle_name,
        last_name=user.last_name,
        email_address=user.email_address,
        dob=user.dob,
        sex=user.sex.value if hasattr(user.sex, 'value') else user.sex,
        country=user.country,
        street_address=user.street_address,
        city=user.city,
        state=user.state,
        zip_code=user.zip_code
    )
    
    return TokenResponse(
        access_token=tokens["access_token"],
        refresh_token=tokens["refresh_token"],
        token_type=tokens["token_type"],
        expires_in=tokens["expires_in"],
        user=user_response
    )


@app.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    token_request: RefreshTokenRequest,
    db: DatabaseSession = None
):
    """Refresh access token using refresh token."""
    # Decode refresh token
    payload = auth_service.decode_refresh_token(token_request.refresh_token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token"
        )
    
    user_id = int(payload.get("sub"))
    
    # Get user from database
    result = await db.execute(
        select(User).where(User.user_id == user_id)
    )
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    # Get role
    role = payload.get("role", "user")
    
    # Create new tokens
    tokens = auth_service.create_token_pair(
        user_id=user.user_id,
        email=user.email_address,
        role=role
    )
    
    # Create response
    user_response = UserResponse(
        user_id=user.user_id,
        first_name=user.first_name,
        middle_name=user.middle_name,
        last_name=user.last_name,
        email_address=user.email_address,
        dob=user.dob,
        sex=user.sex.value if hasattr(user.sex, 'value') else user.sex,
        country=user.country,
        street_address=user.street_address,
        city=user.city,
        state=user.state,
        zip_code=user.zip_code
    )
    
    return TokenResponse(
        access_token=tokens["access_token"],
        refresh_token=tokens["refresh_token"],
        token_type=tokens["token_type"],
        expires_in=tokens["expires_in"],
        user=user_response
    )


@app.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: CurrentUser
):
    """Get current user information."""
    return UserResponse(
        user_id=current_user.user_id,
        first_name=current_user.first_name,
        middle_name=current_user.middle_name,
        last_name=current_user.last_name,
        email_address=current_user.email_address,
        dob=current_user.dob,
        sex=current_user.sex.value if hasattr(current_user.sex, 'value') else current_user.sex,
        country=current_user.country,
        street_address=current_user.street_address,
        city=current_user.city,
        state=current_user.state,
        zip_code=current_user.zip_code
    )


@app.post("/change-password")
async def change_password(
    password_data: PasswordChange,
    current_user: CurrentUser,
    db: DatabaseSession = None
):
    """Change user password."""
    # Verify old password
    if not auth_service.verify_password(password_data.old_password, current_user.password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid old password"
        )
    
    # Hash new password
    hashed_password = auth_service.hash_password(password_data.new_password)
    
    # Update password
    current_user.password = hashed_password
    await db.commit()
    
    return {"message": "Password changed successfully"}


@app.post("/logout")
async def logout(current_user: CurrentUser):
    """Logout user (client should remove tokens)."""
    # In a more complex system, you might want to:
    # - Add the token to a blacklist
    # - Clear server-side session
    # - Log the logout event
    
    return {"message": "Logged out successfully"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)