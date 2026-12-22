
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import User, UserSettings
from schemas import SettingsUpdate, SettingsResponse
from auth import get_current_user


router = APIRouter(
    prefix="/settings",
    tags=["User Settings"]
)


# =========================
# GET SETTINGS OF LOGGED-IN USER
# =========================

@router.get("/", response_model=SettingsResponse)
def get_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    settings = db.query(UserSettings).filter(
        UserSettings.user_id == current_user.id
    ).first()

    # CREATE DEFAULT SETTINGS FOR A NEW USER
    if not settings:
        settings = UserSettings(
            user_id=current_user.id,
            theme="lavender",
            date_format="DD/MM/YYYY",
            week_start="Monday",
            calendar_view="Monthly"
        )

        db.add(settings)
        db.commit()
        db.refresh(settings)

    return settings


# =========================
# SAVE OR UPDATE SETTINGS
# =========================

@router.put("/", response_model=SettingsResponse)
def update_settings(
    settings_data: SettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    settings = db.query(UserSettings).filter(
        UserSettings.user_id == current_user.id
    ).first()

    # GET VALIDATED SETTINGS DATA
    update_data = settings_data.model_dump()

    # CREATE SETTINGS IF THEY DO NOT EXIST
    if not settings:
        settings = UserSettings(
            user_id=current_user.id,
            **update_data
        )

        db.add(settings)

    # UPDATE EXISTING SETTINGS
    else:
        for key, value in update_data.items():
            setattr(settings, key, value)

    db.commit()
    db.refresh(settings)

    return settings
