from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.src.database.database import get_db
from backend.src.database.models import MonthlyBudget, Transaction, User
from backend.src.database.schemas import (
    BudgetCreate,
    BudgetResponse,
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
)
from backend.src.auth.auth import get_current_user


router = APIRouter(
    prefix="/budget",
    tags=["Budget"]
)


# =========================
# HELPER: GET MONTH START
# =========================

def get_month_start(value: date):
    return date(value.year, value.month, 1)


# =========================
# GET MONTHLY BUDGET
# =========================

# =========================
# GET MONTHLY BUDGET
# =========================

@router.get(
    "/monthly/{budget_month}",
    response_model=BudgetResponse
)
def get_monthly_budget(
    budget_month: date,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    month_start = get_month_start(budget_month)

    budget = db.query(MonthlyBudget).filter(
        MonthlyBudget.user_id == current_user.id,
        MonthlyBudget.budget_month == month_start
    ).first()

    if not budget:
        return {
            "id": 0,
            "user_id": current_user.id,
            "budget_month": month_start,
            "budget_limit": 0
        }

    return budget


# =========================
# CREATE OR UPDATE MONTHLY BUDGET
# =========================

@router.put(
    "/monthly",
    response_model=BudgetResponse
)
def save_monthly_budget(
    budget_data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    month_start = get_month_start(budget_data.budget_month)

    budget = db.query(MonthlyBudget).filter(
        MonthlyBudget.user_id == current_user.id,
        MonthlyBudget.budget_month == month_start
    ).first()

    try:
        if budget:
            budget.budget_limit = budget_data.budget_limit

        else:
            budget = MonthlyBudget(
                user_id=current_user.id,
                budget_month=month_start,
                budget_limit=budget_data.budget_limit
            )

            db.add(budget)

        db.commit()
        db.refresh(budget)

        return budget

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="A budget for this month may already exist. Please try again."
        )

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save monthly budget."
        )


# =========================
# GET TRANSACTIONS
# =========================

@router.get(
    "/transactions",
    response_model=list[TransactionResponse]
)
def get_transactions(
    month: date | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Transaction).filter(
        Transaction.user_id == current_user.id
    )

    if month:
        month_start = get_month_start(month)

        if month.month == 12:
            next_month = date(month.year + 1, 1, 1)
        else:
            next_month = date(
                month.year,
                month.month + 1,
                1
            )

        query = query.filter(
            Transaction.transaction_date >= month_start,
            Transaction.transaction_date < next_month
        )

    return query.order_by(
        Transaction.transaction_date.desc(),
        Transaction.id.desc()
    ).all()


# =========================
# ADD TRANSACTION
# =========================

@router.post(
    "/transactions",
    response_model=TransactionResponse,
    status_code=201
)
def add_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    title = transaction_data.title.strip()
    transaction_type = transaction_data.transaction_type.strip().lower()
    category = transaction_data.category.strip()

    if not title:
        raise HTTPException(
            status_code=422,
            detail="Transaction title cannot be empty."
        )

    if transaction_type not in ["income", "expense"]:
        raise HTTPException(
            status_code=422,
            detail="Transaction type must be income or expense."
        )

    if not category:
        raise HTTPException(
            status_code=422,
            detail="Transaction category cannot be empty."
        )

    try:
        new_transaction = Transaction(
            user_id=current_user.id,
            title=title,
            amount=transaction_data.amount,
            transaction_type=transaction_type,
            category=category,
            transaction_date=transaction_data.transaction_date,
            description=transaction_data.description
        )

        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)

        return new_transaction

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to add transaction."
        )


# =========================
# UPDATE TRANSACTION
# =========================

@router.put(
    "/transactions/{transaction_id}",
    response_model=TransactionResponse
)
def update_transaction(
    transaction_id: int,
    transaction_data: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found."
        )

    updates = transaction_data.model_dump(
        exclude_unset=True
    )

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No transaction details were provided."
        )

    # Validate title
    if "title" in updates:
        if updates["title"] is None or not updates["title"].strip():
            raise HTTPException(
                status_code=422,
                detail="Transaction title cannot be empty."
            )

        updates["title"] = updates["title"].strip()

    # Validate amount
    if "amount" in updates:
        if updates["amount"] is None or updates["amount"] <= 0:
            raise HTTPException(
                status_code=422,
                detail="Transaction amount must be greater than zero."
            )

    # Validate transaction type
    if "transaction_type" in updates:
        if updates["transaction_type"] is None:
            raise HTTPException(
                status_code=422,
                detail="Transaction type cannot be empty."
            )

        transaction_type = updates["transaction_type"].strip().lower()

        if transaction_type not in ["income", "expense"]:
            raise HTTPException(
                status_code=422,
                detail="Transaction type must be income or expense."
            )

        updates["transaction_type"] = transaction_type

    # Validate category
    if "category" in updates:
        if updates["category"] is None or not updates["category"].strip():
            raise HTTPException(
                status_code=422,
                detail="Transaction category cannot be empty."
            )

        updates["category"] = updates["category"].strip()

    # Validate transaction date
    if "transaction_date" in updates:
        if updates["transaction_date"] is None:
            raise HTTPException(
                status_code=422,
                detail="Transaction date cannot be empty."
            )

    try:
        for field, value in updates.items():
            setattr(transaction, field, value)

        db.commit()
        db.refresh(transaction)

        return transaction

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update transaction."
        )


# =========================
# DELETE TRANSACTION
# =========================

@router.delete(
    "/transactions/{transaction_id}"
)
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found."
        )

    try:
        db.delete(transaction)
        db.commit()

        return {
            "message": "Transaction deleted successfully."
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete transaction."
        )
