
# from sqlalchemy import (
#     Column,
#     Integer,
#     String,
#     DateTime,
#     Boolean,
#     ForeignKey,
#     Date,
#     Text,
#     UniqueConstraint
# )

# from sqlalchemy.sql import func

# from database import Base


# # =========================
# # USER TABLE
# # =========================

# class User(Base):
#     __tablename__ = "users"

#     id = Column(Integer, primary_key=True, index=True)

#     name = Column(String(100), nullable=False)

#     email = Column(
#         String(150),
#         unique=True,
#         index=True,
#         nullable=False
#     )

#     hashed_password = Column(String(255), nullable=False)

#     # PROFILE PHOTO URL (CLOUDINARY)
#     profile_image_url = Column(
#         String(500),
#         nullable=True
#     )

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )


# # =========================
# # TODO TABLE
# # =========================

# class Todo(Base):
#     __tablename__ = "todos"

#     id = Column(Integer, primary_key=True, index=True)

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     title = Column(String(200), nullable=False)

#     due_date = Column(Date, nullable=False)

#     priority = Column(
#         String(20),
#         default="Medium"
#     )

#     is_completed = Column(
#         Boolean,
#         default=False
#     )

#     notes = Column(Text, nullable=True)

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )


# # =========================
# # EVENTS TABLE
# # =========================

# class Event(Base):
#     __tablename__ = "events"

#     id = Column(Integer, primary_key=True, index=True)

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     title = Column(String(200), nullable=False)

#     event_date = Column(Date, nullable=False)

#     description = Column(Text, nullable=True)

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )


# # =========================
# # PLANNER TABLE
# # =========================

# class Planner(Base):
#     __tablename__ = "planner_entries"

#     __table_args__ = (
#         UniqueConstraint(
#             "user_id",
#             "plan_date",
#             name="unique_user_daily_plan"
#         ),
#     )

#     id = Column(Integer, primary_key=True, index=True)

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     plan_date = Column(Date, nullable=False)

#     plan_text = Column(Text, nullable=False)

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )

#     updated_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         onupdate=func.now()
#     )


# # =========================
# # MONTHLY BUDGET TABLE
# # =========================

# class MonthlyBudget(Base):
#     __tablename__ = "monthly_budgets"

#     __table_args__ = (
#         UniqueConstraint(
#             "user_id",
#             "budget_month",
#             name="unique_user_monthly_budget"
#         ),
#     )

#     id = Column(Integer, primary_key=True, index=True)

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     # First day of the selected month
#     budget_month = Column(Date, nullable=False)

#     budget_limit = Column(Integer, nullable=False, default=0)

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )

#     updated_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         onupdate=func.now()
#     )


# # =========================
# # TRANSACTIONS TABLE
# # =========================

# class Transaction(Base):
#     __tablename__ = "transactions"

#     id = Column(Integer, primary_key=True, index=True)

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     title = Column(String(200), nullable=False)

#     amount = Column(Integer, nullable=False)

#     transaction_type = Column(
#         String(20),
#         nullable=False
#     )

#     category = Column(
#         String(100),
#         nullable=False
#     )

#     transaction_date = Column(Date, nullable=False)

#     description = Column(Text, nullable=True)

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )


# # =========================
# # JOURNAL ENTRIES TABLE
# # =========================

# class JournalEntry(Base):
#     __tablename__ = "journal_entries"

#     id = Column(Integer, primary_key=True, index=True)

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     title = Column(String(200), nullable=False)

#     content = Column(Text, nullable=False)

#     entry_date = Column(Date, nullable=False)

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )

#     updated_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         onupdate=func.now()
#     )


# # =========================
# # HABITS TABLE
# # =========================

# class Habit(Base):
#     __tablename__ = "habits"

#     id = Column(Integer, primary_key=True, index=True)

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     title = Column(String(200), nullable=False)

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )


# # =========================
# # HABIT DAILY LOGS TABLE
# # =========================

# class HabitLog(Base):
#     __tablename__ = "habit_logs"

#     __table_args__ = (
#         UniqueConstraint(
#             "habit_id",
#             "log_date",
#             name="unique_habit_daily_log"
#         ),
#     )

#     id = Column(Integer, primary_key=True, index=True)

#     habit_id = Column(
#         Integer,
#         ForeignKey("habits.id"),
#         nullable=False,
#         index=True
#     )

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     log_date = Column(Date, nullable=False)

#     is_completed = Column(
#         Boolean,
#         default=False,
#         nullable=False
#     )

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now()
#     )


# # =========================
# # QUICK NOTES TABLE
# # =========================

# class QuickNote(Base):
#     __tablename__ = "quick_notes"

#     id = Column(
#         Integer,
#         primary_key=True,
#         index=True
#     )

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     title = Column(
#         String(200),
#         nullable=False
#     )

#     content = Column(
#         Text,
#         nullable=False
#     )

#     # Automatically saves note creation date and time
#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         nullable=False
#     )

#     # Automatically updates when note is edited
#     updated_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         onupdate=func.now(),
#         nullable=False
#     )


# # =========================
# # VISION BOARD TABLE
# # =========================

# class Vision(Base):
#     __tablename__ = "visions"

#     id = Column(
#         Integer,
#         primary_key=True,
#         index=True
#     )

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     title = Column(
#         String(200),
#         nullable=False
#     )

#     description = Column(
#         Text,
#         nullable=True
#     )

#     image_data = Column(
#         Text,
#         nullable=True
#     )

#     image_content_type = Column(
#         String(100),
#         nullable=True
#     )

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         nullable=False
#     )


# # =========================
# # USER SETTINGS TABLE
# # =========================

# class UserSettings(Base):
#     __tablename__ = "user_settings"

#     id = Column(Integer, primary_key=True, index=True)

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         unique=True,
#         nullable=False,
#         index=True
#     )

#     theme = Column(
#         String(20),
#         nullable=False,
#         default="lavender"
#     )

#     date_format = Column(
#         String(20),
#         nullable=False,
#         default="DD/MM/YYYY"
#     )

#     week_start = Column(
#         String(20),
#         nullable=False,
#         default="Monday"
#     )

#     calendar_view = Column(
#         String(20),
#         nullable=False,
#         default="Monthly"
#     )

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         nullable=False
#     )

#     updated_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         onupdate=func.now(),
#         nullable=False
#     )


# # =========================
# # DAILY INSPIRATION TABLE
# # =========================

# class DailyInspiration(Base):
#     __tablename__ = "daily_inspirations"

#     __table_args__ = (
#         UniqueConstraint(
#             "user_id",
#             "inspiration_date",
#             name="unique_user_daily_inspiration"
#         ),
#     )

#     id = Column(
#         Integer,
#         primary_key=True,
#         index=True
#     )

#     user_id = Column(
#         Integer,
#         ForeignKey("users.id"),
#         nullable=False,
#         index=True
#     )

#     inspiration_text = Column(
#         String(300),
#         nullable=False
#     )

#     inspiration_date = Column(
#         Date,
#         nullable=False
#     )

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         nullable=False
#     )

#     updated_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#         onupdate=func.now(),
#         nullable=False
#     )


from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Boolean,
    ForeignKey,
    Date,
    Text,
    UniqueConstraint
)

from sqlalchemy.sql import func

from database import Base


# =========================
# USER TABLE
# =========================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)

    email = Column(
        String(150),
        unique=True,
        index=True,
        nullable=False
    )

    hashed_password = Column(String(255), nullable=False)

    profile_image_url = Column(String(500), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# =========================
# TODO TABLE
# =========================

class Todo(Base):
    __tablename__ = "todos"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)
    due_date = Column(Date, nullable=False)
    priority = Column(String(20), default="Medium")
    is_completed = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# =========================
# EVENTS TABLE
# =========================

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)
    event_date = Column(Date, nullable=False)
    description = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# =========================
# PLANNER TABLE
# =========================

class Planner(Base):
    __tablename__ = "planner_entries"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "plan_date",
            name="unique_user_daily_plan"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    plan_date = Column(Date, nullable=False)
    plan_text = Column(Text, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


# =========================
# MONTHLY BUDGET TABLE
# =========================

class MonthlyBudget(Base):
    __tablename__ = "monthly_budgets"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "budget_month",
            name="unique_user_monthly_budget"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    budget_month = Column(Date, nullable=False)
    budget_limit = Column(Integer, nullable=False, default=0)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


# =========================
# TRANSACTIONS TABLE
# =========================

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)
    amount = Column(Integer, nullable=False)
    transaction_type = Column(String(20), nullable=False)
    category = Column(String(100), nullable=False)
    transaction_date = Column(Date, nullable=False)
    description = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# =========================
# JOURNAL ENTRIES TABLE
# =========================

class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    entry_date = Column(Date, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


# =========================
# HABITS TABLE
# =========================

class Habit(Base):
    __tablename__ = "habits"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# =========================
# HABIT DAILY LOGS TABLE
# =========================

class HabitLog(Base):
    __tablename__ = "habit_logs"

    __table_args__ = (
        UniqueConstraint(
            "habit_id",
            "log_date",
            name="unique_habit_daily_log"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    habit_id = Column(
        Integer,
        ForeignKey("habits.id"),
        nullable=False,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    log_date = Column(Date, nullable=False)
    is_completed = Column(Boolean, default=False, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# =========================
# QUICK NOTES TABLE
# =========================

class QuickNote(Base):
    __tablename__ = "quick_notes"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )


# =========================
# VISION BOARD TABLE
# =========================

class Vision(Base):
    __tablename__ = "visions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    image_data = Column(Text, nullable=True)
    image_content_type = Column(String(100), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


# =========================
# USER SETTINGS TABLE
# =========================

class UserSettings(Base):
    __tablename__ = "user_settings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False,
        index=True
    )

    theme = Column(String(20), nullable=False, default="lavender")
    date_format = Column(String(20), nullable=False, default="DD/MM/YYYY")
    week_start = Column(String(20), nullable=False, default="Monday")
    calendar_view = Column(String(20), nullable=False, default="Monthly")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )


# =========================
# DAILY INSPIRATION TABLE
# =========================

class DailyInspiration(Base):
    __tablename__ = "daily_inspirations"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "inspiration_date",
            name="unique_user_daily_inspiration"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    inspiration_text = Column(String(300), nullable=False)
    inspiration_date = Column(Date, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )


# =========================
# PASSWORD RESET OTP TABLE
# =========================

class PasswordResetOTP(Base):
    __tablename__ = "password_reset_otps"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False,
        index=True
    )

    otp_hash = Column(String(255), nullable=False)

    expires_at = Column(
        DateTime(timezone=True),
        nullable=False
    )

    attempts = Column(
        Integer,
        nullable=False,
        default=0
    )

    verified_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    used_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
