
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from database import get_db
from models import QuickNote, User
from schemas import (
    QuickNoteCreate,
    QuickNoteUpdate,
    QuickNoteResponse
)
from auth import get_current_user


router = APIRouter(
    prefix="/quick-notes",
    tags=["Quick Notes"]
)


# =========================
# GET ALL QUICK NOTES
# =========================

@router.get("/", response_model=list[QuickNoteResponse])
def get_quick_notes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notes = db.scalars(
        select(QuickNote)
        .where(QuickNote.user_id == current_user.id)
        .order_by(QuickNote.created_at.desc())
    ).all()

    return notes


# =========================
# CREATE QUICK NOTE
# =========================

@router.post("/", response_model=QuickNoteResponse)
def create_quick_note(
    note: QuickNoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    title = note.title.strip()
    content = note.content.strip()

    if not title or not content:
        raise HTTPException(
            status_code=400,
            detail="Title and content cannot be empty."
        )

    new_note = QuickNote(
        user_id=current_user.id,
        title=title,
        content=content
    )

    db.add(new_note)
    db.commit()
    db.refresh(new_note)

    return new_note


# =========================
# UPDATE QUICK NOTE
# =========================

@router.put("/{note_id}", response_model=QuickNoteResponse)
def update_quick_note(
    note_id: int,
    note: QuickNoteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_note = db.scalar(
        select(QuickNote).where(
            QuickNote.id == note_id,
            QuickNote.user_id == current_user.id
        )
    )

    if not existing_note:
        raise HTTPException(
            status_code=404,
            detail="Quick note not found."
        )

    update_data = note.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()

            if not value:
                raise HTTPException(
                    status_code=400,
                    detail=f"{field} cannot be empty."
                )

        setattr(existing_note, field, value)

    db.commit()
    db.refresh(existing_note)

    return existing_note


# =========================
# DELETE QUICK NOTE
# =========================

@router.delete("/{note_id}")
def delete_quick_note(
    note_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_note = db.scalar(
        select(QuickNote).where(
            QuickNote.id == note_id,
            QuickNote.user_id == current_user.id
        )
    )

    if not existing_note:
        raise HTTPException(
            status_code=404,
            detail="Quick note not found."
        )

    db.delete(existing_note)
    db.commit()

    return {
        "message": "Quick note deleted successfully."
    }
