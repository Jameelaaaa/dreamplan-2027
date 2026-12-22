
from datetime import date, datetime
from typing import Optional, Literal

from pydantic import BaseModel, EmailStr, ConfigDict, Field


# =========================
# AUTHENTICATION SCHEMAS
# =========================

class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    profile_image_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

    id: int
    name: str
    email: EmailStr
    profile_image_url: Optional[str] = None


# =========================
# TODO SCHEMAS
# =========================

class TodoCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    due_date: date
    priority: str = "Medium"
    notes: Optional[str] = None


class TodoUpdate(BaseModel):
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200
    )
    due_date: Optional[date] = None
    priority: Optional[str] = None
    is_completed: Optional[bool] = None
    notes: Optional[str] = None


class TodoResponse(BaseModel):
    id: int
    title: str
    due_date: date
    priority: str
    is_completed: bool
    notes: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# =========================
# EVENT SCHEMAS
# =========================

class EventCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    event_date: date
    description: Optional[str] = None


class EventUpdate(BaseModel):
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200
    )
    event_date: Optional[date] = None
    description: Optional[str] = None


class EventResponse(BaseModel):
    id: int
    title: str
    event_date: date
    description: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# =========================
# PLANNER SCHEMAS
# =========================

class PlannerCreate(BaseModel):
    plan_date: date
    plan_text: str = Field(min_length=1)


class PlannerUpdate(BaseModel):
    plan_text: str = Field(min_length=1)


class PlannerResponse(BaseModel):
    id: int
    plan_date: date
    plan_text: str

    model_config = ConfigDict(from_attributes=True)


# =========================
# BUDGET SCHEMAS
# =========================

class BudgetCreate(BaseModel):
    budget_month: date
    budget_limit: int = Field(ge=0)


class BudgetResponse(BaseModel):
    id: int
    budget_month: date
    budget_limit: int

    model_config = ConfigDict(from_attributes=True)


class TransactionCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    amount: int = Field(gt=0)
    transaction_type: str
    category: str
    transaction_date: date
    description: str | None = None


class TransactionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    amount: int | None = Field(default=None, gt=0)
    transaction_type: str | None = None
    category: str | None = None
    transaction_date: date | None = None
    description: str | None = None


class TransactionResponse(BaseModel):
    id: int
    title: str
    amount: int
    transaction_type: str
    category: str
    transaction_date: date
    description: str | None = None

    model_config = ConfigDict(from_attributes=True)


# =========================
# JOURNAL SCHEMAS
# =========================

class JournalCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1)
    entry_date: date


class JournalUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    content: str | None = Field(default=None, min_length=1)
    entry_date: date | None = None


class JournalResponse(BaseModel):
    id: int
    title: str
    content: str
    entry_date: date

    model_config = ConfigDict(from_attributes=True)


# =========================
# HABIT SCHEMAS
# =========================

class HabitCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)


class HabitUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=200)


class HabitResponse(BaseModel):
    id: int
    title: str

    model_config = ConfigDict(from_attributes=True)


class HabitLogUpdate(BaseModel):
    log_date: date
    is_completed: bool


class HabitLogResponse(BaseModel):
    id: int
    habit_id: int
    log_date: date
    is_completed: bool

    model_config = ConfigDict(from_attributes=True)


# =========================
# QUICK NOTES SCHEMAS
# =========================

class QuickNoteCreate(BaseModel):
    title: str = Field(
        min_length=1,
        max_length=200
    )

    content: str = Field(
        min_length=1
    )


class QuickNoteUpdate(BaseModel):
    title: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200
    )

    content: Optional[str] = Field(
        default=None,
        min_length=1
    )


class QuickNoteResponse(BaseModel):
    id: int
    title: str
    content: str
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# =========================
# VISION BOARD SCHEMAS
# =========================

class VisionCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    image_data: Optional[str] = None
    image_content_type: Optional[str] = None


class VisionResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    image_data: Optional[str] = None
    image_content_type: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# =========================
# USER SETTINGS SCHEMAS
# =========================

class SettingsUpdate(BaseModel):
    theme: Literal["lavender", "lilac", "dark"] = "lavender"

    date_format: Literal[
        "DD/MM/YYYY",
        "MM/DD/YYYY",
        "YYYY-MM-DD",
        "DD - MM - YYYY"
    ] = "DD/MM/YYYY"

    week_start: Literal["Monday", "Sunday"] = "Monday"

    calendar_view: Literal["Monthly", "Weekly"] = "Monthly"


class SettingsResponse(BaseModel):
    theme: str
    date_format: str
    week_start: str
    calendar_view: str

    model_config = ConfigDict(from_attributes=True)


# =========================
# DAILY INSPIRATION SCHEMAS
# =========================

class DailyInspirationCreate(BaseModel):
    inspiration_text: str = Field(
        min_length=1,
        max_length=300
    )

    inspiration_date: date


class DailyInspirationUpdate(BaseModel):
    inspiration_text: str = Field(
        min_length=1,
        max_length=300
    )


class DailyInspirationResponse(BaseModel):
    id: int
    inspiration_text: str
    inspiration_date: date

    model_config = ConfigDict(
        from_attributes=True
    )


# =========================
# UPDATE USER PROFILE SCHEMAS
# =========================

class UserProfileUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr


# =========================
# PROFILE PHOTO SCHEMA
# =========================

class ProfilePhotoUpdate(BaseModel):
    profile_image_url: Optional[str] = None


# =========================
# CHANGE PASSWORD SCHEMA
# =========================

class ChangePassword(BaseModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


# =========================
# FORGOT PASSWORD SCHEMAS
# =========================

class ForgotPasswordRequest(BaseModel):
    email: EmailStr


# =========================
# VERIFY OTP SCHEMA
# =========================

class VerifyOTPRequest(BaseModel):
    email: EmailStr

    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^\d{6}$"
    )


# =========================
# RESET PASSWORD SCHEMA
# =========================

class ResetPasswordRequest(BaseModel):
    email: EmailStr

    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^\d{6}$"
    )

    new_password: str = Field(
        min_length=8,
        max_length=128
    )
