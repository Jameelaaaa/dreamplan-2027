
# from datetime import date, timedelta

# from fastapi import APIRouter, Depends, HTTPException
# from sqlalchemy.orm import Session

# from database import get_db
# from models import Habit, HabitLog, User
# from schemas import (
#     HabitCreate,
#     HabitUpdate,
#     HabitResponse,
#     HabitLogUpdate,
#     HabitLogResponse
# )
# from auth import get_current_user


# router = APIRouter(prefix="/habits", tags=["Habits"])


# # =========================
# # GET ALL HABITS
# # =========================
# @router.get("/", response_model=list[HabitResponse])
# def get_habits(
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     return db.query(Habit).filter(
#         Habit.user_id == current_user.id
#     ).order_by(Habit.created_at.desc()).all()


# # =========================
# # ADD NEW HABIT
# # =========================
# @router.post("/", response_model=HabitResponse)
# def create_habit(
#     habit_data: HabitCreate,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     title = habit_data.title.strip()

#     if not title:
#         raise HTTPException(
#             status_code=400,
#             detail="Habit title cannot be empty"
#         )

#     new_habit = Habit(
#         user_id=current_user.id,
#         title=title
#     )

#     db.add(new_habit)
#     db.commit()
#     db.refresh(new_habit)

#     return new_habit


# # =========================
# # EDIT HABIT
# # =========================
# @router.put("/{habit_id}", response_model=HabitResponse)
# def update_habit(
#     habit_id: int,
#     habit_data: HabitUpdate,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     habit = db.query(Habit).filter(
#         Habit.id == habit_id,
#         Habit.user_id == current_user.id
#     ).first()

#     if not habit:
#         raise HTTPException(
#             status_code=404,
#             detail="Habit not found"
#         )

#     title = habit_data.title.strip()

#     if not title:
#         raise HTTPException(
#             status_code=400,
#             detail="Habit title cannot be empty"
#         )

#     habit.title = title

#     db.commit()
#     db.refresh(habit)

#     return habit


# # =========================
# # DELETE HABIT
# # =========================
# @router.delete("/{habit_id}")
# def delete_habit(
#     habit_id: int,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     habit = db.query(Habit).filter(
#         Habit.id == habit_id,
#         Habit.user_id == current_user.id
#     ).first()

#     if not habit:
#         raise HTTPException(
#             status_code=404,
#             detail="Habit not found"
#         )

#     db.query(HabitLog).filter(
#         HabitLog.habit_id == habit_id,
#         HabitLog.user_id == current_user.id
#     ).delete(synchronize_session=False)

#     db.delete(habit)
#     db.commit()

#     return {"message": "Habit deleted successfully"}


# # =========================
# # GET HABIT HISTORY FOR A DATE
# # =========================
# @router.get("/logs", response_model=list[HabitLogResponse])
# def get_habit_logs(
#     log_date: date,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     return db.query(HabitLog).filter(
#         HabitLog.user_id == current_user.id,
#         HabitLog.log_date == log_date
#     ).all()


# # =========================
# # SAVE OR UPDATE DAILY HABIT STATUS
# # =========================
# @router.put("/{habit_id}/logs", response_model=HabitLogResponse)
# def update_habit_log(
#     habit_id: int,
#     log_data: HabitLogUpdate,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     habit = db.query(Habit).filter(
#         Habit.id == habit_id,
#         Habit.user_id == current_user.id
#     ).first()

#     if not habit:
#         raise HTTPException(
#             status_code=404,
#             detail="Habit not found"
#         )

#     log = db.query(HabitLog).filter(
#         HabitLog.habit_id == habit_id,
#         HabitLog.user_id == current_user.id,
#         HabitLog.log_date == log_data.log_date
#     ).first()

#     if log:
#         log.is_completed = log_data.is_completed
#     else:
#         log = HabitLog(
#             habit_id=habit_id,
#             user_id=current_user.id,
#             log_date=log_data.log_date,
#             is_completed=log_data.is_completed
#         )
#         db.add(log)

#     db.commit()
#     db.refresh(log)

#     return log


# # =========================
# # GET CURRENT HABIT STREAK
# # =========================
# @router.get("/{habit_id}/streak")
# def get_habit_streak(
#     habit_id: int,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ) -> dict[str, int]:

#     habit = db.query(Habit).filter(
#         Habit.id == habit_id,
#         Habit.user_id == current_user.id
#     ).first()

#     if not habit:
#         raise HTTPException(
#             status_code=404,
#             detail="Habit not found"
#         )

#     completed_dates = db.query(HabitLog.log_date).filter(
#         HabitLog.habit_id == habit_id,
#         HabitLog.user_id == current_user.id,
#         HabitLog.is_completed == True
#     ).all()

#     completed_dates = {
#         log_date[0] for log_date in completed_dates
#     }

#     today = date.today()
#     current_date = today

#     # If today is not completed, check from yesterday
#     if today not in completed_dates:
#         current_date = today - timedelta(days=1)

#     streak = 0

#     while current_date in completed_dates:
#         streak += 1
#         current_date -= timedelta(days=1)

#     return {
#         "habit_id": habit_id,
#         "streak": streak
#     }




from datetime import date, timedelta
import calendar

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Habit, HabitLog, User
from schemas import (
    HabitCreate,
    HabitUpdate,
    HabitResponse,
    HabitLogUpdate,
    HabitLogResponse
)
from auth import get_current_user


router = APIRouter(prefix="/habits", tags=["Habits"])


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
    ).order_by(Habit.created_at.desc()).all()


# =========================
# ADD NEW HABIT
# =========================
@router.post("/", response_model=HabitResponse)
def create_habit(
    habit_data: HabitCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    title = habit_data.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Habit title cannot be empty"
        )

    new_habit = Habit(
        user_id=current_user.id,
        title=title
    )

    db.add(new_habit)
    db.commit()
    db.refresh(new_habit)

    return new_habit


# =========================
# EDIT HABIT
# =========================
@router.put("/{habit_id}", response_model=HabitResponse)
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
            detail="Habit not found"
        )

    title = habit_data.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Habit title cannot be empty"
        )

    habit.title = title

    db.commit()
    db.refresh(habit)

    return habit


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
            detail="Habit not found"
        )

    db.query(HabitLog).filter(
        HabitLog.habit_id == habit_id,
        HabitLog.user_id == current_user.id
    ).delete(synchronize_session=False)

    db.delete(habit)
    db.commit()

    return {"message": "Habit deleted successfully"}


# =========================
# GET HABIT HISTORY FOR A DATE
# =========================
@router.get("/logs", response_model=list[HabitLogResponse])
def get_habit_logs(
    log_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(HabitLog).filter(
        HabitLog.user_id == current_user.id,
        HabitLog.log_date == log_date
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
            detail="Invalid month"
        )

    try:
        month_start = date(year, month, 1)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid year or month"
        )

    today = date.today()

    # Actual number of days in selected month
    calendar_days = calendar.monthrange(year, month)[1]

    month_end = date(year, month, calendar_days)

    # Do not count future dates as missed
    effective_end = min(month_end, today)

    # Future month: no tracked days yet
    if month_start > today:
        return []

    habits = db.query(Habit).filter(
        Habit.user_id == current_user.id,
        Habit.created_at < date(
            year + 1 if month == 12 else year,
            1 if month == 12 else month + 1,
            1
        )
    ).all()

    history = []

    for habit in habits:
        if not habit.created_at:
            continue

        habit_start = habit.created_at.date()

        # Habit tracking starts from the later of:
        # habit creation date OR first day of selected month
        effective_start = max(month_start, habit_start)

        if effective_start > effective_end:
            tracked_days = 0
            completed_days = 0
            missed_days = 0
        else:
            tracked_days = (
                effective_end - effective_start
            ).days + 1

            completed_days = db.query(HabitLog).filter(
                HabitLog.habit_id == habit.id,
                HabitLog.user_id == current_user.id,
                HabitLog.log_date >= effective_start,
                HabitLog.log_date <= effective_end,
                HabitLog.is_completed.is_(True)
            ).count()

            missed_days = max(
                tracked_days - completed_days,
                0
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
@router.put("/{habit_id}/logs", response_model=HabitLogResponse)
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
            detail="Habit not found"
        )

    log = db.query(HabitLog).filter(
        HabitLog.habit_id == habit_id,
        HabitLog.user_id == current_user.id,
        HabitLog.log_date == log_data.log_date
    ).first()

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
            detail="Habit not found"
        )

    completed_dates = db.query(
        HabitLog.log_date
    ).filter(
        HabitLog.habit_id == habit_id,
        HabitLog.user_id == current_user.id,
        HabitLog.is_completed.is_(True)
    ).all()

    completed_dates = {
        item[0] for item in completed_dates
    }

    today = date.today()
    current_date = today

    if today not in completed_dates:
        current_date = today - timedelta(days=1)

    streak = 0

    while current_date in completed_dates:
        streak += 1
        current_date -= timedelta(days=1)

    return {
        "habit_id": habit_id,
        "streak": streak
    }
