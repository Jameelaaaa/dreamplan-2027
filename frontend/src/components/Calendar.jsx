// import { useEffect, useState } from "react";

// import {
//   ChevronLeft,
//   ChevronRight,
//   CalendarDays,
//   ListTodo,
//   NotebookPen,
// } from "lucide-react";

// import API from "../api/axios";
// import "./Calendar.css";

// const defaultSettings = {
//   date_format: "DD/MM/YYYY",
//   week_start: "Monday",
//   calendar_view: "Monthly",
// };

// function getDateString(year, month, day) {
//   const date = new Date(year, month, day);
//   const y = date.getFullYear();
//   const m = String(date.getMonth() + 1).padStart(2, "0");
//   const d = String(date.getDate()).padStart(2, "0");

//   return `${y}-${m}-${d}`;
// }

// function parseLocalDate(dateString) {
//   if (!dateString) return null;

//   const [year, month, day] = String(dateString)
//     .slice(0, 10)
//     .split("-")
//     .map(Number);

//   if (!year || !month || !day) return null;

//   const date = new Date(year, month - 1, day);

//   if (
//     Number.isNaN(date.getTime()) ||
//     date.getFullYear() !== year ||
//     date.getMonth() !== month - 1 ||
//     date.getDate() !== day
//   ) {
//     return null;
//   }

//   return date;
// }

// function formatSelectedDate(dateString, dateFormat) {
//   const date = parseLocalDate(dateString);

//   if (!date) return "Date not available";

//   const day = String(date.getDate()).padStart(2, "0");
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const year = date.getFullYear();

//   let dateText;

//   switch (dateFormat) {
//     case "DD/MM/YYYY":
//       dateText = `${day}/${month}/${year}`;
//       break;

//     case "MM/DD/YYYY":
//       dateText = `${month}/${day}/${year}`;
//       break;

//     case "YYYY-MM-DD":
//       dateText = `${year}-${month}-${day}`;
//       break;

//     case "DD - MM - YYYY":
//       dateText = `${day} - ${month} - ${year}`;
//       break;

//     default:
//       dateText = `${day}/${month}/${year}`;
//   }

//   const weekday = date.toLocaleDateString("en-IN", {
//     weekday: "long",
//   });

//   return `${weekday}, ${dateText}`;
// }

// function normalizeDate(value) {
//   if (!value) return "";

//   return String(value).slice(0, 10);
// }

// function Calendar() {
//   // Automatically show the current month and year
//   const [currentDate, setCurrentDate] = useState(() => {
//     const today = new Date();

//     return new Date(today.getFullYear(), today.getMonth(), 1);
//   });

//   const [selectedDate, setSelectedDate] = useState(null);

//   const [events, setEvents] = useState([]);
//   const [tasks, setTasks] = useState([]);
//   const [plans, setPlans] = useState([]);

//   const [settings, setSettings] = useState(defaultSettings);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const month = currentDate.getMonth();
//   const year = currentDate.getFullYear();

//   const monthName = currentDate.toLocaleString("en-US", {
//     month: "long",
//   });

//   const firstDay = new Date(year, month, 1).getDay();

//   const totalDays = new Date(year, month + 1, 0).getDate();

//   // Settings: Week Starts On
//   const weekStartIndex = settings.week_start === "Monday" ? 1 : 0;

//   const days =
//     settings.week_start === "Monday"
//       ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
//       : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

//   const emptyDays = (firstDay - weekStartIndex + 7) % 7;

//   // Today's date
//   const now = new Date();

//   const today = getDateString(now.getFullYear(), now.getMonth(), now.getDate());

//   // Fetch calendar data and user settings
//   useEffect(() => {
//     let isActive = true;

//     async function loadCalendarData() {
//       try {
//         const [eventsResponse, tasksResponse, plansResponse, settingsResponse] =
//           await Promise.all([
//             API.get("/events/"),
//             API.get("/todos/"),
//             API.get("/planner/"),
//             API.get("/settings/").catch(() => ({
//               data: defaultSettings,
//             })),
//           ]);

//         if (!isActive) return;

//         setEvents(eventsResponse.data);
//         setTasks(tasksResponse.data);
//         setPlans(plansResponse.data);

//         setSettings({
//           ...defaultSettings,
//           ...settingsResponse.data,
//         });

//         setError("");
//       } catch {
//         if (isActive) {
//           setError("Unable to load calendar data.");
//         }
//       } finally {
//         if (isActive) {
//           setLoading(false);
//         }
//       }
//     }

//     loadCalendarData();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // Previous month
//   function previousMonth() {
//     setCurrentDate(new Date(year, month - 1, 1));

//     setSelectedDate(null);
//   }

//   // Next month
//   function nextMonth() {
//     setCurrentDate(new Date(year, month + 1, 1));

//     setSelectedDate(null);
//   }

//   // Selected date data
//   const selectedEvents = events.filter(
//     (event) => normalizeDate(event.event_date) === selectedDate,
//   );

//   const selectedTasks = tasks.filter(
//     (task) => normalizeDate(task.due_date) === selectedDate,
//   );

//   const selectedPlan = plans.find(
//     (plan) => normalizeDate(plan.plan_date) === selectedDate,
//   );

//   return (
//     <section className="calendar-card">
//       {/* Calendar Header */}
//       <div className="calendar-header">
//         <div>
//           <span className="card-subtitle">PLAN YOUR DAYS</span>

//           <h3>Monthly Calendar</h3>
//         </div>

//         <div className="calendar-icon">
//           <CalendarDays size={20} />
//         </div>
//       </div>

//       {/* Month Navigation */}
//       <div className="calendar-month">
//         <button
//           type="button"
//           onClick={previousMonth}
//           aria-label="Previous month"
//         >
//           <ChevronLeft size={19} />
//         </button>

//         <h4>
//           {monthName} {year}
//         </h4>

//         <button type="button" onClick={nextMonth} aria-label="Next month">
//           <ChevronRight size={19} />
//         </button>
//       </div>

//       {/* Calendar Grid */}
//       <div className="calendar-grid">
//         {days.map((day) => (
//           <div className="calendar-day-name" key={day}>
//             {day}
//           </div>
//         ))}

//         {/* Empty spaces before first day */}
//         {Array.from({ length: emptyDays }).map((_, index) => (
//           <div className="calendar-empty" key={`empty-${index}`} />
//         ))}

//         {/* Month Dates */}
//         {Array.from({ length: totalDays }).map((_, index) => {
//           const date = index + 1;

//           const dateString = getDateString(year, month, date);

//           const isToday = dateString === today;

//           const isSelected = dateString === selectedDate;

//           const hasEvents = events.some(
//             (event) => normalizeDate(event.event_date) === dateString,
//           );

//           const hasTasks = tasks.some(
//             (task) => normalizeDate(task.due_date) === dateString,
//           );

//           const hasPlans = plans.some(
//             (plan) => normalizeDate(plan.plan_date) === dateString,
//           );

//           const hasEntries = hasEvents || hasTasks || hasPlans;

//           return (
//             <button
//               type="button"
//               className={`calendar-date ${isToday ? "today" : ""} ${
//                 isSelected ? "selected" : ""
//               } ${hasEntries ? "has-events" : ""}`}
//               key={date}
//               onClick={() => setSelectedDate(dateString)}
//               aria-label={`Select ${dateString}`}
//             >
//               {date}

//               {hasEntries && <span className="calendar-event-dot" />}
//             </button>
//           );
//         })}
//       </div>

//       {/* Selected Date Details */}
//       <div className="calendar-selected-details">
//         {selectedDate ? (
//           <>
//             <h4>{formatSelectedDate(selectedDate, settings.date_format)}</h4>

//             {loading ? (
//               <p>Loading calendar data...</p>
//             ) : error ? (
//               <p>{error}</p>
//             ) : (
//               <div className="calendar-selected-events">
//                 {/* Daily Plan */}
//                 {selectedPlan && (
//                   <div className="calendar-selected-event">
//                     <NotebookPen size={16} />

//                     <div>
//                       <strong>Daily Plan</strong>

//                       <p>{selectedPlan.plan_text}</p>
//                     </div>
//                   </div>
//                 )}

//                 {/* Events */}
//                 {selectedEvents.map((event) => (
//                   <div
//                     className="calendar-selected-event"
//                     key={`event-${event.id}`}
//                   >
//                     <CalendarDays size={16} />

//                     <div>
//                       <strong>{event.title}</strong>

//                       <p>Upcoming Event</p>

//                       {event.description && <p>{event.description}</p>}
//                     </div>
//                   </div>
//                 ))}

//                 {/* To-Do Tasks */}
//                 {selectedTasks.map((task) => (
//                   <div
//                     className="calendar-selected-event"
//                     key={`task-${task.id}`}
//                   >
//                     <ListTodo size={16} />

//                     <div>
//                       <strong>{task.title}</strong>

//                       <p>
//                         To-Do Task | {task.priority} Priority
//                         {task.is_completed ? " | Completed" : " | Pending"}
//                       </p>
//                     </div>
//                   </div>
//                 ))}

//                 {/* Empty Date */}
//                 {!selectedPlan &&
//                   selectedEvents.length === 0 &&
//                   selectedTasks.length === 0 && (
//                     <p>No plans, events or tasks saved for this date.</p>
//                   )}
//               </div>
//             )}
//           </>
//         ) : (
//           <p>Select a date to view your plans, events and tasks.</p>
//         )}
//       </div>
//     </section>
//   );
// }

// export default Calendar;

// import { useState } from "react";

// import {
//   ChevronLeft,
//   ChevronRight,
//   CalendarDays,
//   ListTodo,
//   NotebookPen,
// } from "lucide-react";

// import API from "../api/axios";
// import { useCachedFetch } from "../hooks/useCachedFetch";
// import "./Calendar.css";

// const defaultSettings = {
//   date_format: "DD/MM/YYYY",
//   week_start: "Monday",
//   calendar_view: "Monthly",
// };

// // Fetchers (return plain data). Same keys as the other pages that use them,
// // so the data is shared and cached across the whole app.
// const fetchEvents = () => API.get("/events/").then((r) => r.data);
// const fetchTodos = () => API.get("/todos/").then((r) => r.data);
// const fetchPlans = () => API.get("/planner/").then((r) => r.data);

// const fetchSettings = () =>
//   API.get("/settings/")
//     .then((r) => ({ ...defaultSettings, ...r.data }))
//     .catch(() => defaultSettings);

// function getDateString(year, month, day) {
//   const date = new Date(year, month, day);
//   const y = date.getFullYear();
//   const m = String(date.getMonth() + 1).padStart(2, "0");
//   const d = String(date.getDate()).padStart(2, "0");

//   return `${y}-${m}-${d}`;
// }

// function parseLocalDate(dateString) {
//   if (!dateString) return null;

//   const [year, month, day] = String(dateString)
//     .slice(0, 10)
//     .split("-")
//     .map(Number);

//   if (!year || !month || !day) return null;

//   const date = new Date(year, month - 1, day);

//   if (
//     Number.isNaN(date.getTime()) ||
//     date.getFullYear() !== year ||
//     date.getMonth() !== month - 1 ||
//     date.getDate() !== day
//   ) {
//     return null;
//   }

//   return date;
// }

// function formatSelectedDate(dateString, dateFormat) {
//   const date = parseLocalDate(dateString);

//   if (!date) return "Date not available";

//   const day = String(date.getDate()).padStart(2, "0");
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const year = date.getFullYear();

//   let dateText;

//   switch (dateFormat) {
//     case "DD/MM/YYYY":
//       dateText = `${day}/${month}/${year}`;
//       break;

//     case "MM/DD/YYYY":
//       dateText = `${month}/${day}/${year}`;
//       break;

//     case "YYYY-MM-DD":
//       dateText = `${year}-${month}-${day}`;
//       break;

//     case "DD - MM - YYYY":
//       dateText = `${day} - ${month} - ${year}`;
//       break;

//     default:
//       dateText = `${day}/${month}/${year}`;
//   }

//   const weekday = date.toLocaleDateString("en-IN", {
//     weekday: "long",
//   });

//   return `${weekday}, ${dateText}`;
// }

// function normalizeDate(value) {
//   if (!value) return "";

//   return String(value).slice(0, 10);
// }

// function Calendar() {
//   // Automatically show the current month and year
//   const [currentDate, setCurrentDate] = useState(() => {
//     const today = new Date();

//     return new Date(today.getFullYear(), today.getMonth(), 1);
//   });

//   const [selectedDate, setSelectedDate] = useState(null);

//   // Cached data: shows instantly when coming back to the dashboard
//   const eventsState = useCachedFetch("events", fetchEvents);
//   const tasksState = useCachedFetch("todos", fetchTodos);
//   const plansState = useCachedFetch("planner", fetchPlans);
//   const settingsState = useCachedFetch(
//     "settings",
//     fetchSettings,
//     defaultSettings,
//   );

//   const events = eventsState.data;
//   const tasks = tasksState.data;
//   const plans = plansState.data;
//   const settings = { ...defaultSettings, ...settingsState.data };

//   // Loader only on the very first load (nothing cached yet)
//   const loading =
//     eventsState.loading || tasksState.loading || plansState.loading;

//   const error =
//     eventsState.error || tasksState.error || plansState.error
//       ? "Unable to load calendar data."
//       : "";

//   const month = currentDate.getMonth();
//   const year = currentDate.getFullYear();

//   const monthName = currentDate.toLocaleString("en-US", {
//     month: "long",
//   });

//   const firstDay = new Date(year, month, 1).getDay();

//   const totalDays = new Date(year, month + 1, 0).getDate();

//   // Settings: Week Starts On
//   const weekStartIndex = settings.week_start === "Monday" ? 1 : 0;

//   const days =
//     settings.week_start === "Monday"
//       ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
//       : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

//   const emptyDays = (firstDay - weekStartIndex + 7) % 7;

//   // Today's date
//   const now = new Date();

//   const today = getDateString(now.getFullYear(), now.getMonth(), now.getDate());

//   // Previous month
//   function previousMonth() {
//     setCurrentDate(new Date(year, month - 1, 1));

//     setSelectedDate(null);
//   }

//   // Next month
//   function nextMonth() {
//     setCurrentDate(new Date(year, month + 1, 1));

//     setSelectedDate(null);
//   }

//   // Selected date data
//   const selectedEvents = events.filter(
//     (event) => normalizeDate(event.event_date) === selectedDate,
//   );

//   const selectedTasks = tasks.filter(
//     (task) => normalizeDate(task.due_date) === selectedDate,
//   );

//   const selectedPlan = plans.find(
//     (plan) => normalizeDate(plan.plan_date) === selectedDate,
//   );

//   return (
//     <section className="calendar-card">
//       {/* Calendar Header */}
//       <div className="calendar-header">
//         <div>
//           <span className="card-subtitle">PLAN YOUR DAYS</span>

//           <h3>Monthly Calendar</h3>
//         </div>

//         <div className="calendar-icon">
//           <CalendarDays size={20} />
//         </div>
//       </div>

//       {/* Month Navigation */}
//       <div className="calendar-month">
//         <button
//           type="button"
//           onClick={previousMonth}
//           aria-label="Previous month"
//         >
//           <ChevronLeft size={19} />
//         </button>

//         <h4>
//           {monthName} {year}
//         </h4>

//         <button type="button" onClick={nextMonth} aria-label="Next month">
//           <ChevronRight size={19} />
//         </button>
//       </div>

//       {/* Calendar Grid */}
//       <div className="calendar-grid">
//         {days.map((day) => (
//           <div className="calendar-day-name" key={day}>
//             {day}
//           </div>
//         ))}

//         {/* Empty spaces before first day */}
//         {Array.from({ length: emptyDays }).map((_, index) => (
//           <div className="calendar-empty" key={`empty-${index}`} />
//         ))}

//         {/* Month Dates */}
//         {Array.from({ length: totalDays }).map((_, index) => {
//           const date = index + 1;

//           const dateString = getDateString(year, month, date);

//           const isToday = dateString === today;

//           const isSelected = dateString === selectedDate;

//           const hasEvents = events.some(
//             (event) => normalizeDate(event.event_date) === dateString,
//           );

//           const hasTasks = tasks.some(
//             (task) => normalizeDate(task.due_date) === dateString,
//           );

//           const hasPlans = plans.some(
//             (plan) => normalizeDate(plan.plan_date) === dateString,
//           );

//           const hasEntries = hasEvents || hasTasks || hasPlans;

//           return (
//             <button
//               type="button"
//               className={`calendar-date ${isToday ? "today" : ""} ${
//                 isSelected ? "selected" : ""
//               } ${hasEntries ? "has-events" : ""}`}
//               key={date}
//               onClick={() => setSelectedDate(dateString)}
//               aria-label={`Select ${dateString}`}
//             >
//               {date}

//               {hasEntries && <span className="calendar-event-dot" />}
//             </button>
//           );
//         })}
//       </div>

//       {/* Selected Date Details */}
//       <div className="calendar-selected-details">
//         {selectedDate ? (
//           <>
//             <h4>{formatSelectedDate(selectedDate, settings.date_format)}</h4>

//             {loading ? (
//               <p>Loading calendar data...</p>
//             ) : error ? (
//               <p>{error}</p>
//             ) : (
//               <div className="calendar-selected-events">
//                 {/* Daily Plan */}
//                 {selectedPlan && (
//                   <div className="calendar-selected-event">
//                     <NotebookPen size={16} />

//                     <div>
//                       <strong>Daily Plan</strong>

//                       <p>{selectedPlan.plan_text}</p>
//                     </div>
//                   </div>
//                 )}

//                 {/* Events */}
//                 {selectedEvents.map((event) => (
//                   <div
//                     className="calendar-selected-event"
//                     key={`event-${event.id}`}
//                   >
//                     <CalendarDays size={16} />

//                     <div>
//                       <strong>{event.title}</strong>

//                       <p>Upcoming Event</p>

//                       {event.description && <p>{event.description}</p>}
//                     </div>
//                   </div>
//                 ))}

//                 {/* To-Do Tasks */}
//                 {selectedTasks.map((task) => (
//                   <div
//                     className="calendar-selected-event"
//                     key={`task-${task.id}`}
//                   >
//                     <ListTodo size={16} />

//                     <div>
//                       <strong>{task.title}</strong>

//                       <p>
//                         To-Do Task | {task.priority} Priority
//                         {task.is_completed ? " | Completed" : " | Pending"}
//                       </p>
//                     </div>
//                   </div>
//                 ))}

//                 {/* Empty Date */}
//                 {!selectedPlan &&
//                   selectedEvents.length === 0 &&
//                   selectedTasks.length === 0 && (
//                     <p>No plans, events or tasks saved for this date.</p>
//                   )}
//               </div>
//             )}
//           </>
//         ) : (
//           <p>Select a date to view your plans, events and tasks.</p>
//         )}
//       </div>
//     </section>
//   );
// }

// export default Calendar;

import { useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  ListTodo,
  NotebookPen,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import "./Calendar.css";

const defaultSettings = {
  date_format: "DD/MM/YYYY",
  week_start: "Monday",
  calendar_view: "Monthly",
};

// Fetchers (return plain data). Keys prefetchData.js wali keys se match karti hain.
const fetchEvents = () => API.get("/events/").then((r) => r.data);
const fetchTodos = () => API.get("/todos/").then((r) => r.data);
const fetchPlans = () => API.get("/planner/").then((r) => r.data);

const fetchSettings = () =>
  API.get("/settings/").then((r) => ({ ...defaultSettings, ...r.data }));

function getDateString(year, month, day) {
  const date = new Date(year, month, day);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

function parseLocalDate(dateString) {
  if (!dateString) return null;

  const [year, month, day] = String(dateString)
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) return null;

  const date = new Date(year, month - 1, day);

  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function formatSelectedDate(dateString, dateFormat) {
  const date = parseLocalDate(dateString);

  if (!date) return "Date not available";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  let dateText;

  switch (dateFormat) {
    case "MM/DD/YYYY":
      dateText = `${month}/${day}/${year}`;
      break;

    case "YYYY-MM-DD":
      dateText = `${year}-${month}-${day}`;
      break;

    case "DD - MM - YYYY":
      dateText = `${day} - ${month} - ${year}`;
      break;

    default:
      dateText = `${day}/${month}/${year}`;
  }

  const weekday = date.toLocaleDateString("en-IN", {
    weekday: "long",
  });

  return `${weekday}, ${dateText}`;
}

function normalizeDate(value) {
  if (!value) return "";

  return String(value).slice(0, 10);
}

function Calendar() {
  // Automatically show the current month and year
  const [currentDate, setCurrentDate] = useState(() => {
    const today = new Date();

    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [selectedDate, setSelectedDate] = useState(null);

  // Cached data: shows instantly when coming back to the dashboard
  const eventsState = useCachedFetch("events", fetchEvents);
  const tasksState = useCachedFetch("todos", fetchTodos);
  const plansState = useCachedFetch("planner-plans", fetchPlans);
  const settingsState = useCachedFetch(
    "settings",
    fetchSettings,
    defaultSettings,
  );

  const events = eventsState.data;
  const tasks = tasksState.data;
  const plans = plansState.data;
  const settings = { ...defaultSettings, ...settingsState.data };

  // Loader only on the very first load (nothing cached yet)
  const loading =
    eventsState.loading || tasksState.loading || plansState.loading;

  const error =
    eventsState.error || tasksState.error || plansState.error
      ? "Unable to load calendar data."
      : "";

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  const monthName = currentDate.toLocaleString("en-US", {
    month: "long",
  });

  const firstDay = new Date(year, month, 1).getDay();

  const totalDays = new Date(year, month + 1, 0).getDate();

  // Settings: Week Starts On
  const weekStartIndex = settings.week_start === "Monday" ? 1 : 0;

  const days =
    settings.week_start === "Monday"
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const emptyDays = (firstDay - weekStartIndex + 7) % 7;

  // Today's date
  const now = new Date();

  const today = getDateString(now.getFullYear(), now.getMonth(), now.getDate());

  // Previous month
  function previousMonth() {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
  }

  // Next month
  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
  }

  // Selected date data
  const selectedEvents = events.filter(
    (event) => normalizeDate(event.event_date) === selectedDate,
  );

  const selectedTasks = tasks.filter(
    (task) => normalizeDate(task.due_date) === selectedDate,
  );

  const selectedPlan = plans.find(
    (plan) => normalizeDate(plan.plan_date) === selectedDate,
  );

  return (
    <section className="calendar-card">
      {/* Calendar Header */}
      <div className="calendar-header">
        <div>
          <span className="card-subtitle">PLAN YOUR DAYS</span>

          <h3>Monthly Calendar</h3>
        </div>

        <div className="calendar-icon">
          <CalendarDays size={20} />
        </div>
      </div>

      {/* Month Navigation */}
      <div className="calendar-month">
        <button
          type="button"
          onClick={previousMonth}
          aria-label="Previous month"
        >
          <ChevronLeft size={19} />
        </button>

        <h4>
          {monthName} {year}
        </h4>

        <button type="button" onClick={nextMonth} aria-label="Next month">
          <ChevronRight size={19} />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid">
        {days.map((day) => (
          <div className="calendar-day-name" key={day}>
            {day}
          </div>
        ))}

        {/* Empty spaces before first day */}
        {Array.from({ length: emptyDays }).map((_, index) => (
          <div className="calendar-empty" key={`empty-${index}`} />
        ))}

        {/* Month Dates */}
        {Array.from({ length: totalDays }).map((_, index) => {
          const date = index + 1;

          const dateString = getDateString(year, month, date);

          const isToday = dateString === today;

          const isSelected = dateString === selectedDate;

          const hasEvents = events.some(
            (event) => normalizeDate(event.event_date) === dateString,
          );

          const hasTasks = tasks.some(
            (task) => normalizeDate(task.due_date) === dateString,
          );

          const hasPlans = plans.some(
            (plan) => normalizeDate(plan.plan_date) === dateString,
          );

          const hasEntries = hasEvents || hasTasks || hasPlans;

          return (
            <button
              type="button"
              className={`calendar-date ${isToday ? "today" : ""} ${
                isSelected ? "selected" : ""
              } ${hasEntries ? "has-events" : ""}`}
              key={date}
              onClick={() => setSelectedDate(dateString)}
              aria-label={`Select ${dateString}`}
            >
              {date}

              {hasEntries && <span className="calendar-event-dot" />}
            </button>
          );
        })}
      </div>

      {/* Selected Date Details */}
      <div className="calendar-selected-details">
        {selectedDate ? (
          <>
            <h4>{formatSelectedDate(selectedDate, settings.date_format)}</h4>

            {loading ? (
              <p>Loading calendar data...</p>
            ) : error ? (
              <p>{error}</p>
            ) : (
              <div className="calendar-selected-events">
                {/* Daily Plan */}
                {selectedPlan && (
                  <div className="calendar-selected-event">
                    <NotebookPen size={16} />

                    <div>
                      <strong>Daily Plan</strong>

                      <p>{selectedPlan.plan_text}</p>
                    </div>
                  </div>
                )}

                {/* Events */}
                {selectedEvents.map((event) => (
                  <div
                    className="calendar-selected-event"
                    key={`event-${event.id}`}
                  >
                    <CalendarDays size={16} />

                    <div>
                      <strong>{event.title}</strong>

                      <p>Upcoming Event</p>

                      {event.description && <p>{event.description}</p>}
                    </div>
                  </div>
                ))}

                {/* To-Do Tasks */}
                {selectedTasks.map((task) => (
                  <div
                    className="calendar-selected-event"
                    key={`task-${task.id}`}
                  >
                    <ListTodo size={16} />

                    <div>
                      <strong>{task.title}</strong>

                      <p>
                        To-Do Task | {task.priority} Priority
                        {task.is_completed ? " | Completed" : " | Pending"}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Empty Date */}
                {!selectedPlan &&
                  selectedEvents.length === 0 &&
                  selectedTasks.length === 0 && (
                    <p>No plans, events or tasks saved for this date.</p>
                  )}
              </div>
            )}
          </>
        ) : (
          <p>Select a date to view your plans, events and tasks.</p>
        )}
      </div>
    </section>
  );
}

export default Calendar;
