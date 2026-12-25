from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from backend.src.database.database import get_db
from backend.src.database.models import JournalEntry, User
from backend.src.database.schemas import (
    JournalCreate,
    JournalUpdate,
    JournalResponse
)
from backend.src.auth.auth import get_current_user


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
        .where(
            JournalEntry.user_id == current_user.id
        )
        .order_by(
            JournalEntry.entry_date.desc(),
            JournalEntry.created_at.desc()
        )
    ).all()

    return entries


# =========================
# CREATE JOURNAL ENTRY
# =========================

@router.post(
    "/",
    response_model=JournalResponse,
    status_code=201
)
def create_journal_entry(
    entry: JournalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    title = entry.title.strip()
    content = entry.content.strip()

    if not title:
        raise HTTPException(
            status_code=422,
            detail="Journal title cannot be empty."
        )

    if not content:
        raise HTTPException(
            status_code=422,
            detail="Journal content cannot be empty."
        )

    try:
        new_entry = JournalEntry(
            user_id=current_user.id,
            title=title,
            content=content,
            entry_date=entry.entry_date
        )

        db.add(new_entry)
        db.commit()
        db.refresh(new_entry)

        return new_entry

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to create journal entry."
        )


# =========================
# UPDATE JOURNAL ENTRY
# =========================

@router.put(
    "/{entry_id}",
    response_model=JournalResponse
)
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

    update_data = entry.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No journal details were provided."
        )

    # Validate title
    if "title" in update_data:
        if (
            update_data["title"] is None
            or not update_data["title"].strip()
        ):
            raise HTTPException(
                status_code=422,
                detail="Journal title cannot be empty."
            )

        update_data["title"] = update_data["title"].strip()

    # Validate content
    if "content" in update_data:
        if (
            update_data["content"] is None
            or not update_data["content"].strip()
        ):
            raise HTTPException(
                status_code=422,
                detail="Journal content cannot be empty."
            )

        update_data["content"] = update_data["content"].strip()

    # Validate entry date
    if "entry_date" in update_data:
        if update_data["entry_date"] is None:
            raise HTTPException(
                status_code=422,
                detail="Journal entry date cannot be empty."
            )

    try:
        for field, value in update_data.items():
            setattr(existing_entry, field, value)

        db.commit()
        db.refresh(existing_entry)

        return existing_entry

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update journal entry."
        )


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

    try:
        db.delete(existing_entry)
        db.commit()

        return {
            "message": "Journal entry deleted successfully."
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete journal entry."
        )
