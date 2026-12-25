from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo
import calendar

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.src.database.database import get_db
from backend.src.database.models import Habit, HabitLog, User
from backend.src.database.schemas import (
    HabitCreate,
    HabitUpdate,
    HabitResponse,
    HabitLogUpdate,
    HabitLogResponse
)
from backend.src.auth.auth import get_current_user


router = APIRouter(
    prefix="/habits",
    tags=["Habits"]
)


# =========================
# DATE AND TIME HELPERS
# =========================

APP_TIMEZONE = ZoneInfo("Asia/Kolkata")


def get_today():
    return datetime.now(APP_TIMEZONE).date()


def get_habit_creation_date(habit):
    """
    Convert habit creation datetime into the application's
    local date.
    """

    if not habit.created_at:
        return None

    created_at = habit.created_at

    # Treat naive database datetime as UTC
    if created_at.tzinfo is None:
        created_at = created_at.replace(
            tzinfo=timezone.utc
        )

    return created_at.astimezone(
        APP_TIMEZONE
    ).date()


# =========================
# GET ALL HABITS
# =========================

@router.get("/", response_model=list[HabitResponse])
def get_habits(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Habit).filter(
        Habit.user_id == current_user.id
    ).order_by(
        Habit.created_at.desc()
    ).all()


# =========================
# ADD NEW HABIT
# =========================

@router.post(
    "/",
    response_model=HabitResponse,
    status_code=201
)
def create_habit(
    habit_data: HabitCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    title = habit_data.title.strip()

    if not title:
        raise HTTPException(
            status_code=422,
            detail="Habit title cannot be empty."
        )

    try:
        new_habit = Habit(
            user_id=current_user.id,
            title=title
        )

        db.add(new_habit)
        db.commit()
        db.refresh(new_habit)

        return new_habit

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to create habit."
        )


# =========================
# EDIT HABIT
# =========================

@router.put(
    "/{habit_id}",
    response_model=HabitResponse
)
def update_habit(
    habit_id: int,
    habit_data: HabitUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    habit = db.query(Habit).filter(
        Habit.id == habit_id,
        Habit.user_id == current_user.id
    ).first()

    if not habit:
        raise HTTPException(
            status_code=404,
            detail="Habit not found."
        )

    title = habit_data.title.strip()

    if not title:
        raise HTTPException(
            status_code=422,
            detail="Habit title cannot be empty."
        )

    try:
        habit.title = title

        db.commit()
        db.refresh(habit)

        return habit

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update habit."
        )


# =========================
# DELETE HABIT
# =========================

@router.delete("/{habit_id}")
def delete_habit(
    habit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    habit = db.query(Habit).filter(
        Habit.id == habit_id,
        Habit.user_id == current_user.id
    ).first()

    if not habit:
        raise HTTPException(
            status_code=404,
            detail="Habit not found."
        )

    try:
        # Delete tracking history first
        db.query(HabitLog).filter(
            HabitLog.habit_id == habit_id,
            HabitLog.user_id == current_user.id
        ).delete(
            synchronize_session=False
        )

        db.delete(habit)
        db.commit()

        return {
            "message": "Habit deleted successfully."
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete habit."
        )


# =========================
# GET HABIT HISTORY FOR A DATE
# =========================

@router.get(
    "/logs",
    response_model=list[HabitLogResponse]
)
def get_habit_logs(
    log_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(HabitLog).filter(
        HabitLog.user_id == current_user.id,
        HabitLog.log_date == log_date
    ).order_by(
        HabitLog.habit_id.asc()
    ).all()


# =========================
# GET MONTHLY HABIT HISTORY
# =========================

@router.get("/monthly-history")
def get_monthly_habit_history(
    year: int,
    month: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if month < 1 or month > 12:
        raise HTTPException(
            status_code=400,
            detail="Invalid month."
        )

    try:
        month_start = date(year, month, 1)

        calendar_days = calendar.monthrange(
            year,
            month
        )[1]

        month_end = date(
            year,
            month,
            calendar_days
        )

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid year or month."
        )

    today = get_today()

    # Do not show future month history
    if month_start > today:
        return []

    # Future dates must not count as missed
    effective_end = min(
        month_end,
        today
    )

    # Fetch user's habits
    all_habits = db.query(Habit).filter(
        Habit.user_id == current_user.id
    ).order_by(
        Habit.created_at.asc()
    ).all()

    # Include only habits created before the next month
    habits = []

    for habit in all_habits:
        habit_start = get_habit_creation_date(habit)

        if habit_start and habit_start < (
            month_end + timedelta(days=1)
        ):
            habits.append(habit)

    if not habits:
        return []

    habit_ids = [
        habit.id for habit in habits
    ]

    # Fetch completed logs in one query
    completed_logs = db.query(
        HabitLog.habit_id,
        HabitLog.log_date
    ).filter(
        HabitLog.user_id == current_user.id,
        HabitLog.habit_id.in_(habit_ids),
        HabitLog.log_date >= month_start,
        HabitLog.log_date <= effective_end,
        HabitLog.is_completed.is_(True)
    ).all()

    completed_dates_by_habit = {}

    for habit_id, log_date in completed_logs:
        completed_dates_by_habit.setdefault(
            habit_id,
            set()
        ).add(log_date)

    history = []

    for habit in habits:

        habit_creation_date = get_habit_creation_date(
            habit
        )

        if not habit_creation_date:
            continue

        # Tracking starts from habit creation date
        # or the first day of the selected month
        effective_start = max(
            month_start,
            habit_creation_date
        )

        if effective_start > effective_end:
            tracked_days = 0
            completed_days = 0
            missed_days = 0

        else:
            tracked_days = (
                effective_end - effective_start
            ).days + 1

            completed_dates = completed_dates_by_habit.get(
                habit.id,
                set()
            )

            completed_days = sum(
                1
                for completed_date in completed_dates
                if effective_start <= completed_date <= effective_end
            )

            missed_days = (
                tracked_days - completed_days
            )

        history.append({
            "habit_id": habit.id,
            "habit_title": habit.title,
            "year": year,
            "month": month,
            "calendar_days": calendar_days,
            "tracked_days": tracked_days,
            "completed_days": completed_days,
            "missed_days": missed_days
        })

    return history


# =========================
# SAVE OR UPDATE DAILY HABIT STATUS
# =========================

@router.put(
    "/{habit_id}/logs",
    response_model=HabitLogResponse
)
def update_habit_log(
    habit_id: int,
    log_data: HabitLogUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    habit = db.query(Habit).filter(
        Habit.id == habit_id,
        Habit.user_id == current_user.id
    ).first()

    if not habit:
        raise HTTPException(
            status_code=404,
            detail="Habit not found."
        )

    today = get_today()

    # Prevent future tracking
    if log_data.log_date > today:
        raise HTTPException(
            status_code=400,
            detail="Future habit tracking is not allowed."
        )

    habit_creation_date = get_habit_creation_date(
        habit
    )

    # Prevent tracking before habit creation
    if (
        habit_creation_date
        and log_data.log_date < habit_creation_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Habit tracking cannot start before habit creation."
        )

    log = db.query(HabitLog).filter(
        HabitLog.habit_id == habit_id,
        HabitLog.user_id == current_user.id,
        HabitLog.log_date == log_data.log_date
    ).first()

    try:
        if log:
            log.is_completed = log_data.is_completed

        else:
            log = HabitLog(
                habit_id=habit_id,
                user_id=current_user.id,
                log_date=log_data.log_date,
                is_completed=log_data.is_completed
            )

            db.add(log)

        db.commit()
        db.refresh(log)

        return log

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Habit status already exists. Please try again."
        )

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save habit status."
        )


# =========================
# GET CURRENT HABIT STREAK
# =========================

@router.get("/{habit_id}/streak")
def get_habit_streak(
    habit_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    habit = db.query(Habit).filter(
        Habit.id == habit_id,
        Habit.user_id == current_user.id
    ).first()

    if not habit:
        raise HTTPException(
            status_code=404,
            detail="Habit not found."
        )

    habit_creation_date = get_habit_creation_date(
        habit
    )

    if not habit_creation_date:
        return {
            "habit_id": habit_id,
            "streak": 0
        }

    today = get_today()

    completed_dates = db.query(
        HabitLog.log_date
    ).filter(
        HabitLog.habit_id == habit_id,
        HabitLog.user_id == current_user.id,
        HabitLog.is_completed.is_(True),
        HabitLog.log_date >= habit_creation_date,
        HabitLog.log_date <= today
    ).all()

    completed_dates = {
        item[0] for item in completed_dates
    }

    # If today is not completed,
    # check the streak from yesterday
    if today in completed_dates:
        current_date = today
    else:
        current_date = today - timedelta(days=1)

    streak = 0

    # Never count dates before habit creation
    while (
        current_date >= habit_creation_date
        and current_date in completed_dates
    ):
        streak += 1
        current_date -= timedelta(days=1)

    return {
        "habit_id": habit_id,
        "streak": streak
    }
