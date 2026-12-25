from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.src.database.database import get_db
from backend.src.database.models import Planner, User
from backend.src.database.schemas import PlannerCreate, PlannerUpdate, PlannerResponse
from backend.src.auth.auth import get_current_user


router = APIRouter(
    prefix="/planner",
    tags=["Daily Planner"]
)


# =========================
# GET ALL USER PLANS
# =========================

@router.get("/", response_model=list[PlannerResponse])
def get_plans(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Planner).filter(
        Planner.user_id == current_user.id
    ).order_by(
        Planner.plan_date.asc()
    ).all()


# =========================
# GET PLAN FOR A DATE
# =========================

@router.get("/{plan_date}", response_model=PlannerResponse)
def get_plan(
    plan_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    plan = db.query(Planner).filter(
        Planner.user_id == current_user.id,
        Planner.plan_date == plan_date
    ).first()

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Plan not found for this date."
        )

    return plan


# =========================
# CREATE DAILY PLAN
# =========================

@router.post(
    "/",
    response_model=PlannerResponse,
    status_code=201
)
def create_plan(
    plan_data: PlannerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    plan_text = plan_data.plan_text.strip()

    if not plan_text:
        raise HTTPException(
            status_code=422,
            detail="Plan text cannot be empty."
        )

    existing_plan = db.query(Planner).filter(
        Planner.user_id == current_user.id,
        Planner.plan_date == plan_data.plan_date
    ).first()

    if existing_plan:
        raise HTTPException(
            status_code=409,
            detail="A plan already exists for this date. Update it instead."
        )

    try:
        new_plan = Planner(
            plan_date=plan_data.plan_date,
            plan_text=plan_text,
            user_id=current_user.id
        )

        db.add(new_plan)
        db.commit()
        db.refresh(new_plan)

        return new_plan

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="A plan already exists for this date."
        )

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to create daily plan."
        )


# =========================
# UPDATE DAILY PLAN
# =========================

@router.put("/{plan_date}", response_model=PlannerResponse)
def update_plan(
    plan_date: date,
    plan_data: PlannerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    plan = db.query(Planner).filter(
        Planner.user_id == current_user.id,
        Planner.plan_date == plan_date
    ).first()

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Plan not found for this date."
        )

    plan_text = plan_data.plan_text.strip()

    if not plan_text:
        raise HTTPException(
            status_code=422,
            detail="Plan text cannot be empty."
        )

    try:
        plan.plan_text = plan_text

        db.commit()
        db.refresh(plan)

        return plan

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update daily plan."
        )


# =========================
# DELETE DAILY PLAN
# =========================

@router.delete("/{plan_date}")
def delete_plan(
    plan_date: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    plan = db.query(Planner).filter(
        Planner.user_id == current_user.id,
        Planner.plan_date == plan_date
    ).first()

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Plan not found."
        )

    try:
        db.delete(plan)
        db.commit()

        return {
            "message": "Daily plan deleted successfully"
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete daily plan."
        )
