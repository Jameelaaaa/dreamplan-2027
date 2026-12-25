from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from backend.src.database.database import get_db
from backend.src.database.models import QuickNote, User
from backend.src.database.schemas import (
    QuickNoteCreate,
    QuickNoteUpdate,
    QuickNoteResponse
)
from backend.src.auth.auth import get_current_user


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
        .order_by(
            QuickNote.created_at.desc(),
            QuickNote.id.desc()
        )
    ).all()

    return notes


# =========================
# CREATE QUICK NOTE
# =========================

@router.post(
    "/",
    response_model=QuickNoteResponse,
    status_code=201
)
def create_quick_note(
    note: QuickNoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    title = note.title.strip()
    content = note.content.strip()

    if not title:
        raise HTTPException(
            status_code=422,
            detail="Title cannot be empty."
        )

    if not content:
        raise HTTPException(
            status_code=422,
            detail="Content cannot be empty."
        )

    try:
        new_note = QuickNote(
            user_id=current_user.id,
            title=title,
            content=content
        )

        db.add(new_note)
        db.commit()
        db.refresh(new_note)

        return new_note

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to create quick note."
        )


# =========================
# UPDATE QUICK NOTE
# =========================

@router.put(
    "/{note_id}",
    response_model=QuickNoteResponse
)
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

    update_data = note.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No quick note details were provided."
        )

    # Validate title
    if "title" in update_data:
        if update_data["title"] is None or not update_data["title"].strip():
            raise HTTPException(
                status_code=422,
                detail="Title cannot be empty."
            )

        update_data["title"] = update_data["title"].strip()

    # Validate content
    if "content" in update_data:
        if update_data["content"] is None or not update_data["content"].strip():
            raise HTTPException(
                status_code=422,
                detail="Content cannot be empty."
            )

        update_data["content"] = update_data["content"].strip()

    try:
        for field, value in update_data.items():
            setattr(existing_note, field, value)

        db.commit()
        db.refresh(existing_note)

        return existing_note

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update quick note."
        )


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

    try:
        db.delete(existing_note)
        db.commit()

        return {
            "message": "Quick note deleted successfully."
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete quick note."
        )
