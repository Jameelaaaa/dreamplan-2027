import os
import secrets

import cloudinary
import cloudinary.uploader

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form
)

from sqlalchemy.orm import Session
from sqlalchemy import select

from backend.src.database.database import get_db
from backend.src.database.models import Vision, User
from backend.src.database.schemas import VisionResponse
from backend.src.auth.auth import get_current_user


router = APIRouter(
    prefix="/visions",
    tags=["Vision Board"]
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
# IMAGE SETTINGS
# =========================

ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp"
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024

VISION_FOLDER = "dreamplan_visions"


# =========================
# CHECK CLOUDINARY CONFIG
# =========================

def check_cloudinary_config():

    if not all([
        os.getenv("CLOUDINARY_CLOUD_NAME"),
        os.getenv("CLOUDINARY_API_KEY"),
        os.getenv("CLOUDINARY_API_SECRET")
    ]):
        raise HTTPException(
            status_code=500,
            detail="Cloudinary configuration is missing."
        )


# =========================
# VALIDATE IMAGE CONTENT
# =========================

def validate_image_content(image_bytes: bytes, content_type: str):

    if content_type == "image/jpeg":
        return image_bytes.startswith(b"\xff\xd8\xff")

    if content_type == "image/png":
        return image_bytes.startswith(b"\x89PNG\r\n\x1a\n")

    if content_type == "image/webp":
        return (
            len(image_bytes) >= 12
            and image_bytes[:4] == b"RIFF"
            and image_bytes[8:12] == b"WEBP"
        )

    return False


# =========================
# GET ALL VISION BOARD ITEMS
# =========================

@router.get("/", response_model=list[VisionResponse])
def get_visions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    visions = db.scalars(
        select(Vision)
        .where(Vision.user_id == current_user.id)
        .order_by(
            Vision.created_at.desc(),
            Vision.id.desc()
        )
    ).all()

    return visions


# =========================
# CREATE VISION
# =========================

@router.post(
    "/",
    response_model=VisionResponse,
    status_code=201
)
def create_vision(
    title: str = Form(...),
    description: str = Form(""),
    image: UploadFile | None = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    title = title.strip()

    if not title:
        raise HTTPException(
            status_code=422,
            detail="Title cannot be empty."
        )

    if len(title) > 200:
        raise HTTPException(
            status_code=422,
            detail="Title cannot exceed 200 characters."
        )

    description = description.strip() or None

    image_url = None
    image_public_id = None

    # -------------------------
    # UPLOAD IMAGE
    # -------------------------

    if image:

        check_cloudinary_config()

        content_type = (
            (image.content_type or "")
            .split(";")[0]
            .strip()
            .lower()
        )

        if content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=422,
                detail="Only JPG, PNG and WEBP images are allowed."
            )

        image_bytes = image.file.read(
            MAX_IMAGE_SIZE + 1
        )

        if not image_bytes:
            raise HTTPException(
                status_code=422,
                detail="Uploaded image is empty."
            )

        if len(image_bytes) > MAX_IMAGE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Image size must not exceed 5 MB."
            )

        if not validate_image_content(
            image_bytes,
            content_type
        ):
            raise HTTPException(
                status_code=422,
                detail="Invalid image file."
            )

        public_id = (
            f"vision_{current_user.id}_{secrets.token_hex(8)}"
        )

        try:

            upload_result = cloudinary.uploader.upload(
                image_bytes,
                folder=VISION_FOLDER,
                public_id=public_id,
                resource_type="image"
            )

            image_url = upload_result.get("secure_url")
            image_public_id = upload_result.get("public_id")

            if not image_url or not image_public_id:
                raise RuntimeError(
                    "Cloudinary did not return image details."
                )

        except Exception:

            raise HTTPException(
                status_code=502,
                detail="Unable to upload image to Cloudinary."
            )

    # -------------------------
    # SAVE VISION IN DATABASE
    # -------------------------

    try:

        new_vision = Vision(
            user_id=current_user.id,
            title=title,
            description=description,
            image_url=image_url,
            image_public_id=image_public_id,
            image_data=None,
            image_content_type=None
        )

        db.add(new_vision)
        db.commit()
        db.refresh(new_vision)

        return new_vision

    except Exception:

        db.rollback()

        # Remove uploaded image if database save fails
        if image_public_id:

            try:
                cloudinary.uploader.destroy(
                    image_public_id,
                    resource_type="image"
                )

            except Exception:
                pass

        raise HTTPException(
            status_code=500,
            detail="Unable to create vision board item."
        )

    finally:

        if image:
            image.file.close()


# =========================
# DELETE VISION
# =========================

@router.delete("/{vision_id}")
def delete_vision(
    vision_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    existing_vision = db.scalar(
        select(Vision).where(
            Vision.id == vision_id,
            Vision.user_id == current_user.id
        )
    )

    if not existing_vision:
        raise HTTPException(
            status_code=404,
            detail="Vision not found."
        )

    image_public_id = existing_vision.image_public_id

    # -------------------------
    # DELETE DATABASE RECORD
    # -------------------------

    try:

        db.delete(existing_vision)
        db.commit()

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete vision."
        )

    # -------------------------
    # DELETE CLOUDINARY IMAGE
    # -------------------------

    if image_public_id:

        try:

            check_cloudinary_config()

            result = cloudinary.uploader.destroy(
                image_public_id,
                resource_type="image"
            )

            if result.get("result") not in ("ok", "not found"):
                raise RuntimeError(
                    "Cloudinary image deletion was unsuccessful."
                )

        except Exception:

            # Database record is already deleted.
            # Cloudinary cleanup may need to be retried.
            raise HTTPException(
                status_code=502,
                detail=(
                    "Vision was deleted, but its Cloudinary image "
                    "could not be deleted."
                )
            )

    return {
        "message": "Vision deleted successfully."
    }
