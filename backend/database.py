import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base


# =========================
# LOAD ENVIRONMENT VARIABLES
# =========================

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing from .env")


# =========================
# DATABASE URL CONFIGURATION
# =========================

if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgresql://",
        "postgresql+psycopg://",
        1
    )


# =========================
# DATABASE ENGINE
# =========================

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)


# =========================
# DATABASE SESSION
# =========================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# =========================
# DECLARATIVE BASE
# =========================

Base = declarative_base()


# =========================
# DATABASE SESSION DEPENDENCY
# =========================

def get_db():
    db = SessionLocal()

    try:
        yield db

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()
