
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import MonthlyBudget, Transaction, User
from schemas import (
    BudgetCreate,
    BudgetResponse,
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
)
from auth import get_current_user


router = APIRouter(
    prefix="/budget",
    tags=["Budget"]
)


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
    month_start = date(
        budget_month.year,
        budget_month.month,
        1
    )

    budget = db.query(MonthlyBudget).filter(
        MonthlyBudget.user_id == current_user.id,
        MonthlyBudget.budget_month == month_start
    ).first()

    if not budget:
        raise HTTPException(
            status_code=404,
            detail="Monthly budget not found"
        )

    return budget


# =========================
# CREATE OR UPDATE MONTHLY BUDGET
# =========================
@router.put("/monthly", response_model=BudgetResponse)
def save_monthly_budget(
    budget_data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    month_start = date(
        budget_data.budget_month.year,
        budget_data.budget_month.month,
        1
    )

    budget = db.query(MonthlyBudget).filter(
        MonthlyBudget.user_id == current_user.id,
        MonthlyBudget.budget_month == month_start
    ).first()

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
        month_start = date(month.year, month.month, 1)

        if month.month == 12:
            next_month = date(month.year + 1, 1, 1)
        else:
            next_month = date(month.year, month.month + 1, 1)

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
    if transaction_data.transaction_type not in ["income", "expense"]:
        raise HTTPException(
            status_code=400,
            detail="Transaction type must be income or expense"
        )

    new_transaction = Transaction(
        user_id=current_user.id,
        title=transaction_data.title.strip(),
        amount=transaction_data.amount,
        transaction_type=transaction_data.transaction_type,
        category=transaction_data.category,
        transaction_date=transaction_data.transaction_date,
        description=transaction_data.description
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return new_transaction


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
            detail="Transaction not found"
        )

    updates = transaction_data.model_dump(exclude_unset=True)

    if "transaction_type" in updates:
        if updates["transaction_type"] not in ["income", "expense"]:
            raise HTTPException(
                status_code=400,
                detail="Transaction type must be income or expense"
            )

    if "title" in updates and updates["title"] is not None:
        updates["title"] = updates["title"].strip()

    for field, value in updates.items():
        setattr(transaction, field, value)

    db.commit()
    db.refresh(transaction)

    return transaction


# =========================
# DELETE TRANSACTION
# =========================
@router.delete("/transactions/{transaction_id}")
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
            detail="Transaction not found"
        )

    db.delete(transaction)
    db.commit()

    return {
        "message": "Transaction deleted successfully"
    }
