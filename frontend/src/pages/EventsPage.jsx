import { useEffect, useRef, useState } from "react";

import {
  CalendarDays,
  Plus,
  Trash2,
  Pencil,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch, setCachedData } from "../hooks/useCachedFetch";
import { saveNotificationCache } from "../utils/notificationSync";
import MonthPicker from "../components/MonthPicker";
import CustomAlert from "../components/CustomAlert";

import "../page-styling/EventsPage.css";

// Today's date as YYYY-MM-DD
function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Current month as YYYY-MM
function getCurrentMonth() {
  return getTodayDate().slice(0, 7);
}

// Show the date in the format chosen in Settings
function formatDate(dateString, dateFormat) {
  if (!dateString) return "";

  const [year, month, day] = dateString.slice(0, 10).split("-");

  switch (dateFormat) {
    case "MM/DD/YYYY":
      return `${month}/${day}/${year}`;

    case "YYYY-MM-DD":
      return `${year}-${month}-${day}`;

    case "DD - MM - YYYY":
      return `${day} - ${month} - ${year}`;

    case "DD/MM/YYYY":
    default:
      return `${day}/${month}/${year}`;
  }
}

function formatMonth(monthString) {
  if (!monthString) return "";

  const [year, month] = monthString.split("-");

  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric" },
  );
}

function changeMonth(monthString, amount) {
  const [year, month] = monthString.split("-").map(Number);

  const date = new Date(year, month - 1 + amount, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

// =========================
// EVENT DATE PICKER
// =========================

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function toDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function EventDatePicker({ value, onChange, dateFormat }) {
  const [open, setOpen] = useState(false);

  const [viewDate, setViewDate] = useState(() => {
    const [year, month] = value.split("-").map(Number);
    return new Date(year, month - 1, 1);
  });

  const wrapperRef = useRef(null);

  const [selectedYear, selectedMonth, selectedDay] = value
    .split("-")
    .map(Number);

  const todayValue = getTodayDate();

  const [todayYear, todayMonth, todayDay] = todayValue.split("-").map(Number);

  // Close on an outside click or the Escape key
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

  function togglePicker() {
    if (!open) {
      setViewDate(new Date(selectedYear, selectedMonth - 1, 1));
    }

    setOpen((previous) => !previous);
  }

  function changeViewMonth(amount) {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + amount, 1),
    );
  }

  function chooseDate(day) {
    onChange(
      toDateValue(new Date(viewDate.getFullYear(), viewDate.getMonth(), day)),
    );
    setOpen(false);
  }

  function chooseToday() {
    onChange(todayValue);
    setViewDate(new Date(todayYear, todayMonth - 1, 1));
    setOpen(false);
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();

  // Week starts on Monday
  const mondayOffset = (firstDay + 6) % 7;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const previousMonthDays = new Date(year, month, 0).getDate();

  const calendarCells = [];

  // Days of the previous month
  for (let index = 0; index < mondayOffset; index += 1) {
    calendarCells.push({
      day: previousMonthDays - mondayOffset + index + 1,
      outside: true,
      key: `prev-${index}`,
    });
  }

  // Days of this month
  for (let day = 1; day <= daysInMonth; day += 1) {
    calendarCells.push({ day, outside: false, key: `day-${day}` });
  }

  // Days of the next month, to fill 6 rows
  const remainingCells = 42 - calendarCells.length;

  for (let day = 1; day <= remainingCells; day += 1) {
    calendarCells.push({ day, outside: true, key: `next-${day}` });
  }

  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="event-date-picker" ref={wrapperRef}>
      <button
        type="button"
        id="event-date"
        className="event-date-picker-trigger"
        onClick={togglePicker}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{formatDate(value, dateFormat)}</span>
        <CalendarDays size={18} />
      </button>

      {open && (
        <div
          className="event-date-picker-popup"
          role="dialog"
          aria-label="Choose event date"
        >
          <div className="event-date-picker-header">
            <button
              type="button"
              onClick={() => changeViewMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={17} />
            </button>

            <strong>{monthLabel}</strong>

            <button
              type="button"
              onClick={() => changeViewMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="event-date-picker-weekdays">
            {WEEK_DAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="event-date-picker-grid">
            {calendarCells.map((cell) => {
              const isSelected =
                !cell.outside &&
                year === selectedYear &&
                month + 1 === selectedMonth &&
                cell.day === selectedDay;

              const isToday =
                !cell.outside &&
                year === todayYear &&
                month + 1 === todayMonth &&
                cell.day === todayDay;

              return (
                <button
                  type="button"
                  key={cell.key}
                  disabled={cell.outside}
                  className={`event-date-picker-day ${
                    cell.outside ? "outside" : ""
                  } ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
                  onClick={() => chooseDate(cell.day)}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="event-date-picker-footer">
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

const defaultSettings = {
  date_format: "DD/MM/YYYY",
  week_start: "Monday",
  calendar_view: "Monthly",
};

// Same key and shape as the Calendar
const fetchSettings = () =>
  API.get("/settings/").then((response) => ({
    ...defaultSettings,
    ...response.data,
  }));

// Same key ("events") as the Calendar
const fetchEvents = () =>
  API.get("/events/").then((response) => {
    const loadedEvents = Array.isArray(response.data) ? response.data : [];

    saveNotificationCache({ events: loadedEvents });

    return loadedEvents;
  });

// Keep the dashboard's upcoming events up to date
function syncUpcomingCache(allEvents) {
  const today = getTodayDate();

  setCachedData(
    "events-upcoming",
    allEvents
      .filter((event) => event.event_date?.slice(0, 10) >= today)
      .sort((a, b) => a.event_date.localeCompare(b.event_date)),
  );
}

// =========================
// EVENTS PAGE
// =========================

function EventsPage() {
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState(getTodayDate());
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const [currentDate, setCurrentDate] = useState(getTodayDate());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const { data: settings } = useCachedFetch(
    "settings",
    fetchSettings,
    defaultSettings,
  );

  const dateFormat = settings.date_format || "DD/MM/YYYY";

  const {
    data: events,
    setData: setEvents,
    loading,
    error: loadError,
  } = useCachedFetch("events", fetchEvents);

  function showAlert(type, message, title = "") {
    setAlert({ type, title: title || undefined, message });
  }

  function closeAlert() {
    setAlert(null);
  }

  useEffect(() => {
    if (loadError) {
      showAlert(
        "error",
        "Unable to load your events. Please try again.",
        "Events Loading Failed",
      );
    }
  }, [loadError]);

  // Move to the new day or month automatically
  useEffect(() => {
    let lastDate = getTodayDate();
    let lastMonth = lastDate.slice(0, 7);

    const interval = setInterval(() => {
      const today = getTodayDate();
      const currentMonth = today.slice(0, 7);

      if (today !== lastDate) {
        setCurrentDate(today);
        lastDate = today;
      }

      if (currentMonth !== lastMonth) {
        const oldMonth = lastMonth;

        setSelectedMonth((previousMonth) =>
          previousMonth === oldMonth ? currentMonth : previousMonth,
        );

        lastMonth = currentMonth;
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  function resetForm() {
    setTitle("");
    setEventDate(getTodayDate());
    setDescription("");
    setEditingId(null);
  }

  // Save the new list everywhere it is used
  function updateEvents(updatedEvents) {
    setEvents(updatedEvents);
    saveNotificationCache({ events: updatedEvents });
    syncUpcomingCache(updatedEvents);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) {
      showAlert("error", "Please enter an event title.");
      return;
    }

    if (!eventDate) {
      showAlert("error", "Please select an event date.");
      return;
    }

    try {
      setSaving(true);
      closeAlert();

      const eventData = {
        title: title.trim(),
        event_date: eventDate,
        description: description.trim() || null,
      };

      const wasEditing = editingId !== null;

      if (wasEditing) {
        const response = await API.put(`/events/${editingId}`, eventData);

        updateEvents(
          events.map((event) =>
            event.id === editingId ? response.data : event,
          ),
        );
      } else {
        const response = await API.post("/events/", eventData);

        updateEvents([...events, response.data]);
      }

      // Show the month of the saved event
      setSelectedMonth(eventDate.slice(0, 7));

      resetForm();

      showAlert(
        "success",
        wasEditing
          ? "Your event has been updated successfully!"
          : "Your new event has been added successfully!",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to save event. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(event) {
    setTitle(event.title);
    setEventDate(event.event_date.slice(0, 10));
    setDescription(event.description || "");
    setEditingId(event.id);

    closeAlert();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id) {
    setAlert({
      type: "confirm",
      title: "Delete Event?",
      message: "Are you sure you want to delete this event?",
      onConfirm: () => confirmDeleteEvent(id),
    });
  }

  async function confirmDeleteEvent(id) {
    closeAlert();

    try {
      await API.delete(`/events/${id}`);

      updateEvents(events.filter((event) => event.id !== id));

      if (editingId === id) {
        resetForm();
      }

      showAlert("success", "Event deleted successfully!");
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to delete event.",
      );
    }
  }

  const monthlyEvents = events
    .filter((event) => event.event_date?.slice(0, 7) === selectedMonth)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));

  const totalEvents = monthlyEvents.length;

  const upcomingEvents = monthlyEvents.filter(
    (event) => event.event_date.slice(0, 10) >= currentDate,
  );

  const pastEvents = monthlyEvents.filter(
    (event) => event.event_date.slice(0, 10) < currentDate,
  );

  function renderEvent(event) {
    const isPast = event.event_date.slice(0, 10) < currentDate;

    return (
      <div className="event-page-item" key={event.id}>
        <div className="event-page-icon">
          <CalendarDays size={20} />
        </div>

        <div className="event-page-details">
          <h4>{event.title}</h4>
          <p>{formatDate(event.event_date, dateFormat)}</p>
          {event.description && <small>{event.description}</small>}
          <small>{isPast ? "Past Event" : "Upcoming Event"}</small>
        </div>

        <div className="event-page-actions">
          <button
            type="button"
            className="event-edit"
            onClick={() => handleEdit(event)}
            aria-label="Edit event"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            className="event-delete"
            onClick={() => handleDelete(event.id)}
            aria-label="Delete event"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    );
  }

  function renderGroup(heading, list) {
    if (list.length === 0) return null;

    return (
      <div className="events-month-group">
        <div className="events-list-heading">
          <h3>{heading}</h3>
          <span>
            {list.length} {list.length === 1 ? "Event" : "Events"}
          </span>
        </div>

        <div className="events-page-list">{list.map(renderEvent)}</div>
      </div>
    );
  }

  return (
    <main className="main-content events-page">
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

      <div className="events-title">
        <span className="card-subtitle">REMEMBER WHAT MATTERS</span>
        <h1>My Events</h1>
        <p>Keep track of your special days and important plans.</p>
      </div>

      {/* ADD OR EDIT FORM */}

      <section className="events-form-card">
        <div className="events-section-heading">
          <CalendarDays size={21} />

          <div>
            <h3>{editingId !== null ? "Edit Event" : "Add a New Event"}</h3>
            <p>Save your important dates in one place.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="events-form">
          <div className="event-form-group">
            <label htmlFor="event-title">Event Title</label>

            <input
              id="event-title"
              type="text"
              placeholder="e.g. Birthday Celebration"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              required
            />
          </div>

          <div className="event-form-group">
            <label htmlFor="event-date">Event Date</label>

            <EventDatePicker
              value={eventDate}
              onChange={setEventDate}
              dateFormat={dateFormat}
            />
          </div>

          <div className="event-form-group">
            <label htmlFor="event-description">Description (Optional)</label>

            <textarea
              id="event-description"
              placeholder="Write something about this event..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="events-form-actions">
            <button
              type="submit"
              className="event-save-button"
              disabled={saving}
            >
              {saving ? (
                "Saving..."
              ) : editingId !== null ? (
                <>
                  <Save size={16} />
                  Update Event
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Add Event
                </>
              )}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="event-cancel-button"
                onClick={resetForm}
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* MONTHLY HISTORY */}

      <section className="events-list-section">
        <div className="events-list-heading">
          <div>
            <h3>Monthly Event History</h3>
            <p>{formatMonth(selectedMonth)}</p>
          </div>

          <span>
            {totalEvents} {totalEvents === 1 ? "Event" : "Events"}
          </span>
        </div>

        <div className="events-month-navigation">
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => changeMonth(m, -1))}
            aria-label="Previous month"
          >
            <ChevronLeft size={19} />
          </button>

          <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />

          <button
            type="button"
            onClick={() => setSelectedMonth((m) => changeMonth(m, 1))}
            aria-label="Next month"
          >
            <ChevronRight size={19} />
          </button>

          <button
            type="button"
            className="events-today-button"
            onClick={() => setSelectedMonth(getCurrentMonth())}
          >
            This Month
          </button>
        </div>

        {loading ? (
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        ) : loadError && events.length === 0 ? (
          <p className="events-error">
            Unable to load events. Please refresh the page.
          </p>
        ) : totalEvents === 0 ? (
          <div className="events-empty">
            <CalendarDays size={28} />
            <h4>No events in {formatMonth(selectedMonth)}.</h4>
            <p>Events saved for this month will appear here.</p>
          </div>
        ) : (
          <>
            {renderGroup("Past Events", pastEvents)}
            {renderGroup("Upcoming Events", upcomingEvents)}
          </>
        )}
      </section>
    </main>
  );
}

export default EventsPage;
