from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from backend.src.database.database import engine, Base
import backend.src.database.models as models

# =========================
# IMPORT API ROUTES
# =========================

from backend.src.auth.auth_routes import router as auth_router
from backend.src.routes.todo_routes import router as todo_router
from backend.src.routes.event_routes import router as event_router
from backend.src.routes.planner_routes import router as planner_router
from backend.src.routes.budget_routes import router as budget_router
from backend.src.routes.journal_routes import router as journal_router
from backend.src.routes.habit_routes import router as habit_router
from backend.src.routes.quick_note_routes import router as quick_note_router
from backend.src.routes.vision_routes import router as vision_router
from backend.src.routes.settings_routes import router as settings_router
from backend.src.routes.daily_inspiration_routes import router as daily_inspiration_router


# =========================
# CREATE DATABASE TABLES
# =========================

Base.metadata.create_all(bind=engine)


# =========================
# CREATE FASTAPI APP
# =========================

app = FastAPI(
    title="DreamPlan 2027 API"
)

# =========================
# CORS CONFIGURATION
# =========================

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://dreamplan-2027-frontend.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# REGISTER API ROUTES
# =========================

app.include_router(auth_router)
app.include_router(todo_router)
app.include_router(event_router)
app.include_router(planner_router)
app.include_router(budget_router)
app.include_router(journal_router)
app.include_router(habit_router)
app.include_router(quick_note_router)
app.include_router(vision_router)
app.include_router(settings_router)
app.include_router(daily_inspiration_router)


# =========================
# HOME ROUTE
# =========================

@app.get("/")
def home():
    return {
        "message": "Welcome to DreamPlan 2027 Backend!"
    }


# =========================
# HEALTH CHECK
# =========================

@app.get("/health")
def health_check():
    return {
        "status": "Backend is running"
    }


# =========================
# DATABASE CONNECTION TEST
# =========================

@app.get("/test-db")
def test_database():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT 1"))

            return {
                "database": "Connected successfully!",
                "test_result": result.scalar()
            }

    except Exception as error:
        # Keep the details in the server log, not in the response
        print("Database error:", error)

        return {
            "database": "Connection failed"
        }