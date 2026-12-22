
# import os
# import cloudinary
# import cloudinary.uploader

# from fastapi import (
#     APIRouter,
#     Depends,
#     HTTPException,
#     status,
#     UploadFile,
#     File
# )
# from sqlalchemy.orm import Session

# from database import get_db
# from models import User

# from schemas import (
#     UserCreate,
#     UserLogin,
#     UserResponse,
#     TokenResponse,
#     UserProfileUpdate,
#     ChangePassword,
# )

# from security import (
#     hash_password,
#     verify_password,
#     create_access_token,
# )

# from auth import get_current_user


# router = APIRouter(prefix="/auth", tags=["Authentication"])


# # =========================
# # CLOUDINARY CONFIGURATION
# # =========================

# cloudinary.config(
#     cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
#     api_key=os.getenv("CLOUDINARY_API_KEY"),
#     api_secret=os.getenv("CLOUDINARY_API_SECRET"),
#     secure=True
# )


# def check_cloudinary_config():

#     if not all([
#         os.getenv("CLOUDINARY_CLOUD_NAME"),
#         os.getenv("CLOUDINARY_API_KEY"),
#         os.getenv("CLOUDINARY_API_SECRET")
#     ]):
#         raise HTTPException(
#             status_code=500,
#             detail="Cloudinary configuration is missing."
#         )


# # =========================
# # USER SIGNUP
# # =========================

# @router.post("/signup", response_model=UserResponse)
# def signup(
#     user_data: UserCreate,
#     db: Session = Depends(get_db)
# ):

#     existing_user = db.query(User).filter(
#         User.email == user_data.email
#     ).first()

#     if existing_user:
#         raise HTTPException(
#             status_code=409,
#             detail="Email is already registered"
#         )

#     new_user = User(
#         name=user_data.name,
#         email=user_data.email,
#         hashed_password=hash_password(user_data.password)
#     )

#     db.add(new_user)
#     db.commit()
#     db.refresh(new_user)

#     return new_user


# # =========================
# # USER LOGIN
# # =========================

# @router.post("/login", response_model=TokenResponse)
# def login(
#     user_data: UserLogin,
#     db: Session = Depends(get_db)
# ):

#     user = db.query(User).filter(
#         User.email == user_data.email
#     ).first()

#     if not user or not verify_password(
#         user_data.password,
#         user.hashed_password
#     ):
#         raise HTTPException(
#             status_code=status.HTTP_401_UNAUTHORIZED,
#             detail="Incorrect email or password"
#         )

#     access_token = create_access_token(user.id)

#     return {
#         "access_token": access_token,
#         "token_type": "bearer",
#         "id": user.id,
#         "name": user.name,
#         "email": user.email,
#         "profile_image_url": user.profile_image_url
#     }


# # =========================
# # GET LOGGED-IN USER PROFILE
# # =========================

# @router.get("/me", response_model=UserResponse)
# def get_profile(
#     current_user: User = Depends(get_current_user)
# ):

#     return current_user


# # =========================
# # UPDATE USER PROFILE
# # =========================

# @router.put("/me", response_model=UserResponse)
# def update_profile(
#     profile_data: UserProfileUpdate,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):

#     existing_user = db.query(User).filter(
#         User.email == profile_data.email,
#         User.id != current_user.id
#     ).first()

#     if existing_user:
#         raise HTTPException(
#             status_code=409,
#             detail="This email is already registered."
#         )

#     current_user.name = profile_data.name
#     current_user.email = profile_data.email

#     db.commit()
#     db.refresh(current_user)

#     return current_user


# # =========================
# # UPLOAD / UPDATE PROFILE PHOTO
# # =========================

# @router.put("/profile-photo", response_model=UserResponse)
# def update_profile_photo(
#     file: UploadFile = File(...),
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):

#     check_cloudinary_config()

#     allowed_types = [
#         "image/jpeg",
#         "image/png",
#         "image/webp"
#     ]

#     if file.content_type not in allowed_types:
#         raise HTTPException(
#             status_code=400,
#             detail="Only JPG, PNG and WEBP images are allowed."
#         )

#     image_bytes = file.file.read()

#     if not image_bytes:
#         raise HTTPException(
#             status_code=400,
#             detail="Please select an image."
#         )

#     # MAXIMUM IMAGE SIZE: 5 MB
#     max_size = 5 * 1024 * 1024

#     if len(image_bytes) > max_size:
#         raise HTTPException(
#             status_code=400,
#             detail="Profile photo must be smaller than 5 MB."
#         )

#     # CHECK ACTUAL IMAGE FORMAT
#     valid_image = False

#     if file.content_type == "image/jpeg":
#         valid_image = image_bytes.startswith(b"\xff\xd8\xff")

#     elif file.content_type == "image/png":
#         valid_image = image_bytes.startswith(
#             b"\x89PNG\r\n\x1a\n"
#         )

#     elif file.content_type == "image/webp":
#         valid_image = (
#             image_bytes.startswith(b"RIFF")
#             and image_bytes[8:12] == b"WEBP"
#         )

#     if not valid_image:
#         raise HTTPException(
#             status_code=400,
#             detail="The uploaded file does not match its image format."
#         )

#     # UPLOAD TO CLOUDINARY
#     public_id = f"dreamplan_profiles/user_{current_user.id}"

#     try:

#         upload_result = cloudinary.uploader.upload(
#             image_bytes,
#             public_id=public_id,
#             overwrite=True,
#             invalidate=True,
#             resource_type="image",
#             allowed_formats=["jpg", "jpeg", "png", "webp"]
#         )

#         # SAVE ONLY CLOUDINARY URL IN DATABASE
#         current_user.profile_image_url = upload_result["secure_url"]

#         db.commit()
#         db.refresh(current_user)

#         return current_user

#     except HTTPException:
#         raise

#     except Exception as error:

#         db.rollback()

#         print("Cloudinary upload error:", error)

#         raise HTTPException(
#             status_code=500,
#             detail="Unable to upload profile photo."
#         )


# # =========================
# # REMOVE PROFILE PHOTO
# # =========================

# @router.delete("/profile-photo", response_model=UserResponse)
# def remove_profile_photo(
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):

#     check_cloudinary_config()

#     public_id = f"dreamplan_profiles/user_{current_user.id}"

#     try:

#         # CLEAR URL FROM DATABASE
#         current_user.profile_image_url = None

#         db.commit()
#         db.refresh(current_user)

#         # DELETE IMAGE FROM CLOUDINARY
#         try:

#             cloudinary.uploader.destroy(
#                 public_id,
#                 resource_type="image",
#                 invalidate=True
#             )

#         except Exception as error:
#             print("Cloudinary image deletion warning:", error)

#         return current_user

#     except Exception as error:

#         db.rollback()

#         print("Profile photo removal error:", error)

#         raise HTTPException(
#             status_code=500,
#             detail="Unable to remove profile photo."
#         )


# # =========================
# # CHANGE PASSWORD
# # =========================

# @router.put("/change-password")
# def change_password(
#     password_data: ChangePassword,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):

#     if not verify_password(
#         password_data.current_password,
#         current_user.hashed_password
#     ):
#         raise HTTPException(
#             status_code=400,
#             detail="Current password is incorrect."
#         )

#     if password_data.current_password == password_data.new_password:
#         raise HTTPException(
#             status_code=400,
#             detail="New password must be different from current password."
#         )

#     current_user.hashed_password = hash_password(
#         password_data.new_password
#     )

#     db.commit()

#     return {
#         "message": "Password changed successfully."
#     }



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

from sqlalchemy.orm import Session

from database import get_db
from models import User, PasswordResetOTP

from schemas import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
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

from auth import get_current_user
from email_service import send_otp_email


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
    api_secret=os.getenv("CLOUDINARY_API_SECRET")
)


# =========================
# OTP SETTINGS
# =========================

OTP_EXPIRY_MINUTES = 5
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60


# =========================
# HELPER FUNCTIONS
# =========================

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

    new_hash = hash_otp(user_id, otp)

    return hmac.compare_digest(
        new_hash,
        stored_hash
    )


def get_utc_datetime():

    return datetime.now(timezone.utc)


def make_utc_aware(value):

    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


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

    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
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

    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if not user or not verify_password(
        user_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "profile_image_url": user.profile_image_url
    }


# =========================
# GET PROFILE
# =========================

@router.get("/me", response_model=UserResponse)
def get_profile(
    current_user: User = Depends(get_current_user)
):

    return current_user


# =========================
# UPDATE PROFILE
# =========================

@router.put("/me", response_model=UserResponse)
def update_profile(
    profile_data: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if profile_data.email != current_user.email:

        existing_user = db.query(User).filter(
            User.email == profile_data.email
        ).first()

        if existing_user:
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
# UPLOAD PROFILE PHOTO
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


# =========================
# DELETE PROFILE PHOTO
# =========================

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

        return {
            "message": "Profile photo deleted successfully"
        }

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

    return {
        "message": "Password changed successfully"
    }


# ==================================================
# FORGOT PASSWORD - SEND OTP
# ==================================================

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == request.email
    ).first()

    generic_message = (
        "If this email is registered, a verification code "
        "has been sent."
    )

    # Do not reveal whether an email is registered.
    if not user:
        return {"message": generic_message}

    now = get_utc_datetime()

    otp_record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id
    ).first()

    # Resend cooldown
    if otp_record and otp_record.created_at:

        created_at = make_utc_aware(otp_record.created_at)

        elapsed = (now - created_at).total_seconds()

        if elapsed < OTP_RESEND_COOLDOWN_SECONDS:
            raise HTTPException(
                status_code=429,
                detail="Please wait before requesting another OTP"
            )

    otp = generate_otp()

    if otp_record:

        otp_record.otp_hash = hash_otp(user.id, otp)
        otp_record.expires_at = now + timedelta(
            minutes=OTP_EXPIRY_MINUTES
        )
        otp_record.attempts = 0
        otp_record.verified_at = None
        otp_record.used_at = None
        otp_record.created_at = now

    else:

        otp_record = PasswordResetOTP(
            user_id=user.id,
            otp_hash=hash_otp(user.id, otp),
            expires_at=now + timedelta(
                minutes=OTP_EXPIRY_MINUTES
            ),
            attempts=0,
            verified_at=None,
            used_at=None,
            created_at=now
        )

        db.add(otp_record)

    try:

        send_otp_email(user.email, otp)

        db.commit()

        return {
            "message": generic_message
        }

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to send verification email. Please try again."
        )


# ==================================================
# VERIFY OTP
# ==================================================

@router.post("/verify-otp")
def verify_otp(
    request: VerifyOTPRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == request.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )

    otp_record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id
    ).first()

    if not otp_record or otp_record.used_at:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )

    now = get_utc_datetime()

    expires_at = make_utc_aware(otp_record.expires_at)

    if now >= expires_at:
        raise HTTPException(
            status_code=400,
            detail="OTP has expired. Please request a new one."
        )

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        raise HTTPException(
            status_code=429,
            detail="Too many incorrect attempts. Request a new OTP."
        )

    if not verify_otp_hash(
        user.id,
        request.otp,
        otp_record.otp_hash
    ):

        otp_record.attempts += 1
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Incorrect OTP"
        )

    otp_record.verified_at = now

    db.commit()

    return {
        "message": "OTP verified successfully"
    }


# ==================================================
# RESET PASSWORD
# ==================================================

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == request.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid password reset request"
        )

    otp_record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id
    ).first()

    if not otp_record or otp_record.used_at:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )

    now = get_utc_datetime()

    expires_at = make_utc_aware(otp_record.expires_at)

    if now >= expires_at:
        raise HTTPException(
            status_code=400,
            detail="OTP has expired. Please request a new one."
        )

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        raise HTTPException(
            status_code=429,
            detail="Too many incorrect attempts. Request a new OTP."
        )

    if not otp_record.verified_at:
        raise HTTPException(
            status_code=400,
            detail="Please verify your OTP first"
        )

    # Check OTP again before resetting password.
    if not verify_otp_hash(
        user.id,
        request.otp,
        otp_record.otp_hash
    ):

        otp_record.attempts += 1
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid OTP"
        )

    # Update password
    user.hashed_password = hash_password(
        request.new_password
    )

    # Mark OTP as used
    otp_record.used_at = now

    db.commit()

    return {
        "message": "Password reset successfully. Please login with your new password."
    }
