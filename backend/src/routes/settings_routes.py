
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.src.database.database import get_db
from backend.src.database.models import User, UserSettings
from backend.src.database.schemas import SettingsUpdate, SettingsResponse
from backend.src.auth.auth import get_current_user


router = APIRouter(
    prefix="/settings",
    tags=["User Settings"]
)


# =========================
# DEFAULT SETTINGS
# =========================

def create_default_settings(user_id: int):
    return UserSettings(
        user_id=user_id,
        theme="lavender",
        date_format="DD/MM/YYYY",
        week_start="Monday",
        calendar_view="Monthly"
    )


# =========================
# GET SETTINGS OF LOGGED-IN USER
# =========================

@router.get("/", response_model=SettingsResponse)
def get_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        settings = db.query(UserSettings).filter(
            UserSettings.user_id == current_user.id
        ).first()

        if settings:
            return settings

        # Create default settings
        settings = create_default_settings(current_user.id)

        db.add(settings)
        db.commit()
        db.refresh(settings)

        return settings

    except IntegrityError:
        db.rollback()

        # Another simultaneous request may have created settings
        settings = db.query(UserSettings).filter(
            UserSettings.user_id == current_user.id
        ).first()

        if settings:
            return settings

        raise HTTPException(
            status_code=500,
            detail="Unable to create default user settings."
        )

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve user settings."
        )


# =========================
# SAVE OR UPDATE SETTINGS
# =========================

@router.put("/", response_model=SettingsResponse)
def update_settings(
    settings_data: SettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        settings = db.query(UserSettings).filter(
            UserSettings.user_id == current_user.id
        ).first()

        update_data = settings_data.model_dump()

        # Create settings if they do not exist
        if not settings:
            settings = UserSettings(
                user_id=current_user.id,
                **update_data
            )

            db.add(settings)

        # Update existing settings
        else:
            for key, value in update_data.items():
                setattr(settings, key, value)

        db.commit()
        db.refresh(settings)

        return settings

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Settings could not be saved due to a conflict. Please try again."
        )

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save user settings."
        )
