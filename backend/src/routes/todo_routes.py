from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.src.database.database import get_db
from backend.src.database.models import Todo, User
from backend.src.database.schemas import TodoCreate, TodoUpdate, TodoResponse
from backend.src.auth.auth import get_current_user


router = APIRouter(
    prefix="/todos",
    tags=["To-Do List"]
)


# =========================
# GET ALL TASKS
# =========================

@router.get("/", response_model=list[TodoResponse])
def get_todos(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Todo).filter(
        Todo.user_id == current_user.id
    ).order_by(
        Todo.due_date.asc(),
        Todo.id.desc()
    ).all()


# =========================
# ADD NEW TASK
# =========================

@router.post(
    "/",
    response_model=TodoResponse,
    status_code=201
)
def create_todo(
    todo_data: TodoCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    title = todo_data.title.strip()

    if not title:
        raise HTTPException(
            status_code=422,
            detail="Task title cannot be empty."
        )

    try:
        new_todo = Todo(
            title=title,
            due_date=todo_data.due_date,
            priority=todo_data.priority,
            notes=todo_data.notes,
            user_id=current_user.id,
            is_completed=False
        )

        db.add(new_todo)
        db.commit()
        db.refresh(new_todo)

        return new_todo

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to create task."
        )


# =========================
# UPDATE TASK
# =========================

@router.put(
    "/{todo_id}",
    response_model=TodoResponse
)
def update_todo(
    todo_id: int,
    todo_data: TodoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    todo = db.query(Todo).filter(
        Todo.id == todo_id,
        Todo.user_id == current_user.id
    ).first()

    if not todo:
        raise HTTPException(
            status_code=404,
            detail="Task not found."
        )

    update_data = todo_data.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update data provided."
        )

    # Validate title
    if "title" in update_data:
        if (
            update_data["title"] is None
            or not update_data["title"].strip()
        ):
            raise HTTPException(
                status_code=422,
                detail="Task title cannot be empty."
            )

        update_data["title"] = update_data["title"].strip()

    # Validate notes
    if "notes" in update_data and update_data["notes"] is not None:
        update_data["notes"] = update_data["notes"].strip()

    try:
        for key, value in update_data.items():
            setattr(todo, key, value)

        db.commit()
        db.refresh(todo)

        return todo

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update task."
        )


# =========================
# DELETE TASK
# =========================

@router.delete("/{todo_id}")
def delete_todo(
    todo_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    todo = db.query(Todo).filter(
        Todo.id == todo_id,
        Todo.user_id == current_user.id
    ).first()

    if not todo:
        raise HTTPException(
            status_code=404,
            detail="Task not found."
        )

    try:
        db.delete(todo)
        db.commit()

        return {
            "message": "Task deleted successfully"
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete task."
        )
