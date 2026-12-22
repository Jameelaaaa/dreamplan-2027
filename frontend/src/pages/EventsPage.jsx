// import { useEffect, useRef, useState } from "react";

// import {
//   CalendarDays,
//   Plus,
//   Trash2,
//   Pencil,
//   X,
//   Save,
//   ChevronLeft,
//   ChevronRight,
// } from "lucide-react";

// import API from "../api/axios";
// import { useCachedFetch, setCachedData } from "../hooks/useCachedFetch";
// import { saveNotificationCache } from "../utils/notificationSync";
// import MonthPicker from "../components/MonthPicker";

// import "./EventsPage.css";

// // GET TODAY'S DATE IN YYYY-MM-DD FORMAT
// function getTodayDate() {
//   const today = new Date();

//   const year = today.getFullYear();
//   const month = String(today.getMonth() + 1).padStart(2, "0");
//   const day = String(today.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// }

// // GET CURRENT MONTH IN YYYY-MM FORMAT
// function getCurrentMonth() {
//   return getTodayDate().slice(0, 7);
// }

// // FORMAT DATE ACCORDING TO USER SETTINGS
// function formatDate(dateString, dateFormat) {
//   if (!dateString) return "";

//   const [year, month, day] = dateString.slice(0, 10).split("-");

//   switch (dateFormat) {
//     case "MM/DD/YYYY":
//       return `${month}/${day}/${year}`;

//     case "YYYY-MM-DD":
//       return `${year}-${month}-${day}`;

//     case "DD/MM/YYYY":
//     default:
//       return `${day}/${month}/${year}`;
//   }
// }

// // FORMAT MONTH NAME
// function formatMonth(monthString) {
//   if (!monthString) return "";

//   const [year, month] = monthString.split("-");

//   const date = new Date(Number(year), Number(month) - 1, 1);

//   return date.toLocaleDateString("en-IN", {
//     month: "long",
//     year: "numeric",
//   });
// }

// // CHANGE MONTH
// function changeMonth(monthString, amount) {
//   const [year, month] = monthString.split("-").map(Number);

//   const date = new Date(year, month - 1 + amount, 1);

//   const newYear = date.getFullYear();
//   const newMonth = String(date.getMonth() + 1).padStart(2, "0");

//   return `${newYear}-${newMonth}`;
// }

// // =========================
// // CUSTOM EVENT DATE PICKER
// // Styled to match the Monthly Event History MonthPicker
// // =========================

// const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// function toDateValue(date) {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const day = String(date.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// }

// function EventDatePicker({ value, onChange, dateFormat }) {
//   const [open, setOpen] = useState(false);

//   const [viewDate, setViewDate] = useState(() => {
//     const [year, month] = value.split("-").map(Number);
//     return new Date(year, month - 1, 1);
//   });

//   const wrapperRef = useRef(null);

//   const [selectedYear, selectedMonth, selectedDay] = value
//     .split("-")
//     .map(Number);

//   const todayValue = getTodayDate();

//   const [todayYear, todayMonth, todayDay] = todayValue.split("-").map(Number);

//   // CLOSE WHEN CLICKING OUTSIDE OR PRESSING ESCAPE

//   useEffect(() => {
//     if (!open) return;

//     function handleOutsideClick(event) {
//       if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
//         setOpen(false);
//       }
//     }

//     function handleEscape(event) {
//       if (event.key === "Escape") {
//         setOpen(false);
//       }
//     }

//     document.addEventListener("mousedown", handleOutsideClick);
//     document.addEventListener("keydown", handleEscape);

//     return () => {
//       document.removeEventListener("mousedown", handleOutsideClick);
//       document.removeEventListener("keydown", handleEscape);
//     };
//   }, [open]);

//   // OPEN CALENDAR

//   function togglePicker() {
//     if (!open) {
//       setViewDate(new Date(selectedYear, selectedMonth - 1, 1));
//     }

//     setOpen((previous) => !previous);
//   }

//   // CHANGE MONTH

//   function changeViewMonth(amount) {
//     setViewDate(
//       (previous) =>
//         new Date(previous.getFullYear(), previous.getMonth() + amount, 1),
//     );
//   }

//   // SELECT DATE

//   function chooseDate(day) {
//     const chosenDate = new Date(
//       viewDate.getFullYear(),
//       viewDate.getMonth(),
//       day,
//     );

//     onChange(toDateValue(chosenDate));
//     setOpen(false);
//   }

//   // SELECT TODAY

//   function chooseToday() {
//     onChange(todayValue);

//     setViewDate(new Date(todayYear, todayMonth - 1, 1));

//     setOpen(false);
//   }

//   // CALENDAR INFORMATION

//   const year = viewDate.getFullYear();
//   const month = viewDate.getMonth();

//   const firstDay = new Date(year, month, 1).getDay();

//   // MONDAY AS THE FIRST DAY OF THE WEEK
//   const mondayOffset = (firstDay + 6) % 7;

//   const daysInMonth = new Date(year, month + 1, 0).getDate();

//   const previousMonthDays = new Date(year, month, 0).getDate();

//   const calendarCells = [];

//   // PREVIOUS MONTH EMPTY DAYS

//   for (let index = 0; index < mondayOffset; index += 1) {
//     calendarCells.push({
//       day: previousMonthDays - mondayOffset + index + 1,
//       outside: true,
//       key: `prev-${index}`,
//     });
//   }

//   // CURRENT MONTH DAYS

//   for (let day = 1; day <= daysInMonth; day += 1) {
//     calendarCells.push({
//       day,
//       outside: false,
//       key: `day-${day}`,
//     });
//   }

//   // NEXT MONTH EMPTY DAYS

//   const remainingCells = 42 - calendarCells.length;

//   for (let day = 1; day <= remainingCells; day += 1) {
//     calendarCells.push({
//       day,
//       outside: true,
//       key: `next-${day}`,
//     });
//   }

//   const monthLabel = viewDate.toLocaleDateString("en-US", {
//     month: "long",
//     year: "numeric",
//   });

//   return (
//     <div className="event-date-picker" ref={wrapperRef}>
//       {/* DATE INPUT BUTTON */}

//       <button
//         type="button"
//         className="event-date-picker-trigger"
//         onClick={togglePicker}
//         aria-haspopup="dialog"
//         aria-expanded={open}
//       >
//         <span>{formatDate(value, dateFormat)}</span>

//         <CalendarDays size={18} />
//       </button>

//       {/* CALENDAR POPUP */}

//       {open && (
//         <div
//           className="event-date-picker-popup"
//           role="dialog"
//           aria-label="Choose event date"
//         >
//           {/* MONTH NAVIGATION */}

//           <div className="event-date-picker-header">
//             <button
//               type="button"
//               onClick={() => changeViewMonth(-1)}
//               aria-label="Previous month"
//             >
//               <ChevronLeft size={17} />
//             </button>

//             <strong>{monthLabel}</strong>

//             <button
//               type="button"
//               onClick={() => changeViewMonth(1)}
//               aria-label="Next month"
//             >
//               <ChevronRight size={17} />
//             </button>
//           </div>

//           {/* WEEK DAYS */}

//           <div className="event-date-picker-weekdays">
//             {WEEK_DAYS.map((day) => (
//               <span key={day}>{day}</span>
//             ))}
//           </div>

//           {/* DATE GRID */}

//           <div className="event-date-picker-grid">
//             {calendarCells.map((cell) => {
//               const isSelected =
//                 !cell.outside &&
//                 year === selectedYear &&
//                 month + 1 === selectedMonth &&
//                 cell.day === selectedDay;

//               const isToday =
//                 !cell.outside &&
//                 year === todayYear &&
//                 month + 1 === todayMonth &&
//                 cell.day === todayDay;

//               return (
//                 <button
//                   type="button"
//                   key={cell.key}
//                   disabled={cell.outside}
//                   className={`event-date-picker-day ${
//                     cell.outside ? "outside" : ""
//                   } ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
//                   onClick={() => chooseDate(cell.day)}
//                 >
//                   {cell.day}
//                 </button>
//               );
//             })}
//           </div>

//           {/* FOOTER */}

//           <div className="event-date-picker-footer">
//             <button type="button" onClick={chooseToday}>
//               Today
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // =========================
// // CACHED DATA FETCHERS
// // =========================

// const defaultSettings = {
//   date_format: "DD/MM/YYYY",
//   week_start: "Monday",
//   calendar_view: "Monthly",
// };

// // SAME KEY AND SHAPE AS THE CALENDAR
// const fetchSettings = () =>
//   API.get("/settings/")
//     .then((response) => ({
//       ...defaultSettings,
//       ...response.data,
//     }))
//     .catch(() => defaultSettings);

// // SAME KEY ("events") AS THE CALENDAR
// const fetchEvents = () =>
//   API.get("/events/").then((response) => {
//     const loadedEvents = Array.isArray(response.data) ? response.data : [];

//     saveNotificationCache({
//       events: loadedEvents,
//     });

//     return loadedEvents;
//   });

// // UPDATE DASHBOARD UPCOMING EVENTS CACHE

// function syncUpcomingCache(allEvents) {
//   const today = getTodayDate();

//   setCachedData(
//     "events-upcoming",
//     allEvents
//       .filter((event) => event.event_date?.slice(0, 10) >= today)
//       .sort((a, b) => a.event_date.localeCompare(b.event_date)),
//   );
// }

// function EventsPage() {
//   const [title, setTitle] = useState("");
//   const [eventDate, setEventDate] = useState(getTodayDate());
//   const [description, setDescription] = useState("");

//   const [editingId, setEditingId] = useState(null);

//   const [saving, setSaving] = useState(false);

//   const [error, setError] = useState("");

//   // CURRENT DATE AND SELECTED MONTH

//   const [currentDate, setCurrentDate] = useState(getTodayDate());
//   const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

//   const selectedMonthRef = useRef(selectedMonth);

//   // KEEP SELECTED MONTH REF UPDATED

//   useEffect(() => {
//     selectedMonthRef.current = selectedMonth;
//   }, [selectedMonth]);

//   // CACHED SETTINGS

//   const { data: settings } = useCachedFetch(
//     "settings",
//     fetchSettings,
//     defaultSettings,
//   );

//   const dateFormat = settings.date_format || "DD/MM/YYYY";

//   // CACHED EVENTS

//   const {
//     data: events,
//     setData: setEvents,
//     loading,
//     error: loadError,
//   } = useCachedFetch("events", fetchEvents);

//   // =========================
//   // AUTOMATICALLY UPDATE DATE
//   // =========================

//   useEffect(() => {
//     let lastDate = getTodayDate();
//     let lastMonth = lastDate.slice(0, 7);

//     const interval = setInterval(() => {
//       const today = getTodayDate();
//       const currentMonth = today.slice(0, 7);

//       if (today !== lastDate) {
//         setCurrentDate(today);
//         lastDate = today;
//       }

//       if (currentMonth !== lastMonth) {
//         setSelectedMonth((previousMonth) => {
//           if (previousMonth === lastMonth) {
//             return currentMonth;
//           }

//           return previousMonth;
//         });

//         lastMonth = currentMonth;
//       }
//     }, 60000);

//     return () => clearInterval(interval);
//   }, []);

//   // =========================
//   // RESET FORM
//   // =========================

//   function resetForm() {
//     setTitle("");
//     setEventDate(getTodayDate());
//     setDescription("");
//     setEditingId(null);
//     setError("");
//   }

//   // =========================
//   // ADD OR UPDATE EVENT
//   // =========================

//   async function handleSubmit(e) {
//     e.preventDefault();

//     if (!title.trim()) {
//       setError("Please enter an event title.");
//       return;
//     }

//     if (!eventDate) {
//       setError("Please select an event date.");
//       return;
//     }

//     try {
//       setSaving(true);
//       setError("");

//       const eventData = {
//         title: title.trim(),
//         event_date: eventDate,
//         description: description.trim() || null,
//       };

//       let updatedEvents;

//       if (editingId !== null) {
//         const response = await API.put(`/events/${editingId}`, eventData);

//         updatedEvents = events.map((event) =>
//           event.id === editingId ? response.data : event,
//         );
//       } else {
//         const response = await API.post("/events/", eventData);

//         updatedEvents = [...events, response.data];
//       }

//       setEvents(updatedEvents);

//       // UPDATE NOTIFICATION CACHE

//       saveNotificationCache({
//         events: updatedEvents,
//       });

//       // UPDATE DASHBOARD UPCOMING EVENTS

//       syncUpcomingCache(updatedEvents);

//       // SHOW THE MONTH IN WHICH THE EVENT WAS SAVED

//       setSelectedMonth(eventDate.slice(0, 7));

//       resetForm();
//     } catch (err) {
//       setError(
//         err.response?.data?.detail || "Unable to save event. Please try again.",
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   // =========================
//   // EDIT EVENT
//   // =========================

//   function handleEdit(event) {
//     setTitle(event.title);
//     setEventDate(event.event_date.slice(0, 10));
//     setDescription(event.description || "");
//     setEditingId(event.id);
//     setError("");

//     window.scrollTo({
//       top: 0,
//       behavior: "smooth",
//     });
//   }

//   // =========================
//   // DELETE EVENT
//   // =========================

//   async function handleDelete(id) {
//     const confirmed = window.confirm(
//       "Are you sure you want to delete this event?",
//     );

//     if (!confirmed) return;

//     try {
//       setError("");

//       await API.delete(`/events/${id}`);

//       const updatedEvents = events.filter((event) => event.id !== id);

//       setEvents(updatedEvents);

//       // UPDATE NOTIFICATION CACHE

//       saveNotificationCache({
//         events: updatedEvents,
//       });

//       // UPDATE DASHBOARD UPCOMING EVENTS

//       syncUpcomingCache(updatedEvents);

//       if (editingId === id) {
//         resetForm();
//       }
//     } catch (err) {
//       setError(err.response?.data?.detail || "Unable to delete event.");
//     }
//   }

//   // =========================
//   // MONTH NAVIGATION
//   // =========================

//   function handlePreviousMonth() {
//     setSelectedMonth((previousMonth) => changeMonth(previousMonth, -1));
//   }

//   function handleNextMonth() {
//     setSelectedMonth((previousMonth) => changeMonth(previousMonth, 1));
//   }

//   function handleTodayMonth() {
//     setSelectedMonth(getCurrentMonth());
//   }

//   // =========================
//   // FILTER EVENTS
//   // =========================

//   const monthlyEvents = events
//     .filter((event) => event.event_date?.slice(0, 7) === selectedMonth)
//     .sort((a, b) => a.event_date.localeCompare(b.event_date));

//   const totalEvents = monthlyEvents.length;

//   const today = currentDate;

//   const upcomingEvents = monthlyEvents.filter(
//     (event) => event.event_date.slice(0, 10) >= today,
//   );

//   const pastEvents = monthlyEvents.filter(
//     (event) => event.event_date.slice(0, 10) < today,
//   );

//   // =========================
//   // EVENT CARD
//   // =========================

//   function renderEvent(event) {
//     const isPast = event.event_date.slice(0, 10) < today;

//     return (
//       <div className="event-page-item" key={event.id}>
//         <div className="event-page-icon">
//           <CalendarDays size={20} />
//         </div>

//         <div className="event-page-details">
//           <h4>{event.title}</h4>

//           <p>{formatDate(event.event_date, dateFormat)}</p>

//           {event.description && <small>{event.description}</small>}

//           <small>{isPast ? "Past Event" : "Upcoming Event"}</small>
//         </div>

//         <div className="event-page-actions">
//           <button
//             type="button"
//             className="event-edit"
//             onClick={() => handleEdit(event)}
//             aria-label="Edit event"
//           >
//             <Pencil size={16} />
//           </button>

//           <button
//             type="button"
//             className="event-delete"
//             onClick={() => handleDelete(event.id)}
//             aria-label="Delete event"
//           >
//             <Trash2 size={16} />
//           </button>
//         </div>
//       </div>
//     );
//   }

//   // =========================
//   // UI
//   // =========================

//   return (
//     <main className="main-content events-page">
//       {/* PAGE HEADING */}

//       <div className="events-title">
//         <span className="card-subtitle">REMEMBER WHAT MATTERS</span>

//         <h1>My Events</h1>

//         <p>Keep track of your special days and important plans.</p>
//       </div>

//       {/* ADD EVENT FORM */}

//       <section className="events-form-card">
//         <div className="events-section-heading">
//           <CalendarDays size={21} />

//           <div>
//             <h3>{editingId !== null ? "Edit Event" : "Add a New Event"}</h3>

//             <p>Save your important dates in one place.</p>
//           </div>
//         </div>

//         <form onSubmit={handleSubmit} className="events-form">
//           <div className="event-form-group">
//             <label htmlFor="event-title">Event Title</label>

//             <input
//               id="event-title"
//               type="text"
//               placeholder="e.g. Birthday Celebration"
//               value={title}
//               onChange={(e) => setTitle(e.target.value)}
//               maxLength={200}
//               required
//             />
//           </div>

//           <div className="event-form-group">
//             <label htmlFor="event-date">Event Date</label>

//             <EventDatePicker
//               value={eventDate}
//               onChange={setEventDate}
//               dateFormat={dateFormat}
//             />
//           </div>

//           <div className="event-form-group">
//             <label htmlFor="event-description">Description (Optional)</label>

//             <textarea
//               id="event-description"
//               placeholder="Write something about this event..."
//               value={description}
//               onChange={(e) => setDescription(e.target.value)}
//               rows={3}
//             />
//           </div>

//           {error && <p className="events-error">{error}</p>}

//           <div className="events-form-actions">
//             <button
//               type="submit"
//               className="event-save-button"
//               disabled={saving}
//             >
//               {saving ? (
//                 "Saving..."
//               ) : editingId !== null ? (
//                 <>
//                   <Save size={16} />
//                   Update Event
//                 </>
//               ) : (
//                 <>
//                   <Plus size={17} />
//                   Add Event
//                 </>
//               )}
//             </button>

//             {editingId !== null && (
//               <button
//                 type="button"
//                 className="event-cancel-button"
//                 onClick={resetForm}
//               >
//                 <X size={16} />
//                 Cancel
//               </button>
//             )}
//           </div>
//         </form>
//       </section>

//       {/* MONTHLY EVENT HISTORY */}

//       <section className="events-list-section">
//         <div className="events-list-heading">
//           <div>
//             <h3>Monthly Event History</h3>

//             <p>{formatMonth(selectedMonth)}</p>
//           </div>

//           <span>
//             {totalEvents} {totalEvents === 1 ? "Event" : "Events"}
//           </span>
//         </div>

//         {/* MONTH SELECTOR */}

//         <div className="events-month-navigation">
//           <button
//             type="button"
//             onClick={handlePreviousMonth}
//             aria-label="Previous month"
//           >
//             <ChevronLeft size={19} />
//           </button>

//           <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />

//           <button
//             type="button"
//             onClick={handleNextMonth}
//             aria-label="Next month"
//           >
//             <ChevronRight size={19} />
//           </button>

//           <button
//             type="button"
//             className="events-today-button"
//             onClick={handleTodayMonth}
//           >
//             This Month
//           </button>
//         </div>

//         {loading ? (
//           <div className="page-loader-wrapper">
//             <span className="page-loader"></span>
//           </div>
//         ) : loadError && events.length === 0 ? (
//           <p className="events-error">{loadError}</p>
//         ) : totalEvents === 0 ? (
//           <div className="events-empty">
//             <CalendarDays size={28} />

//             <h4>No events in {formatMonth(selectedMonth)}.</h4>

//             <p>Events saved for this month will appear here.</p>
//           </div>
//         ) : (
//           <>
//             {/* PAST EVENTS */}

//             {pastEvents.length > 0 && (
//               <div className="events-month-group">
//                 <div className="events-list-heading">
//                   <h3>Past Events</h3>

//                   <span>{pastEvents.length} Events</span>
//                 </div>

//                 <div className="events-page-list">
//                   {pastEvents.map(renderEvent)}
//                 </div>
//               </div>
//             )}

//             {/* UPCOMING EVENTS */}

//             {upcomingEvents.length > 0 && (
//               <div className="events-month-group">
//                 <div className="events-list-heading">
//                   <h3>Upcoming Events</h3>

//                   <span>{upcomingEvents.length} Events</span>
//                 </div>

//                 <div className="events-page-list">
//                   {upcomingEvents.map(renderEvent)}
//                 </div>
//               </div>
//             )}
//           </>
//         )}
//       </section>
//     </main>
//   );
// }

// export default EventsPage;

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

import "./EventsPage.css";

// GET TODAY'S DATE IN YYYY-MM-DD FORMAT
function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// GET CURRENT MONTH IN YYYY-MM FORMAT
function getCurrentMonth() {
  return getTodayDate().slice(0, 7);
}

// FORMAT DATE ACCORDING TO USER SETTINGS
function formatDate(dateString, dateFormat) {
  if (!dateString) return "";

  const [year, month, day] = dateString.slice(0, 10).split("-");

  switch (dateFormat) {
    case "MM/DD/YYYY":
      return `${month}/${day}/${year}`;

    case "YYYY-MM-DD":
      return `${year}-${month}-${day}`;

    case "DD/MM/YYYY":
    default:
      return `${day}/${month}/${year}`;
  }
}

// FORMAT MONTH NAME
function formatMonth(monthString) {
  if (!monthString) return "";

  const [year, month] = monthString.split("-");

  const date = new Date(Number(year), Number(month) - 1, 1);

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

// CHANGE MONTH
function changeMonth(monthString, amount) {
  const [year, month] = monthString.split("-").map(Number);

  const date = new Date(year, month - 1 + amount, 1);

  const newYear = date.getFullYear();
  const newMonth = String(date.getMonth() + 1).padStart(2, "0");

  return `${newYear}-${newMonth}`;
}

// =========================
// CUSTOM EVENT DATE PICKER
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

  // CLOSE WHEN CLICKING OUTSIDE OR PRESSING ESCAPE

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  // OPEN CALENDAR

  function togglePicker() {
    if (!open) {
      setViewDate(new Date(selectedYear, selectedMonth - 1, 1));
    }

    setOpen((previous) => !previous);
  }

  // CHANGE MONTH

  function changeViewMonth(amount) {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + amount, 1),
    );
  }

  // SELECT DATE

  function chooseDate(day) {
    const chosenDate = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      day,
    );

    onChange(toDateValue(chosenDate));
    setOpen(false);
  }

  // SELECT TODAY

  function chooseToday() {
    onChange(todayValue);

    setViewDate(new Date(todayYear, todayMonth - 1, 1));

    setOpen(false);
  }

  // CALENDAR INFORMATION

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();

  // MONDAY AS THE FIRST DAY OF THE WEEK
  const mondayOffset = (firstDay + 6) % 7;

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const previousMonthDays = new Date(year, month, 0).getDate();

  const calendarCells = [];

  // PREVIOUS MONTH EMPTY DAYS

  for (let index = 0; index < mondayOffset; index += 1) {
    calendarCells.push({
      day: previousMonthDays - mondayOffset + index + 1,
      outside: true,
      key: `prev-${index}`,
    });
  }

  // CURRENT MONTH DAYS

  for (let day = 1; day <= daysInMonth; day += 1) {
    calendarCells.push({
      day,
      outside: false,
      key: `day-${day}`,
    });
  }

  // NEXT MONTH EMPTY DAYS

  const remainingCells = 42 - calendarCells.length;

  for (let day = 1; day <= remainingCells; day += 1) {
    calendarCells.push({
      day,
      outside: true,
      key: `next-${day}`,
    });
  }

  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="event-date-picker" ref={wrapperRef}>
      {/* DATE INPUT BUTTON */}

      <button
        type="button"
        className="event-date-picker-trigger"
        onClick={togglePicker}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{formatDate(value, dateFormat)}</span>

        <CalendarDays size={18} />
      </button>

      {/* CALENDAR POPUP */}

      {open && (
        <div
          className="event-date-picker-popup"
          role="dialog"
          aria-label="Choose event date"
        >
          {/* MONTH NAVIGATION */}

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

          {/* WEEK DAYS */}

          <div className="event-date-picker-weekdays">
            {WEEK_DAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          {/* DATE GRID */}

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

          {/* FOOTER */}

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

// SAME KEY AND SHAPE AS THE CALENDAR
const fetchSettings = () =>
  API.get("/settings/")
    .then((response) => ({
      ...defaultSettings,
      ...response.data,
    }))
    .catch(() => defaultSettings);

// SAME KEY ("events") AS THE CALENDAR
const fetchEvents = () =>
  API.get("/events/").then((response) => {
    const loadedEvents = Array.isArray(response.data) ? response.data : [];

    saveNotificationCache({
      events: loadedEvents,
    });

    return loadedEvents;
  });

// UPDATE DASHBOARD UPCOMING EVENTS CACHE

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

  // CUSTOM ALERT STATE
  const [alert, setAlert] = useState(null);

  // CURRENT DATE AND SELECTED MONTH

  const [currentDate, setCurrentDate] = useState(getTodayDate());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const selectedMonthRef = useRef(selectedMonth);

  // KEEP SELECTED MONTH REF UPDATED

  useEffect(() => {
    selectedMonthRef.current = selectedMonth;
  }, [selectedMonth]);

  // CACHED SETTINGS

  const { data: settings } = useCachedFetch(
    "settings",
    fetchSettings,
    defaultSettings,
  );

  const dateFormat = settings.date_format || "DD/MM/YYYY";

  // CACHED EVENTS

  const {
    data: events,
    setData: setEvents,
    loading,
    error: loadError,
  } = useCachedFetch("events", fetchEvents);

  // =========================
  // CUSTOM ALERT HELPERS
  // =========================

  function showAlert(type, message, title = "") {
    setAlert({
      type,
      title: title || undefined,
      message,
    });
  }

  function closeAlert() {
    setAlert(null);
  }

  // SHOW EVENT LOADING ERROR

  useEffect(() => {
    if (loadError) {
      showAlert(
        "error",
        "Unable to load your events. Please try again.",
        "Events Loading Failed",
      );
    }
  }, [loadError]);

  // =========================
  // AUTOMATICALLY UPDATE DATE
  // =========================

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
        setSelectedMonth((previousMonth) => {
          if (previousMonth === lastMonth) {
            return currentMonth;
          }

          return previousMonth;
        });

        lastMonth = currentMonth;
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // =========================
  // RESET FORM
  // =========================

  function resetForm() {
    setTitle("");
    setEventDate(getTodayDate());
    setDescription("");
    setEditingId(null);
  }

  // =========================
  // ADD OR UPDATE EVENT
  // =========================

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

      let updatedEvents;

      if (editingId !== null) {
        const response = await API.put(`/events/${editingId}`, eventData);

        updatedEvents = events.map((event) =>
          event.id === editingId ? response.data : event,
        );
      } else {
        const response = await API.post("/events/", eventData);

        updatedEvents = [...events, response.data];
      }

      setEvents(updatedEvents);

      // UPDATE NOTIFICATION CACHE

      saveNotificationCache({
        events: updatedEvents,
      });

      // UPDATE DASHBOARD UPCOMING EVENTS

      syncUpcomingCache(updatedEvents);

      // SHOW THE MONTH IN WHICH THE EVENT WAS SAVED

      setSelectedMonth(eventDate.slice(0, 7));

      const wasEditing = editingId !== null;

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

  // =========================
  // EDIT EVENT
  // =========================

  function handleEdit(event) {
    setTitle(event.title);
    setEventDate(event.event_date.slice(0, 10));
    setDescription(event.description || "");
    setEditingId(event.id);

    closeAlert();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =========================
  // DELETE EVENT
  // =========================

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

      const updatedEvents = events.filter((event) => event.id !== id);

      setEvents(updatedEvents);

      // UPDATE NOTIFICATION CACHE

      saveNotificationCache({
        events: updatedEvents,
      });

      // UPDATE DASHBOARD UPCOMING EVENTS

      syncUpcomingCache(updatedEvents);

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

  // =========================
  // MONTH NAVIGATION
  // =========================

  function handlePreviousMonth() {
    setSelectedMonth((previousMonth) => changeMonth(previousMonth, -1));
  }

  function handleNextMonth() {
    setSelectedMonth((previousMonth) => changeMonth(previousMonth, 1));
  }

  function handleTodayMonth() {
    setSelectedMonth(getCurrentMonth());
  }

  // =========================
  // FILTER EVENTS
  // =========================

  const monthlyEvents = events
    .filter((event) => event.event_date?.slice(0, 7) === selectedMonth)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));

  const totalEvents = monthlyEvents.length;

  const today = currentDate;

  const upcomingEvents = monthlyEvents.filter(
    (event) => event.event_date.slice(0, 10) >= today,
  );

  const pastEvents = monthlyEvents.filter(
    (event) => event.event_date.slice(0, 10) < today,
  );

  // =========================
  // EVENT CARD
  // =========================

  function renderEvent(event) {
    const isPast = event.event_date.slice(0, 10) < today;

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

  // =========================
  // UI
  // =========================

  return (
    <main className="main-content events-page">
      {/* CUSTOM ALERT POPUP */}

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

      {/* PAGE HEADING */}

      <div className="events-title">
        <span className="card-subtitle">REMEMBER WHAT MATTERS</span>

        <h1>My Events</h1>

        <p>Keep track of your special days and important plans.</p>
      </div>

      {/* ADD EVENT FORM */}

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

      {/* MONTHLY EVENT HISTORY */}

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

        {/* MONTH SELECTOR */}

        <div className="events-month-navigation">
          <button
            type="button"
            onClick={handlePreviousMonth}
            aria-label="Previous month"
          >
            <ChevronLeft size={19} />
          </button>

          <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
          >
            <ChevronRight size={19} />
          </button>

          <button
            type="button"
            className="events-today-button"
            onClick={handleTodayMonth}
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
            {/* PAST EVENTS */}

            {pastEvents.length > 0 && (
              <div className="events-month-group">
                <div className="events-list-heading">
                  <h3>Past Events</h3>

                  <span>{pastEvents.length} Events</span>
                </div>

                <div className="events-page-list">
                  {pastEvents.map(renderEvent)}
                </div>
              </div>
            )}

            {/* UPCOMING EVENTS */}

            {upcomingEvents.length > 0 && (
              <div className="events-month-group">
                <div className="events-list-heading">
                  <h3>Upcoming Events</h3>

                  <span>{upcomingEvents.length} Events</span>
                </div>

                <div className="events-page-list">
                  {upcomingEvents.map(renderEvent)}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default EventsPage;
