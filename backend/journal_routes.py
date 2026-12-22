
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from database import get_db
from models import JournalEntry
from schemas import (
    JournalCreate,
    JournalUpdate,
    JournalResponse
)
from auth import get_current_user
from models import User


router = APIRouter(
    prefix="/journal",
    tags=["Journal"]
)


# =========================
# GET ALL JOURNAL ENTRIES
# =========================
@router.get("/", response_model=list[JournalResponse])
def get_journal_entries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    entries = db.scalars(
        select(JournalEntry)
        .where(JournalEntry.user_id == current_user.id)
        .order_by(
            JournalEntry.entry_date.desc(),
            JournalEntry.created_at.desc()
        )
    ).all()

    return entries


# =========================
# CREATE JOURNAL ENTRY
# =========================
@router.post("/", response_model=JournalResponse)
def create_journal_entry(
    entry: JournalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_entry = JournalEntry(
        user_id=current_user.id,
        title=entry.title.strip(),
        content=entry.content.strip(),
        entry_date=entry.entry_date
    )

    if not new_entry.title or not new_entry.content:
        raise HTTPException(
            status_code=400,
            detail="Title and content cannot be empty."
        )

    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return new_entry


# =========================
# UPDATE JOURNAL ENTRY
# =========================
@router.put("/{entry_id}", response_model=JournalResponse)
def update_journal_entry(
    entry_id: int,
    entry: JournalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_entry = db.scalar(
        select(JournalEntry).where(
            JournalEntry.id == entry_id,
            JournalEntry.user_id == current_user.id
        )
    )

    if not existing_entry:
        raise HTTPException(
            status_code=404,
            detail="Journal entry not found."
        )

    update_data = entry.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()

            if not value:
                raise HTTPException(
                    status_code=400,
                    detail=f"{field} cannot be empty."
                )

        setattr(existing_entry, field, value)

    db.commit()
    db.refresh(existing_entry)

    return existing_entry


# =========================
# DELETE JOURNAL ENTRY
# =========================
@router.delete("/{entry_id}")
def delete_journal_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_entry = db.scalar(
        select(JournalEntry).where(
            JournalEntry.id == entry_id,
            JournalEntry.user_id == current_user.id
        )
    )

    if not existing_entry:
        raise HTTPException(
            status_code=404,
            detail="Journal entry not found."
        )

    db.delete(existing_entry)
    db.commit()

    return {
        "message": "Journal entry deleted successfully."
    }
