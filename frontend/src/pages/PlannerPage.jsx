// import { useEffect, useMemo, useState } from "react";

// import {
//   Save,
//   NotebookPen,
//   CalendarDays,
//   ChevronLeft,
//   ChevronRight,
//   Calendar,
//   Pencil,
//   Trash2,
//   X,
//   BookOpen,
//   ClipboardList,
// } from "lucide-react";

// import API from "../api/axios";
// import "./PlannerPage.css";

// // =========================
// // DATE HELPERS
// // =========================

// function getToday() {
//   const today = new Date();

//   const year = today.getFullYear();
//   const month = String(today.getMonth() + 1).padStart(2, "0");
//   const day = String(today.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// }

// function parseDate(dateString) {
//   const [year, month, day] = dateString.split("-").map(Number);

//   return new Date(year, month - 1, day);
// }

// function formatDateKey(date) {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const day = String(date.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// }

// function displayDate(dateString, format) {
//   if (!dateString) return "";

//   const [year, month, day] = dateString.slice(0, 10).split("-");

//   if (format === "MM/DD/YYYY") {
//     return `${month}/${day}/${year}`;
//   }

//   if (format === "YYYY-MM-DD") {
//     return `${year}-${month}-${day}`;
//   }

//   return `${day}/${month}/${year}`;
// }

// function getMonthKey(date) {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");

//   return `${year}-${month}`;
// }

// function getMonthName(monthKey) {
//   const [year, month] = monthKey.split("-");

//   return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
//     "en-IN",
//     {
//       month: "long",
//       year: "numeric",
//     },
//   );
// }

// // =========================
// // PLANNER PAGE
// // =========================

// function PlannerPage() {
//   const [selectedDate, setSelectedDate] = useState(getToday);
//   const [plan, setPlan] = useState("");
//   const [plans, setPlans] = useState([]);

//   const [settings, setSettings] = useState({
//     dateFormat: "DD/MM/YYYY",
//     weekStart: "Monday",
//     calendarView: "Monthly",
//   });

//   const [calendarView, setCalendarView] = useState("Monthly");

//   const [displayMonth, setDisplayMonth] = useState(() => {
//     const today = new Date();

//     return new Date(today.getFullYear(), today.getMonth(), 1);
//   });

//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [deleting, setDeleting] = useState(false);
//   const [saved, setSaved] = useState(false);
//   const [isEditing, setIsEditing] = useState(true);
//   const [error, setError] = useState("");

//   // =========================
//   // CURRENT MONTH
//   // =========================

//   const currentMonthKey = getMonthKey(displayMonth);
//   const monthHeading = getMonthName(currentMonthKey);

//   // =========================
//   // EXISTING PLAN
//   // =========================

//   const existingPlan = plans.find(
//     (item) => item.plan_date?.slice(0, 10) === selectedDate,
//   );

//   // =========================
//   // MONTHLY PLAN HISTORY
//   // =========================

//   const monthlyPlans = useMemo(() => {
//     return plans
//       .filter((item) => item.plan_date?.slice(0, 7) === currentMonthKey)
//       .sort((a, b) => {
//         return a.plan_date.slice(0, 10).localeCompare(b.plan_date.slice(0, 10));
//       });
//   }, [plans, currentMonthKey]);

//   // =========================
//   // LOAD SETTINGS
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     async function fetchSettings() {
//       try {
//         const response = await API.get("/settings/");

//         if (!isActive) return;

//         const userSettings = {
//           dateFormat: response.data?.date_format || "DD/MM/YYYY",
//           weekStart: response.data?.week_start || "Monday",
//           calendarView: response.data?.calendar_view || "Monthly",
//         };

//         setSettings(userSettings);
//         setCalendarView(userSettings.calendarView);
//       } catch (err) {
//         console.error("Unable to load planner settings:", err);
//       }
//     }

//     fetchSettings();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // =========================
//   // LOAD ALL SAVED PLANS
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     async function fetchPlans() {
//       try {
//         const response = await API.get("/planner/");

//         if (!isActive) return;

//         const savedPlans = Array.isArray(response.data) ? response.data : [];

//         setPlans(savedPlans);

//         const todayPlan = savedPlans.find(
//           (item) => item.plan_date?.slice(0, 10) === getToday(),
//         );

//         setPlan(todayPlan?.plan_text || "");
//         setIsEditing(!todayPlan);
//         setError("");
//       } catch (err) {
//         if (isActive) {
//           console.error("Unable to load plans:", err);
//           setError("Unable to load your plans.");
//         }
//       } finally {
//         if (isActive) {
//           setLoading(false);
//         }
//       }
//     }

//     fetchPlans();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // =========================
//   // SELECT DATE
//   // =========================

//   function handleDateSelect(dateString) {
//     setSelectedDate(dateString);

//     const selectedPlan = plans.find(
//       (item) => item.plan_date?.slice(0, 10) === dateString,
//     );

//     setPlan(selectedPlan?.plan_text || "");
//     setIsEditing(!selectedPlan);
//     setSaved(false);
//     setError("");
//   }

//   // =========================
//   // MONTH NAVIGATION
//   // =========================

//   function changeMonth(direction) {
//     setDisplayMonth((previous) => {
//       return new Date(
//         previous.getFullYear(),
//         previous.getMonth() + direction,
//         1,
//       );
//     });
//   }

//   // =========================
//   // CALENDAR NAVIGATION
//   // =========================

//   function navigateCalendar(direction) {
//     if (calendarView === "Monthly") {
//       changeMonth(direction);
//     } else {
//       const selected = parseDate(selectedDate);

//       selected.setDate(selected.getDate() + direction * 7);

//       const newDate = formatDateKey(selected);

//       setDisplayMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));

//       handleDateSelect(newDate);
//     }
//   }

//   // =========================
//   // THIS MONTH
//   // =========================

//   function goToToday() {
//     const today = getToday();
//     const date = parseDate(today);

//     setDisplayMonth(new Date(date.getFullYear(), date.getMonth(), 1));

//     handleDateSelect(today);
//   }

//   // =========================
//   // CALENDAR VIEW
//   // =========================

//   function changeCalendarView(view) {
//     setCalendarView(view);
//   }

//   // =========================
//   // EDIT PLAN
//   // =========================

//   function editPlan() {
//     setIsEditing(true);
//     setSaved(false);
//     setError("");
//   }

//   // =========================
//   // CANCEL EDITING
//   // =========================

//   function cancelEditing() {
//     if (existingPlan) {
//       setPlan(existingPlan.plan_text || "");
//       setIsEditing(false);
//     } else {
//       setPlan("");
//       setIsEditing(true);
//     }

//     setSaved(false);
//     setError("");
//   }

//   // =========================
//   // SAVE OR UPDATE PLAN
//   // =========================

//   async function savePlan() {
//     if (!plan.trim()) {
//       setError("Please write something before saving your plan.");
//       setSaved(false);
//       return;
//     }

//     try {
//       setSaving(true);
//       setError("");
//       setSaved(false);

//       let response;

//       if (existingPlan) {
//         response = await API.put(`/planner/${selectedDate}`, {
//           plan_text: plan.trim(),
//         });

//         setPlans((previousPlans) =>
//           previousPlans.map((item) =>
//             item.plan_date?.slice(0, 10) === selectedDate
//               ? response.data
//               : item,
//           ),
//         );
//       } else {
//         response = await API.post("/planner/", {
//           plan_date: selectedDate,
//           plan_text: plan.trim(),
//         });

//         setPlans((previousPlans) => [...previousPlans, response.data]);
//       }

//       setPlan(response.data.plan_text);
//       setIsEditing(false);
//       setSaved(true);
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           "Unable to save your plan. Please try again.",
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   // =========================
//   // DELETE PLAN
//   // =========================

//   async function deletePlan() {
//     if (!existingPlan) return;

//     const confirmed = window.confirm(
//       `Are you sure you want to delete the plan for ${displayDate(
//         selectedDate,
//         settings.dateFormat,
//       )}?`,
//     );

//     if (!confirmed) return;

//     try {
//       setDeleting(true);
//       setError("");

//       await API.delete(`/planner/${selectedDate}`);

//       setPlans((previousPlans) =>
//         previousPlans.filter(
//           (item) => item.plan_date?.slice(0, 10) !== selectedDate,
//         ),
//       );

//       setPlan("");
//       setIsEditing(true);
//       setSaved(false);
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           "Unable to delete your plan. Please try again.",
//       );
//     } finally {
//       setDeleting(false);
//     }
//   }

//   // =========================
//   // WEEKDAYS
//   // =========================

//   const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

//   const orderedWeekdays =
//     settings.weekStart === "Monday"
//       ? [...weekdays.slice(1), weekdays[0]]
//       : weekdays;

//   // =========================
//   // MONTHLY CALENDAR DATES
//   // =========================

//   function getMonthlyDates() {
//     const year = displayMonth.getFullYear();
//     const month = displayMonth.getMonth();

//     const firstDay = new Date(year, month, 1).getDay();
//     const daysInMonth = new Date(year, month + 1, 0).getDate();

//     const offset =
//       settings.weekStart === "Monday" ? (firstDay + 6) % 7 : firstDay;

//     const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

//     return Array.from({ length: totalCells }, (_, index) => {
//       const dayNumber = index - offset + 1;

//       if (dayNumber < 1 || dayNumber > daysInMonth) {
//         return null;
//       }

//       return formatDateKey(new Date(year, month, dayNumber));
//     });
//   }

//   // =========================
//   // WEEKLY CALENDAR DATES
//   // =========================

//   function getWeeklyDates() {
//     const selected = parseDate(selectedDate);
//     const day = selected.getDay();

//     const offset = settings.weekStart === "Monday" ? (day + 6) % 7 : day;

//     const weekStart = new Date(selected);

//     weekStart.setDate(selected.getDate() - offset);

//     return Array.from({ length: 7 }, (_, index) => {
//       const date = new Date(weekStart);

//       date.setDate(weekStart.getDate() + index);

//       return formatDateKey(date);
//     });
//   }

//   const calendarDates =
//     calendarView === "Monthly" ? getMonthlyDates() : getWeeklyDates();

//   // =========================
//   // UI
//   // =========================

//   return (
//     <main className="main-content planner-page">
//       {/* PAGE HEADING */}

//       <div className="planner-title">
//         <span className="card-subtitle">MAKE EVERY DAY COUNT</span>

//         <h1>My Daily Planner</h1>

//         <p>A little planning makes a beautiful difference.</p>
//       </div>

//       {/* =========================
//           1. CALENDAR
//       ========================= */}

//       <section className="planner-calendar-card">
//         <div className="planner-calendar-header">
//           <div className="planner-calendar-heading">
//             <div className="planner-heading-icon">
//               <CalendarDays size={21} />
//             </div>

//             <div>
//               <h3>Your Calendar</h3>
//               <p>Choose a date to plan your day.</p>
//             </div>
//           </div>

//           <div className="planner-view-switch">
//             <button
//               type="button"
//               className={calendarView === "Monthly" ? "active" : ""}
//               onClick={() => changeCalendarView("Monthly")}
//             >
//               Monthly
//             </button>

//             <button
//               type="button"
//               className={calendarView === "Weekly" ? "active" : ""}
//               onClick={() => changeCalendarView("Weekly")}
//             >
//               Weekly
//             </button>
//           </div>
//         </div>

//         {/* CALENDAR NAVIGATION */}

//         <div className="planner-calendar-navigation">
//           <div className="planner-month-name">
//             <h2>{monthHeading}</h2>
//           </div>

//           <div className="planner-navigation-buttons">
//             <button
//               type="button"
//               className="planner-today-button"
//               onClick={goToToday}
//             >
//               This Month
//             </button>

//             <button
//               type="button"
//               className="planner-arrow-button"
//               onClick={() => navigateCalendar(-1)}
//               aria-label="Previous"
//             >
//               <ChevronLeft size={19} />
//             </button>

//             <button
//               type="button"
//               className="planner-arrow-button"
//               onClick={() => navigateCalendar(1)}
//               aria-label="Next"
//             >
//               <ChevronRight size={19} />
//             </button>
//           </div>
//         </div>

//         {/* WEEKDAYS */}

//         <div className="planner-weekdays">
//           {orderedWeekdays.map((day) => (
//             <div key={day}>{day}</div>
//           ))}
//         </div>

//         {/* CALENDAR GRID */}

//         <div
//           className={`planner-calendar-grid ${
//             calendarView === "Weekly" ? "weekly-grid" : ""
//           }`}
//         >
//           {calendarDates.map((date, index) => {
//             if (!date) {
//               return (
//                 <div
//                   key={`empty-${index}`}
//                   className="planner-calendar-empty"
//                 />
//               );
//             }

//             const dateObject = parseDate(date);

//             const isToday = date === getToday();
//             const isSelected = date === selectedDate;

//             const hasPlan = plans.some(
//               (item) => item.plan_date?.slice(0, 10) === date,
//             );

//             return (
//               <button
//                 type="button"
//                 key={date}
//                 className={`planner-calendar-day ${
//                   isSelected ? "selected" : ""
//                 } ${isToday ? "today" : ""} ${hasPlan ? "has-plan" : ""}`}
//                 onClick={() => handleDateSelect(date)}
//               >
//                 <span className="planner-day-number">
//                   {dateObject.getDate()}
//                 </span>

//                 {hasPlan && <span className="planner-day-indicator" />}
//               </button>
//             );
//           })}
//         </div>

//         {/* CALENDAR LEGEND */}

//         <div className="planner-calendar-legend">
//           <span>
//             <i className="legend-today" />
//             Today
//           </span>

//           <span>
//             <i className="legend-plan" />
//             Saved plan
//           </span>
//         </div>
//       </section>

//       {/* =========================
//           2. PLAN YOUR DAY
//       ========================= */}

//       <section className="planner-card">
//         <div className="planner-card-heading">
//           <div className="planner-heading-icon">
//             <NotebookPen size={20} />
//           </div>

//           <div>
//             <h3>Plan Your Day</h3>

//             <p>{displayDate(selectedDate, settings.dateFormat)}</p>
//           </div>
//         </div>

//         <label className="planner-label">
//           <Calendar size={16} />
//           Selected Date
//         </label>

//         <input
//           type="date"
//           className="planner-date-input"
//           value={selectedDate}
//           onChange={(e) => {
//             const date = e.target.value;

//             if (date) {
//               const parsed = parseDate(date);

//               setDisplayMonth(
//                 new Date(parsed.getFullYear(), parsed.getMonth(), 1),
//               );

//               handleDateSelect(date);
//             }
//           }}
//         />

//         <label className="planner-label">Your Daily Plan</label>

//         <textarea
//           className="planner-textarea"
//           placeholder="Write your plans, goals and little reminders here..."
//           value={plan}
//           onChange={(e) => {
//             setPlan(e.target.value);
//             setSaved(false);
//             setError("");
//           }}
//           disabled={loading || (!isEditing && !!existingPlan)}
//           readOnly={!isEditing && !!existingPlan}
//         />

//         {loading && (
//           <div className="page-loader-wrapper">
//             <span className="page-loader"></span>
//           </div>
//         )}

//         {error && <p className="auth-error">{error}</p>}

//         {/* FORM BUTTONS */}

//         <div className="planner-footer">
//           {existingPlan && !isEditing ? (
//             <button
//               type="button"
//               className="planner-save-button"
//               onClick={editPlan}
//             >
//               <Pencil size={16} />
//               Edit Plan
//             </button>
//           ) : (
//             <button
//               type="button"
//               className="planner-save-button"
//               onClick={savePlan}
//               disabled={loading || saving || deleting}
//             >
//               <Save size={16} />

//               {saving
//                 ? "Saving..."
//                 : existingPlan
//                   ? "Update Plan"
//                   : "Save My Plan"}
//             </button>
//           )}

//           {existingPlan && isEditing && (
//             <button
//               type="button"
//               className="planner-cancel-button"
//               onClick={cancelEditing}
//               disabled={saving || deleting}
//             >
//               <X size={16} />
//               Cancel
//             </button>
//           )}

//           {existingPlan && (
//             <button
//               type="button"
//               className="planner-delete-button"
//               onClick={deletePlan}
//               disabled={deleting || saving}
//             >
//               <Trash2 size={16} />

//               {deleting ? "Deleting..." : "Delete Plan"}
//             </button>
//           )}

//           {saved && (
//             <span className="planner-saved-message">
//               Plan saved successfully!
//             </span>
//           )}
//         </div>
//       </section>

//       {/* =========================
//           3. MONTHLY PLAN HISTORY
//       ========================= */}

//       <section className="planner-history-card">
//         <div className="planner-history-heading">
//           <div className="planner-heading-icon">
//             <BookOpen size={21} />
//           </div>

//           <div>
//             <h3>Monthly Plan History</h3>
//             <p>Your saved plans for {monthHeading}.</p>
//           </div>
//         </div>

//         {/* HISTORY MONTH NAVIGATION */}

//         <div className="planner-history-navigation">
//           <button
//             type="button"
//             className="planner-history-arrow"
//             onClick={() => changeMonth(-1)}
//             aria-label="Previous month"
//           >
//             <ChevronLeft size={19} />
//           </button>

//           <h3>{monthHeading}</h3>

//           <button
//             type="button"
//             className="planner-history-arrow"
//             onClick={() => changeMonth(1)}
//             aria-label="Next month"
//           >
//             <ChevronRight size={19} />
//           </button>

//           <button
//             type="button"
//             className="planner-history-today-button"
//             onClick={goToToday}
//           >
//             This Month
//           </button>
//         </div>

//         {/* MONTH SUMMARY */}

//         <div className="planner-history-summary">
//           <div className="planner-history-summary-icon">
//             <ClipboardList size={22} />
//           </div>

//           <div>
//             <span>Total Plans</span>
//             <h2>{monthlyPlans.length}</h2>
//           </div>

//           <p>{monthHeading}</p>
//         </div>

//         {/* MONTHLY PLANS */}

//         {loading ? (
//           <div className="page-loader-wrapper">
//             <span className="page-loader"></span>
//           </div>
//         ) : monthlyPlans.length === 0 ? (
//           <div className="planner-history-empty">
//             <NotebookPen size={25} />

//             <h4>No plans for {monthHeading}</h4>

//             <p>Your saved daily plans will appear here.</p>
//           </div>
//         ) : (
//           <div className="planner-history-list">
//             {monthlyPlans.map((item) => {
//               const itemDate = item.plan_date.slice(0, 10);

//               return (
//                 <div className="planner-history-item" key={item.id}>
//                   <div className="planner-history-date">
//                     <CalendarDays size={17} />

//                     <span>{displayDate(itemDate, settings.dateFormat)}</span>
//                   </div>

//                   <div className="planner-history-content">
//                     <p>{item.plan_text}</p>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }

// export default PlannerPage;

import { useEffect, useMemo, useRef, useState } from "react";

import {
  Save,
  NotebookPen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Pencil,
  Trash2,
  X,
  BookOpen,
  ClipboardList,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import CustomAlert from "../components/CustomAlert";
import "./PlannerPage.css";

// =========================
// DATE HELPERS
// =========================

function getToday() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function displayDate(dateString, format) {
  if (!dateString) return "";

  const [year, month, day] = dateString.slice(0, 10).split("-");

  if (format === "MM/DD/YYYY") {
    return `${month}/${day}/${year}`;
  }

  if (format === "YYYY-MM-DD") {
    return `${year}-${month}-${day}`;
  }

  return `${day}/${month}/${year}`;
}

function getMonthKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

function getMonthName(monthKey) {
  const [year, month] = monthKey.split("-");

  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    },
  );
}

// =========================
// CUSTOM DATE PICKER
// =========================

const DATE_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function PlannerDatePicker({ value, onChange, dateFormat }) {
  const [open, setOpen] = useState(false);

  const [viewDate, setViewDate] = useState(() => {
    const date = parseDate(value);

    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  const wrapperRef = useRef(null);

  const selectedDate = parseDate(value);
  const today = parseDate(getToday());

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

  function togglePicker() {
    if (!open) {
      setViewDate(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
      );
    }

    setOpen((previous) => !previous);
  }

  function changeMonth(amount) {
    setViewDate((previous) => {
      return new Date(previous.getFullYear(), previous.getMonth() + amount, 1);
    });
  }

  function chooseDate(day) {
    const chosenDate = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      day,
    );

    onChange(formatDateKey(chosenDate));
    setOpen(false);
  }

  function chooseToday() {
    onChange(getToday());

    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));

    setOpen(false);
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const mondayOffset = (firstDay + 6) % 7;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const previousMonthDays = new Date(year, month, 0).getDate();

  const calendarCells = [];

  for (let index = 0; index < mondayOffset; index++) {
    calendarCells.push({
      day: previousMonthDays - mondayOffset + index + 1,
      outside: true,
      key: `previous-${index}`,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push({
      day,
      outside: false,
      key: `day-${day}`,
    });
  }

  const remainingCells = 42 - calendarCells.length;

  for (let day = 1; day <= remainingCells; day++) {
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
    <div className="planner-date-picker" ref={wrapperRef}>
      <button
        type="button"
        className="planner-date-picker-trigger"
        onClick={togglePicker}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{displayDate(value, dateFormat)}</span>

        <CalendarDays size={18} />
      </button>

      {open && (
        <div
          className="planner-date-picker-popup"
          role="dialog"
          aria-label="Choose a date"
        >
          <div className="planner-date-picker-header">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={17} />
            </button>

            <strong>{monthLabel}</strong>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="planner-date-picker-weekdays">
            {DATE_WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="planner-date-picker-grid">
            {calendarCells.map((cell) => {
              const isSelected =
                !cell.outside &&
                year === selectedDate.getFullYear() &&
                month === selectedDate.getMonth() &&
                cell.day === selectedDate.getDate();

              const isToday =
                !cell.outside &&
                year === today.getFullYear() &&
                month === today.getMonth() &&
                cell.day === today.getDate();

              return (
                <button
                  type="button"
                  key={cell.key}
                  disabled={cell.outside}
                  className={`planner-date-picker-day ${
                    cell.outside ? "outside" : ""
                  } ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
                  onClick={() => chooseDate(cell.day)}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="planner-date-picker-footer">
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
// PLANNER PAGE
// =========================

function PlannerPage() {
  const [selectedDate, setSelectedDate] = useState(getToday);
  const [plan, setPlan] = useState("");

  // =========================
  // CACHED PLANS
  // =========================

  const {
    data: plans,
    setData: setPlans,
    loading,
    error: plansLoadError,
  } = useCachedFetch(
    "planner-plans",
    async () => {
      const response = await API.get("/planner/");

      return Array.isArray(response.data) ? response.data : [];
    },
    [],
  );

  // =========================
  // CACHED SETTINGS
  // =========================

  const { data: settings } = useCachedFetch(
    "planner-settings",
    async () => {
      const response = await API.get("/settings/");

      return {
        dateFormat: response.data?.date_format || "DD/MM/YYYY",
        weekStart: response.data?.week_start || "Monday",
        calendarView: response.data?.calendar_view || "Monthly",
      };
    },
    {
      dateFormat: "DD/MM/YYYY",
      weekStart: "Monday",
      calendarView: "Monthly",
    },
  );

  const [calendarView, setCalendarView] = useState("Monthly");

  const [displayMonth, setDisplayMonth] = useState(() => {
    const today = new Date();

    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isEditing, setIsEditing] = useState(true);
  const [alert, setAlert] = useState(null);

  // =========================
  // CUSTOM ALERT
  // =========================

  function showAlert(type, message, title) {
    setAlert({
      type,
      message,
      title,
    });
  }

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // SETTINGS VIEW
  // =========================

  useEffect(() => {
    if (settings?.calendarView) {
      setCalendarView(settings.calendarView);
    }
  }, [settings?.calendarView]);

  // =========================
  // CURRENT MONTH
  // =========================

  const currentMonthKey = getMonthKey(displayMonth);
  const monthHeading = getMonthName(currentMonthKey);

  // =========================
  // EXISTING PLAN
  // =========================

  const existingPlan = plans.find(
    (item) => item.plan_date?.slice(0, 10) === selectedDate,
  );

  // =========================
  // SYNC SELECTED PLAN
  // =========================

  useEffect(() => {
    if (loading) return;

    const selectedPlan = plans.find(
      (item) => item.plan_date?.slice(0, 10) === selectedDate,
    );

    setPlan(selectedPlan?.plan_text || "");
    setIsEditing(!selectedPlan);
  }, [loading, selectedDate, plans]);

  // =========================
  // MONTHLY PLAN HISTORY
  // =========================

  const monthlyPlans = useMemo(() => {
    return plans
      .filter((item) => item.plan_date?.slice(0, 7) === currentMonthKey)
      .sort((a, b) => {
        return a.plan_date.slice(0, 10).localeCompare(b.plan_date.slice(0, 10));
      });
  }, [plans, currentMonthKey]);

  // =========================
  // SELECT DATE
  // =========================

  function handleDateSelect(dateString) {
    setSelectedDate(dateString);

    const selectedPlan = plans.find(
      (item) => item.plan_date?.slice(0, 10) === dateString,
    );

    setPlan(selectedPlan?.plan_text || "");
    setIsEditing(!selectedPlan);
    setSaved(false);
    closeAlert();
  }

  // =========================
  // MONTH NAVIGATION
  // =========================

  function changeMonth(direction) {
    setDisplayMonth((previous) => {
      return new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1,
      );
    });
  }

  // =========================
  // CALENDAR NAVIGATION
  // =========================

  function navigateCalendar(direction) {
    if (calendarView === "Monthly") {
      changeMonth(direction);
    } else {
      const selected = parseDate(selectedDate);

      selected.setDate(selected.getDate() + direction * 7);

      const newDate = formatDateKey(selected);

      setDisplayMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));

      handleDateSelect(newDate);
    }
  }

  // =========================
  // THIS MONTH
  // =========================

  function goToToday() {
    const today = getToday();
    const date = parseDate(today);

    setDisplayMonth(new Date(date.getFullYear(), date.getMonth(), 1));

    handleDateSelect(today);
  }

  // =========================
  // CALENDAR VIEW
  // =========================

  function changeCalendarView(view) {
    setCalendarView(view);
  }

  // =========================
  // EDIT PLAN
  // =========================

  function editPlan() {
    setIsEditing(true);
    setSaved(false);
    closeAlert();
  }

  // =========================
  // CANCEL EDITING
  // =========================

  function cancelEditing() {
    if (existingPlan) {
      setPlan(existingPlan.plan_text || "");
      setIsEditing(false);
    } else {
      setPlan("");
      setIsEditing(true);
    }

    setSaved(false);
    closeAlert();
  }

  // =========================
  // SAVE OR UPDATE PLAN
  // =========================

  async function savePlan() {
    if (!plan.trim()) {
      showAlert(
        "error",
        "Please write something before saving your plan.",
        "Empty Plan",
      );
      setSaved(false);
      return;
    }

    try {
      setSaving(true);
      closeAlert();
      setSaved(false);

      let response;

      if (existingPlan) {
        response = await API.put(`/planner/${selectedDate}`, {
          plan_text: plan.trim(),
        });

        setPlans((previousPlans) =>
          previousPlans.map((item) =>
            item.plan_date?.slice(0, 10) === selectedDate
              ? response.data
              : item,
          ),
        );
      } else {
        response = await API.post("/planner/", {
          plan_date: selectedDate,
          plan_text: plan.trim(),
        });

        setPlans((previousPlans) => [...previousPlans, response.data]);
      }

      setPlan(response.data.plan_text);
      setIsEditing(false);
      setSaved(false);

      showAlert(
        "success",
        existingPlan
          ? "Your daily plan has been updated successfully."
          : "Your daily plan has been saved successfully.",
        existingPlan ? "Plan Updated" : "Plan Saved",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail ||
          "Unable to save your plan. Please try again.",
        "Save Failed",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // DELETE PLAN
  // =========================

  function deletePlan() {
    if (!existingPlan) return;

    showAlert(
      "confirm",
      `Are you sure you want to delete the plan for ${displayDate(
        selectedDate,
        settings.dateFormat,
      )}?`,
      "Delete Plan?",
    );

    setAlert((previous) => ({
      ...previous,
      onConfirm: confirmDeletePlan,
    }));
  }

  async function confirmDeletePlan() {
    closeAlert();

    try {
      setDeleting(true);

      await API.delete(`/planner/${selectedDate}`);

      setPlans((previousPlans) =>
        previousPlans.filter(
          (item) => item.plan_date?.slice(0, 10) !== selectedDate,
        ),
      );

      setPlan("");
      setIsEditing(true);
      setSaved(false);

      showAlert(
        "success",
        "Your daily plan has been deleted successfully.",
        "Plan Deleted",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail ||
          "Unable to delete your plan. Please try again.",
        "Delete Failed",
      );
    } finally {
      setDeleting(false);
    }
  }

  // =========================
  // WEEKDAYS
  // =========================

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const orderedWeekdays =
    settings.weekStart === "Monday"
      ? [...weekdays.slice(1), weekdays[0]]
      : weekdays;

  // =========================
  // MONTHLY CALENDAR DATES
  // =========================

  function getMonthlyDates() {
    const year = displayMonth.getFullYear();
    const month = displayMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const offset =
      settings.weekStart === "Monday" ? (firstDay + 6) % 7 : firstDay;

    const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - offset + 1;

      if (dayNumber < 1 || dayNumber > daysInMonth) {
        return null;
      }

      return formatDateKey(new Date(year, month, dayNumber));
    });
  }

  // =========================
  // WEEKLY CALENDAR DATES
  // =========================

  function getWeeklyDates() {
    const selected = parseDate(selectedDate);
    const day = selected.getDay();

    const offset = settings.weekStart === "Monday" ? (day + 6) % 7 : day;

    const weekStart = new Date(selected);

    weekStart.setDate(selected.getDate() - offset);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);

      date.setDate(weekStart.getDate() + index);

      return formatDateKey(date);
    });
  }

  const calendarDates =
    calendarView === "Monthly" ? getMonthlyDates() : getWeeklyDates();

  const displayedError = !loading ? plansLoadError : "";

  // =========================
  // UI
  // =========================

  return (
    <main className="main-content planner-page">
      {/* PAGE HEADING */}

      <div className="planner-title">
        <span className="card-subtitle">MAKE EVERY DAY COUNT</span>

        <h1>My Daily Planner</h1>

        <p>A little planning makes a beautiful difference.</p>
      </div>

      {/* =========================
          1. CALENDAR
      ========================= */}

      <section className="planner-calendar-card">
        <div className="planner-calendar-header">
          <div className="planner-calendar-heading">
            <div className="planner-heading-icon">
              <CalendarDays size={21} />
            </div>

            <div>
              <h3>Your Calendar</h3>
              <p>Choose a date to plan your day.</p>
            </div>
          </div>

          <div className="planner-view-switch">
            <button
              type="button"
              className={calendarView === "Monthly" ? "active" : ""}
              onClick={() => changeCalendarView("Monthly")}
            >
              Monthly
            </button>

            <button
              type="button"
              className={calendarView === "Weekly" ? "active" : ""}
              onClick={() => changeCalendarView("Weekly")}
            >
              Weekly
            </button>
          </div>
        </div>

        {/* CALENDAR NAVIGATION */}

        <div className="planner-calendar-navigation">
          <div className="planner-month-name">
            <h2>{monthHeading}</h2>
          </div>

          <div className="planner-navigation-buttons">
            <button
              type="button"
              className="planner-today-button"
              onClick={goToToday}
            >
              This Month
            </button>

            <button
              type="button"
              className="planner-arrow-button"
              onClick={() => navigateCalendar(-1)}
              aria-label="Previous"
            >
              <ChevronLeft size={19} />
            </button>

            <button
              type="button"
              className="planner-arrow-button"
              onClick={() => navigateCalendar(1)}
              aria-label="Next"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        {/* WEEKDAYS */}

        <div className="planner-weekdays">
          {orderedWeekdays.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* CALENDAR GRID */}

        <div
          className={`planner-calendar-grid ${
            calendarView === "Weekly" ? "weekly-grid" : ""
          }`}
        >
          {calendarDates.map((date, index) => {
            if (!date) {
              return (
                <div
                  key={`empty-${index}`}
                  className="planner-calendar-empty"
                />
              );
            }

            const dateObject = parseDate(date);

            const isToday = date === getToday();
            const isSelected = date === selectedDate;

            const hasPlan = plans.some(
              (item) => item.plan_date?.slice(0, 10) === date,
            );

            return (
              <button
                type="button"
                key={date}
                className={`planner-calendar-day ${
                  isSelected ? "selected" : ""
                } ${isToday ? "today" : ""} ${hasPlan ? "has-plan" : ""}`}
                onClick={() => handleDateSelect(date)}
              >
                <span className="planner-day-number">
                  {dateObject.getDate()}
                </span>

                {hasPlan && <span className="planner-day-indicator" />}
              </button>
            );
          })}
        </div>

        {/* CALENDAR LEGEND */}

        <div className="planner-calendar-legend">
          <span>
            <i className="legend-today" />
            Today
          </span>

          <span>
            <i className="legend-plan" />
            Saved plan
          </span>
        </div>
      </section>

      {/* =========================
          2. PLAN YOUR DAY
      ========================= */}

      <section className="planner-card">
        <div className="planner-card-heading">
          <div className="planner-heading-icon">
            <NotebookPen size={20} />
          </div>

          <div>
            <h3>Plan Your Day</h3>

            <p>{displayDate(selectedDate, settings.dateFormat)}</p>
          </div>
        </div>

        <label className="planner-label">
          <Calendar size={16} />
          Selected Date
        </label>

        <PlannerDatePicker
          value={selectedDate}
          dateFormat={settings.dateFormat}
          onChange={(date) => {
            const parsed = parseDate(date);

            setDisplayMonth(
              new Date(parsed.getFullYear(), parsed.getMonth(), 1),
            );

            handleDateSelect(date);
          }}
        />

        <label className="planner-label">Your Daily Plan</label>

        <textarea
          className="planner-textarea"
          placeholder="Write your plans, goals and little reminders here..."
          value={plan}
          onChange={(e) => {
            setPlan(e.target.value);
            setSaved(false);
            closeAlert();
          }}
          disabled={loading || (!isEditing && !!existingPlan)}
          readOnly={!isEditing && !!existingPlan}
        />

        {loading && (
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        )}

        {displayedError && <p className="auth-error">{displayedError}</p>}

        {/* FORM BUTTONS */}

        <div className="planner-footer">
          {existingPlan && !isEditing ? (
            <button
              type="button"
              className="planner-save-button"
              onClick={editPlan}
            >
              <Pencil size={16} />
              Edit Plan
            </button>
          ) : (
            <button
              type="button"
              className="planner-save-button"
              onClick={savePlan}
              disabled={loading || saving || deleting}
            >
              <Save size={16} />

              {saving
                ? "Saving..."
                : existingPlan
                  ? "Update Plan"
                  : "Save My Plan"}
            </button>
          )}

          {existingPlan && isEditing && (
            <button
              type="button"
              className="planner-cancel-button"
              onClick={cancelEditing}
              disabled={saving || deleting}
            >
              <X size={16} />
              Cancel
            </button>
          )}

          {existingPlan && (
            <button
              type="button"
              className="planner-delete-button"
              onClick={deletePlan}
              disabled={deleting || saving}
            >
              <Trash2 size={16} />

              {deleting ? "Deleting..." : "Delete Plan"}
            </button>
          )}

          {saved && (
            <span className="planner-saved-message">
              Plan saved successfully!
            </span>
          )}
        </div>
      </section>

      {/* =========================
          3. MONTHLY PLAN HISTORY
      ========================= */}

      <section className="planner-history-card">
        <div className="planner-history-heading">
          <div className="planner-heading-icon">
            <BookOpen size={21} />
          </div>

          <div>
            <h3>Monthly Plan History</h3>
            <p>Your saved plans for {monthHeading}.</p>
          </div>
        </div>

        {/* HISTORY MONTH NAVIGATION */}

        <div className="planner-history-navigation">
          <div className="planner-history-month-box">
            <button
              type="button"
              className="planner-history-arrow"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={19} />
            </button>

            <h3>{monthHeading}</h3>

            <button
              type="button"
              className="planner-history-arrow"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={19} />
            </button>

            <button
              type="button"
              className="planner-history-today-button"
              onClick={goToToday}
            >
              This Month
            </button>
          </div>
        </div>

        {/* MONTH SUMMARY */}

        <div className="planner-history-summary">
          <div className="planner-history-summary-icon">
            <ClipboardList size={22} />
          </div>

          <div>
            <span>Total Plans</span>
            <h2>{monthlyPlans.length}</h2>
          </div>

          <p>{monthHeading}</p>
        </div>

        {/* MONTHLY PLANS */}

        {loading ? (
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        ) : monthlyPlans.length === 0 ? (
          <div className="planner-history-empty">
            <NotebookPen size={25} />

            <h4>No plans for {monthHeading}</h4>

            <p>Your saved daily plans will appear here.</p>
          </div>
        ) : (
          <div className="planner-history-list">
            {monthlyPlans.map((item) => {
              const itemDate = item.plan_date.slice(0, 10);

              return (
                <div className="planner-history-item" key={item.id}>
                  <div className="planner-history-date">
                    <CalendarDays size={17} />

                    <span>{displayDate(itemDate, settings.dateFormat)}</span>
                  </div>

                  <div className="planner-history-content">
                    <p>{item.plan_text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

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
    </main>
  );
}

export default PlannerPage;
