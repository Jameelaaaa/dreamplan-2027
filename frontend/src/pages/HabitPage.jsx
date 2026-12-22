import { useEffect, useRef, useState } from "react";

import {
  Target,
  Plus,
  Check,
  Trash2,
  Pencil,
  X,
  CalendarDays,
  Flame,
  TrendingUp,
  CircleCheck,
  CircleX,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import API from "../api/axios";

import {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  getHabitLogs,
  updateHabitLog,
} from "../api/habits";

import { useCachedFetch } from "../hooks/useCachedFetch";
import MonthPicker from "../components/MonthPicker";
import CustomAlert from "../components/CustomAlert";

import "./HabitPage.css";

// =========================
// DATE HELPERS
// =========================

function getToday() {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(today.getDate()).padStart(2, "0")}`;
}

function getCurrentMonth() {
  return getToday().slice(0, 7);
}

function formatMonth(monthValue) {
  if (!monthValue) return "";

  const [year, month] = monthValue.split("-");

  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    },
  );
}

function getDaysInMonth(monthValue) {
  if (!monthValue) return 0;

  const [year, month] = monthValue.split("-").map(Number);

  return new Date(year, month, 0).getDate();
}

function formatDateLabel(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function makeDateValue(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(
    2,
    "0",
  )}`;
}

// =========================
// CUSTOM DATE PICKER
// =========================

function HabitDatePicker({ value, onChange, maxDate }) {
  const [open, setOpen] = useState(false);

  const [viewDate, setViewDate] = useState(() => {
    const [year, month] = value.split("-").map(Number);
    return new Date(year, month - 1, 1);
  });

  const wrapperRef = useRef(null);

  const [maxYear, maxMonth] = maxDate.split("-").map(Number);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const mondayOffset = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const isFutureMonth =
    year > maxYear || (year === maxYear && month + 1 > maxMonth);

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function openPicker() {
    if (!open) {
      const [selectedYear, selectedMonth] = value.split("-").map(Number);
      setViewDate(new Date(selectedYear, selectedMonth - 1, 1));
    }

    setOpen((previous) => !previous);
  }

  function changeMonth(amount) {
    setViewDate((previous) => {
      return new Date(previous.getFullYear(), previous.getMonth() + amount, 1);
    });
  }

  function chooseDate(day) {
    const dateValue = makeDateValue(year, month, day);

    if (dateValue > maxDate) return;

    onChange(dateValue);
    setOpen(false);
  }

  function chooseToday() {
    onChange(maxDate);

    const [todayYear, todayMonth] = maxDate.split("-").map(Number);

    setViewDate(new Date(todayYear, todayMonth - 1, 1));
    setOpen(false);
  }

  return (
    <div className="habit-date-picker" ref={wrapperRef}>
      <button
        type="button"
        className={`habit-date-trigger ${open ? "active" : ""}`}
        onClick={openPicker}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <CalendarDays size={17} />

        <span>{formatDateLabel(value)}</span>

        <ChevronRight
          size={16}
          className={`habit-date-chevron ${open ? "rotated" : ""}`}
        />
      </button>

      {open && (
        <div
          className="habit-date-popup"
          role="dialog"
          aria-label="Choose a date"
        >
          <div className="habit-date-popup-header">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={17} />
            </button>

            <strong>
              {viewDate.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </strong>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              disabled={
                isFutureMonth || (year === maxYear && month + 1 === maxMonth)
              }
              aria-label="Next month"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="habit-date-weekdays">
            {weekdays.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="habit-date-grid">
            {Array.from({ length: mondayOffset }).map((_, index) => (
              <span className="habit-date-empty" key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const dateValue = makeDateValue(year, month, day);

              const isSelected = dateValue === value;
              const isToday = dateValue === maxDate;
              const isFuture = dateValue > maxDate;

              return (
                <button
                  type="button"
                  key={day}
                  disabled={isFuture}
                  className={`habit-date-day ${
                    isSelected ? "selected" : ""
                  } ${isToday ? "today" : ""}`}
                  onClick={() => chooseDate(day)}
                  aria-label={dateValue}
                  aria-pressed={isSelected}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="habit-date-popup-footer">
            <span>{formatDateLabel(value)}</span>

            <button type="button" onClick={chooseToday}>
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================
// CACHED DATA FETCHERS
// =========================

const initialHabitData = { habits: [], streaks: {} };

async function fetchHabitsWithStreaks() {
  const habits = await getHabits();

  const results = await Promise.all(
    habits.map(async (habit) => {
      try {
        const response = await API.get(`/habits/${habit.id}/streak`);
        return [habit.id, response.data.streak ?? 0];
      } catch {
        return [habit.id, 0];
      }
    }),
  );

  return { habits, streaks: Object.fromEntries(results) };
}

function fetchMonthlyHistory(monthValue) {
  const [year, month] = monthValue.split("-");

  return API.get("/habits/monthly-history", {
    params: {
      year: Number(year),
      month: Number(month),
    },
  }).then((response) => response.data);
}

// =========================
// HABIT PAGE
// =========================

function HabitPage() {
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const [newHabit, setNewHabit] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const [saving, setSaving] = useState(false);

  // CUSTOM ALERT STATE

  const [alert, setAlert] = useState(null);

  function showAlert(type, message, title = "") {
    setAlert({ type, message, title });
  }

  function closeAlert() {
    setAlert(null);
  }

  const {
    data: habitData,
    loading,
    refresh: refreshHabits,
  } = useCachedFetch("habits", fetchHabitsWithStreaks, initialHabitData);

  const habits = habitData.habits;
  const streaks = habitData.streaks;

  const { data: logs, refresh: refreshLogs } = useCachedFetch(
    `habit-logs-${selectedDate}`,
    () => getHabitLogs(selectedDate),
  );

  const {
    data: monthlyHistory,
    loading: monthlyLoading,
    error: monthlyLoadError,
    refresh: refreshMonthly,
  } = useCachedFetch(`habit-monthly-${selectedMonth}`, () =>
    fetchMonthlyHistory(selectedMonth),
  );

  const monthlyError = monthlyLoadError
    ? "Unable to load monthly history."
    : "";

  function refreshAll() {
    return Promise.all([refreshHabits(), refreshLogs(), refreshMonthly()]);
  }

  // =========================
  // AUTOMATIC DATE AND MONTH UPDATE
  // =========================

  useEffect(() => {
    let lastCheckedDate = getToday();
    let lastCurrentMonth = getCurrentMonth();

    function checkDateChange() {
      const currentDate = getToday();
      const currentMonth = getCurrentMonth();

      if (currentDate !== lastCheckedDate) {
        setSelectedDate((previousDate) =>
          previousDate === lastCheckedDate ? currentDate : previousDate,
        );

        lastCheckedDate = currentDate;
      }

      if (currentMonth !== lastCurrentMonth) {
        setSelectedMonth((previousMonth) =>
          previousMonth === lastCurrentMonth ? currentMonth : previousMonth,
        );

        lastCurrentMonth = currentMonth;
      }
    }

    const interval = setInterval(checkDateChange, 60000);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        checkDateChange();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // =========================
  // ADD HABIT
  // =========================

  async function addHabit() {
    if (!newHabit.trim()) {
      showAlert("error", "Please enter a habit name.");
      return;
    }

    if (saving) return;

    setSaving(true);

    try {
      await createHabit({ title: newHabit.trim() });

      setNewHabit("");
      await refreshAll();

      showAlert("success", "Your new habit has been added successfully!");
    } catch (err) {
      showAlert("error", err.response?.data?.detail || "Unable to add habit.");
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // EDIT HABIT
  // =========================

  async function saveEdit(id) {
    if (!editTitle.trim()) {
      showAlert("error", "Habit name cannot be empty.");
      return;
    }

    if (saving) return;

    setSaving(true);

    try {
      await updateHabit(id, { title: editTitle.trim() });

      setEditingId(null);
      setEditTitle("");

      await Promise.all([refreshHabits(), refreshMonthly()]);

      showAlert("success", "Habit updated successfully!");
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to update habit.",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // DELETE HABIT
  // =========================

  function handleDelete(id) {
    if (saving) return;

    setAlert({
      type: "confirm",
      title: "Delete Habit?",
      message: "Are you sure you want to delete this habit and its history?",
      onConfirm: () => confirmDeleteHabit(id),
    });
  }

  async function confirmDeleteHabit(id) {
    closeAlert();

    setSaving(true);

    try {
      await deleteHabit(id);

      if (editingId === id) {
        setEditingId(null);
        setEditTitle("");
      }

      await refreshAll();

      showAlert("success", "Habit deleted successfully!");
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to delete habit.",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // TOGGLE HABIT
  // =========================

  async function toggleHabit(id) {
    if (saving) return;

    const existingLog = logs.find((log) => log.habit_id === id);
    const newStatus = !existingLog?.is_completed;

    setSaving(true);

    try {
      await updateHabitLog(id, {
        log_date: selectedDate,
        is_completed: newStatus,
      });

      await refreshAll();

      showAlert(
        "success",
        newStatus
          ? "Habit marked as completed!"
          : "Habit marked as incomplete!",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to update habit status.",
      );
    } finally {
      setSaving(false);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle("");
  }

  // =========================
  // DAILY PROGRESS
  // =========================

  const completedCount = logs.filter(
    (log) =>
      log.is_completed && habits.some((habit) => habit.id === log.habit_id),
  ).length;

  const progress =
    habits.length === 0
      ? 0
      : Math.round((completedCount / habits.length) * 100);

  // =========================
  // MONTHLY TOTALS
  // =========================

  const monthlyCompleted = monthlyHistory.reduce(
    (total, item) => total + (item.completed_days || 0),
    0,
  );

  const monthlyMissed = monthlyHistory.reduce(
    (total, item) => total + (item.missed_days || 0),
    0,
  );

  const calendarDays = getDaysInMonth(selectedMonth);

  // =========================
  // UI
  // =========================

  return (
    <main className="main-content habit-page">
      {/* CUSTOM ALERT */}

      {alert && (
        <CustomAlert
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={closeAlert}
          onCancel={closeAlert}
          onConfirm={alert.onConfirm}
        />
      )}

      <div className="habit-title">
        <span className="card-subtitle">LITTLE HABITS, BIG CHANGES</span>
        <h1>My Habit Tracker</h1>
        <p>Build small habits and become a better version of yourself.</p>
      </div>

      {/* DAILY HABITS */}

      <section className="habit-card">
        <div className="habit-heading">
          <Target size={22} />

          <div>
            <h3>Daily Habits</h3>
            <p>
              {completedCount} of {habits.length} habits completed
            </p>
          </div>
        </div>

        {/* CUSTOM DATE SELECTOR */}

        <div className="habit-date-selector">
          <label>Select Date</label>

          <HabitDatePicker
            value={selectedDate}
            onChange={setSelectedDate}
            maxDate={getToday()}
          />
        </div>

        {/* DAILY PROGRESS */}

        <div className="habit-progress">
          <div className="habit-progress-info">
            <span>Daily Progress</span>
            <strong>{progress}%</strong>
          </div>

          <div className="habit-progress-track">
            <div
              className="habit-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* ADD HABIT */}

        <div className="habit-input-area">
          <input
            type="text"
            placeholder="Add a new habit..."
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            maxLength={200}
            onKeyDown={(e) => {
              if (e.key === "Enter") addHabit();
            }}
          />

          <button onClick={addHabit} disabled={saving}>
            <Plus size={17} />
            Add Habit
          </button>
        </div>

        {/* HABIT LIST */}

        {loading && habits.length === 0 ? (
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        ) : (
          <div className="habit-list">
            {habits.length === 0 ? (
              <p className="habit-empty">
                No habits added yet. Start with one small habit!
              </p>
            ) : (
              habits.map((habit) => {
                const log = logs.find((item) => item.habit_id === habit.id);

                const completed = log?.is_completed || false;
                const streak = streaks[habit.id] ?? 0;

                return (
                  <div className="habit-item" key={habit.id}>
                    {editingId === habit.id ? (
                      <>
                        <input
                          className="habit-edit-input"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          maxLength={200}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit(habit.id);
                            if (e.key === "Escape") cancelEdit();
                          }}
                        />

                        <button
                          className="habit-edit-button"
                          onClick={() => saveEdit(habit.id)}
                          disabled={saving}
                          aria-label="Save habit"
                        >
                          <Check size={17} />
                        </button>

                        <button
                          className="habit-delete"
                          onClick={cancelEdit}
                          aria-label="Cancel editing"
                        >
                          <X size={17} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className={`habit-check ${
                            completed ? "checked" : ""
                          }`}
                          onClick={() => toggleHabit(habit.id)}
                          disabled={saving}
                          aria-label="Toggle habit completion"
                        >
                          {completed && <Check size={14} />}
                        </button>

                        <span className={completed ? "habit-done" : ""}>
                          {habit.title}
                        </span>

                        <div className="habit-streak">
                          <Flame size={16} />
                          <span>
                            {streak} {streak === 1 ? "day" : "days"}
                          </span>
                        </div>

                        <button
                          className="habit-edit-button"
                          onClick={() => {
                            setEditingId(habit.id);
                            setEditTitle(habit.title);
                          }}
                          aria-label="Edit habit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="habit-delete"
                          onClick={() => handleDelete(habit.id)}
                          disabled={saving}
                          aria-label="Delete habit"
                        >
                          <Trash2 size={17} />
                        </button>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </section>

      {/* MONTHLY HISTORY */}

      <section className="habit-history-card">
        <div className="habit-history-heading">
          <div className="habit-history-title">
            <TrendingUp size={22} />

            <div>
              <h3>Monthly Habit History</h3>
              <p>Track your progress month by month.</p>
            </div>
          </div>

          <div className="habit-month-controls">
            <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />

            <button
              type="button"
              className="habit-this-month-btn"
              onClick={() => setSelectedMonth(getCurrentMonth())}
            >
              This Month
            </button>
          </div>
        </div>

        <h4 className="habit-selected-month">{formatMonth(selectedMonth)}</h4>

        {/* CALENDAR DAYS */}

        <div className="habit-calendar-days">
          <CalendarDays size={19} />

          <div>
            <strong>{calendarDays}</strong>
            <span>Total Calendar Days</span>
          </div>
        </div>

        {/* MONTHLY HISTORY CONTENT */}

        {monthlyLoading ? (
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        ) : monthlyError ? (
          <p className="habit-error">{monthlyError}</p>
        ) : monthlyHistory.length === 0 ? (
          <p className="habit-empty">No habits found for this month.</p>
        ) : (
          <>
            <div className="habit-month-summary">
              <div className="habit-summary-box">
                <CircleCheck size={19} />

                <div>
                  <strong>{monthlyCompleted}</strong>
                  <span>Completed Days</span>
                </div>
              </div>

              <div className="habit-summary-box missed">
                <CircleX size={19} />

                <div>
                  <strong>{monthlyMissed}</strong>
                  <span>Missed Days</span>
                </div>
              </div>
            </div>

            <div className="habit-history-list">
              {monthlyHistory.map((item) => {
                const percentage =
                  item.tracked_days === 0
                    ? 0
                    : Math.round(
                        (item.completed_days / item.tracked_days) * 100,
                      );

                return (
                  <div className="habit-history-item" key={item.habit_id}>
                    <div className="habit-history-item-top">
                      <h4>{item.habit_title}</h4>

                      <span className="habit-history-percentage">
                        {percentage}%
                      </span>
                    </div>

                    <div className="habit-history-stats">
                      <div className="habit-history-stat completed">
                        <CircleCheck size={15} />
                        <span>{item.completed_days} completed</span>
                      </div>

                      <div className="habit-history-stat missed">
                        <CircleX size={15} />
                        <span>{item.missed_days} missed</span>
                      </div>
                    </div>

                    <div className="habit-history-track">
                      <div
                        className="habit-history-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <p className="habit-history-total">
                      {item.tracked_days} tracked days out of{" "}
                      {item.calendar_days} calendar days
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default HabitPage;
