
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from database import get_db
from models import Vision, User
from schemas import VisionCreate, VisionResponse
from auth import get_current_user


router = APIRouter(
    prefix="/visions",
    tags=["Vision Board"]
)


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
        .order_by(Vision.created_at.desc())
    ).all()

    return visions


# =========================
# CREATE VISION
# =========================

@router.post("/", response_model=VisionResponse)
def create_vision(
    vision: VisionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    title = vision.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Title cannot be empty."
        )

    if vision.image_data:
        if not vision.image_content_type or not vision.image_content_type.startswith("image/"):
            raise HTTPException(
                status_code=400,
                detail="Invalid image format."
            )

    new_vision = Vision(
        user_id=current_user.id,
        title=title,
        description=vision.description.strip() if vision.description else None,
        image_data=vision.image_data,
        image_content_type=vision.image_content_type
    )

    db.add(new_vision)
    db.commit()
    db.refresh(new_vision)

    return new_vision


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

    db.delete(existing_vision)
    db.commit()

    return {
        "message": "Vision deleted successfully."
    }
