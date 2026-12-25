import os
import secrets
import hashlib
import hmac

from datetime import datetime, timedelta, timezone

import cloudinary
import cloudinary.uploader

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    UploadFile,
    File
)

from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.src.database.database import get_db
from backend.src.database.models import User, PasswordResetOTP

from backend.src.database.schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    UserProfileUpdate,
    ChangePassword,
    ForgotPasswordRequest,
    VerifyOTPRequest,
    ResetPasswordRequest
)

from security import (
    hash_password,
    verify_password,
    create_access_token,
    SECRET_KEY
)

from backend.src.auth.auth import get_current_user
from backend.src.email.email_service import send_otp_email


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# =========================
# CLOUDINARY CONFIGURATION
# =========================

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)


# =========================
# SETTINGS
# =========================

OTP_EXPIRY_MINUTES = 5
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60

MAX_PHOTO_SIZE = 5 * 1024 * 1024


# =========================
# HELPER FUNCTIONS
# =========================

# Find a user by email, ignoring capital letters
def find_user_by_email(db: Session, email: str):
    return db.query(User).filter(
        func.lower(User.email) == email.strip().lower()
    ).first()


def generate_otp():
    return f"{secrets.randbelow(1000000):06d}"


def hash_otp(user_id: int, otp: str):
    message = f"{user_id}:{otp}".encode("utf-8")

    return hmac.new(
        str(SECRET_KEY).encode("utf-8"),
        message,
        hashlib.sha256
    ).hexdigest()


def verify_otp_hash(user_id: int, otp: str, stored_hash: str):
    return hmac.compare_digest(hash_otp(user_id, otp), stored_hash)


def get_utc_datetime():
    return datetime.now(timezone.utc)


def make_utc_aware(value):
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


# Return the OTP record only if it can still be used
def get_usable_otp(db: Session, user_id: int):
    otp_record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user_id
    ).first()

    if not otp_record or otp_record.used_at:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )

    if get_utc_datetime() >= make_utc_aware(otp_record.expires_at):
        raise HTTPException(
            status_code=400,
            detail="OTP has expired. Please request a new one."
        )

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        raise HTTPException(
            status_code=429,
            detail="Too many incorrect attempts. Request a new OTP."
        )

    return otp_record


# =========================
# SIGNUP
# =========================

@router.post(
    "/signup",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def signup(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    if find_user_by_email(db, user_data.email):
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# =========================
# LOGIN
# =========================

@router.post("/login")
def login(
    user_data: UserLogin,
    db: Session = Depends(get_db)
):
    user = find_user_by_email(db, user_data.email)

    if not user or not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "profile_image_url": user.profile_image_url
    }


# =========================
# PROFILE
# =========================

@router.get("/me", response_model=UserResponse)
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


@router.put("/me", response_model=UserResponse)
def update_profile(
    profile_data: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_user = find_user_by_email(db, profile_data.email)

    if existing_user and existing_user.id != current_user.id:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    current_user.name = profile_data.name
    current_user.email = profile_data.email

    db.commit()
    db.refresh(current_user)

    return current_user


# =========================
# PROFILE PHOTO
# =========================

@router.put("/profile-photo")
def upload_profile_photo(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image"
        )

    # Check the file size before uploading
    file.file.seek(0, 2)
    size = file.file.tell()
    file.file.seek(0)

    if size > MAX_PHOTO_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 5 MB"
        )

    try:
        result = cloudinary.uploader.upload(
            file.file,
            folder="dreamplan_profiles",
            public_id=f"user_{current_user.id}",
            overwrite=True,
            resource_type="image"
        )

        current_user.profile_image_url = result["secure_url"]

        db.commit()
        db.refresh(current_user)

        return {
            "message": "Profile photo updated successfully",
            "profile_image_url": current_user.profile_image_url
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to upload profile photo"
        )


@router.delete("/profile-photo")
def delete_profile_photo(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        cloudinary.uploader.destroy(
            f"dreamplan_profiles/user_{current_user.id}"
        )

        current_user.profile_image_url = None
        db.commit()

        return {"message": "Profile photo deleted successfully"}

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete profile photo"
        )


# =========================
# CHANGE PASSWORD
# =========================

@router.put("/change-password")
def change_password(
    password_data: ChangePassword,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not verify_password(
        password_data.current_password,
        current_user.hashed_password
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    current_user.hashed_password = hash_password(
        password_data.new_password
    )

    db.commit()

    return {"message": "Password changed successfully"}


# =========================
# FORGOT PASSWORD - SEND OTP
# =========================

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    user = find_user_by_email(db, request.email)

    generic_message = (
        "If this email is registered, a verification code "
        "has been sent."
    )

    # Do not reveal whether an email is registered
    if not user:
        return {"message": generic_message}

    now = get_utc_datetime()

    otp_record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id
    ).first()

    # Wait before sending another OTP
    if otp_record and otp_record.created_at:
        elapsed = (
            now - make_utc_aware(otp_record.created_at)
        ).total_seconds()

        if elapsed < OTP_RESEND_COOLDOWN_SECONDS:
            raise HTTPException(
                status_code=429,
                detail="Please wait before requesting another OTP"
            )

    otp = generate_otp()

    if not otp_record:
        otp_record = PasswordResetOTP(user_id=user.id)
        db.add(otp_record)

    otp_record.otp_hash = hash_otp(user.id, otp)
    otp_record.expires_at = now + timedelta(minutes=OTP_EXPIRY_MINUTES)
    otp_record.attempts = 0
    otp_record.verified_at = None
    otp_record.used_at = None
    otp_record.created_at = now

    try:
        send_otp_email(user.email, otp)
        db.commit()

        return {"message": generic_message}

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to send verification email. Please try again."
        )


# =========================
# VERIFY OTP
# =========================

@router.post("/verify-otp")
def verify_otp(
    request: VerifyOTPRequest,
    db: Session = Depends(get_db)
):
    user = find_user_by_email(db, request.email)

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )

    otp_record = get_usable_otp(db, user.id)

    if not verify_otp_hash(user.id, request.otp, otp_record.otp_hash):
        otp_record.attempts += 1
        db.commit()

        raise HTTPException(status_code=400, detail="Incorrect OTP")

    otp_record.verified_at = get_utc_datetime()
    db.commit()

    return {"message": "OTP verified successfully"}


# =========================
# RESET PASSWORD
# =========================

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    user = find_user_by_email(db, request.email)

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid password reset request"
        )

    otp_record = get_usable_otp(db, user.id)

    if not otp_record.verified_at:
        raise HTTPException(
            status_code=400,
            detail="Please verify your OTP first"
        )

    # Check the OTP again before changing the password
    if not verify_otp_hash(user.id, request.otp, otp_record.otp_hash):
        otp_record.attempts += 1
        db.commit()

        raise HTTPException(status_code=400, detail="Invalid OTP")

    user.hashed_password = hash_password(request.new_password)
    otp_record.used_at = get_utc_datetime()

    db.commit()

    return {
        "message": (
            "Password reset successfully. "
            "Please login with your new password."
        )
    }