from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from backend.src.database.database import get_db
from backend.src.database.models import DailyInspiration, User
from backend.src.database.schemas import (
    DailyInspirationCreate,
    DailyInspirationUpdate,
    DailyInspirationResponse
)
from backend.src.auth.auth import get_current_user


router = APIRouter(
    prefix="/daily-inspiration",
    tags=["Daily Inspiration"]
)


# =========================
# GET ALL INSPIRATION ENTRIES
# =========================

@router.get("/", response_model=list[DailyInspirationResponse])
def get_inspirations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    entries = db.scalars(
        select(DailyInspiration)
        .where(
            DailyInspiration.user_id == current_user.id
        )
        .order_by(
            DailyInspiration.inspiration_date.desc()
        )
    ).all()

    return entries


# =========================
# CREATE DAILY INSPIRATION
# =========================

@router.post("/", response_model=DailyInspirationResponse)
def create_inspiration(
    entry: DailyInspirationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    inspiration_text = entry.inspiration_text.strip()

    if not inspiration_text:
        raise HTTPException(
            status_code=400,
            detail="Inspiration cannot be empty."
        )

    existing_entry = db.scalar(
        select(DailyInspiration).where(
            DailyInspiration.user_id == current_user.id,
            DailyInspiration.inspiration_date == entry.inspiration_date
        )
    )

    if existing_entry:
        raise HTTPException(
            status_code=409,
            detail="Inspiration already exists for this date. Update it instead."
        )

    new_entry = DailyInspiration(
        user_id=current_user.id,
        inspiration_text=inspiration_text,
        inspiration_date=entry.inspiration_date
    )

    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return new_entry


# =========================
# UPDATE DAILY INSPIRATION
# =========================

@router.put(
    "/{inspiration_date}",
    response_model=DailyInspirationResponse
)
def update_inspiration(
    inspiration_date: date,
    entry: DailyInspirationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_entry = db.scalar(
        select(DailyInspiration).where(
            DailyInspiration.user_id == current_user.id,
            DailyInspiration.inspiration_date == inspiration_date
        )
    )

    if not existing_entry:
        raise HTTPException(
            status_code=404,
            detail="Inspiration not found for this date."
        )

    inspiration_text = entry.inspiration_text.strip()

    if not inspiration_text:
        raise HTTPException(
            status_code=400,
            detail="Inspiration cannot be empty."
        )

    existing_entry.inspiration_text = inspiration_text

    db.commit()
    db.refresh(existing_entry)

    return existing_entry


# =========================
# DELETE DAILY INSPIRATION
# =========================

@router.delete("/{inspiration_date}")
def delete_inspiration(
    inspiration_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_entry = db.scalar(
        select(DailyInspiration).where(
            DailyInspiration.user_id == current_user.id,
            DailyInspiration.inspiration_date == inspiration_date
        )
    )

    if not existing_entry:
        raise HTTPException(
            status_code=404,
            detail="Inspiration not found."
        )

    db.delete(existing_entry)
    db.commit()

    return {
        "message": "Daily inspiration deleted successfully."
    }
