from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.src.database.database import get_db
from backend.src.database.models import Event, User
from backend.src.database.schemas import EventCreate, EventUpdate, EventResponse
from backend.src.auth.auth import get_current_user


router = APIRouter(
    prefix="/events",
    tags=["Upcoming Events"]
)


# =========================
# GET ALL USER EVENTS
# =========================

@router.get("/", response_model=list[EventResponse])
def get_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Event).filter(
        Event.user_id == current_user.id
    ).order_by(
        Event.event_date.asc(),
        Event.id.desc()
    ).all()


# =========================
# GET UPCOMING EVENTS
# =========================

@router.get("/upcoming", response_model=list[EventResponse])
def get_upcoming_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Event).filter(
        Event.user_id == current_user.id,
        Event.event_date >= date.today()
    ).order_by(
        Event.event_date.asc(),
        Event.id.desc()
    ).all()


# =========================
# CREATE EVENT
# =========================

@router.post(
    "/",
    response_model=EventResponse,
    status_code=201
)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not event_data.title.strip():
        raise HTTPException(
            status_code=422,
            detail="Event title cannot be empty."
        )

    try:
        new_event = Event(
            title=event_data.title.strip(),
            event_date=event_data.event_date,
            description=event_data.description,
            user_id=current_user.id
        )

        db.add(new_event)
        db.commit()
        db.refresh(new_event)

        return new_event

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create event."
        )


# =========================
# UPDATE EVENT
# =========================

@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.user_id == current_user.id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found."
        )

    update_data = event_data.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update data provided."
        )

    if "title" in update_data:
        if update_data["title"] is None or not update_data["title"].strip():
            raise HTTPException(
                status_code=422,
                detail="Event title cannot be empty."
            )

        update_data["title"] = update_data["title"].strip()

    try:
        for key, value in update_data.items():
            setattr(event, key, value)

        db.commit()
        db.refresh(event)

        return event

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update event."
        )


# =========================
# DELETE EVENT
# =========================

@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.user_id == current_user.id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found."
        )

    try:
        db.delete(event)
        db.commit()

        return {
            "message": "Event deleted successfully"
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to delete event."
        )
