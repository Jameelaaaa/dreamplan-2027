// import { useCallback, useEffect, useMemo, useState } from "react";

// import {
//   BookHeart,
//   Plus,
//   Save,
//   Trash2,
//   CalendarDays,
//   NotebookPen,
//   Pencil,
//   X,
//   ChevronLeft,
//   ChevronRight,
// } from "lucide-react";

// import API from "../api/axios";
// import { useCachedFetch } from "../hooks/useCachedFetch";
// import "./JournalPage.css";

// function getToday() {
//   const today = new Date();

//   const year = today.getFullYear();
//   const month = String(today.getMonth() + 1).padStart(2, "0");
//   const day = String(today.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// }

// function getCurrentMonth() {
//   return getToday().slice(0, 7);
// }

// function formatDate(date, dateFormat) {
//   if (!date) return "";

//   const [year, month, day] = date.slice(0, 10).split("-");

//   if (!year || !month || !day) return date;

//   switch (dateFormat) {
//     case "DD/MM/YYYY":
//       return `${day}/${month}/${year}`;

//     case "MM/DD/YYYY":
//       return `${month}/${day}/${year}`;

//     case "YYYY-MM-DD":
//     default:
//       return `${year}-${month}-${day}`;
//   }
// }

// function formatCalendarMonth(year, month) {
//   return new Date(year, month, 1).toLocaleDateString("en-IN", {
//     month: "long",
//     year: "numeric",
//   });
// }

// /* =========================
//    Custom Entry Date Picker
// ========================= */

// function EntryDatePicker({ value, onChange }) {
//   const [open, setOpen] = useState(false);

//   const [viewDate, setViewDate] = useState(() => {
//     const [year, month] = value.split("-").map(Number);
//     return new Date(year, month - 1, 1);
//   });

//   useEffect(() => {
//     if (!open) return;

//     function handleOutsideClick(event) {
//       if (!event.target.closest(".journal-date-picker")) {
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

//   const selectedDate = value ? new Date(`${value}T00:00:00`) : new Date();

//   const year = viewDate.getFullYear();
//   const month = viewDate.getMonth();

//   const firstDay = new Date(year, month, 1).getDay();
//   const daysInMonth = new Date(year, month + 1, 0).getDate();

//   const days = Array.from({ length: firstDay }, () => null);

//   for (let day = 1; day <= daysInMonth; day++) {
//     days.push(day);
//   }

//   function changeMonth(direction) {
//     setViewDate(new Date(year, month + direction, 1));
//   }

//   function selectDate(day) {
//     const selected = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

//     onChange(selected);
//     setOpen(false);
//   }

//   function openCalendar() {
//     const [selectedYear, selectedMonth] = value.split("-").map(Number);

//     setViewDate(new Date(selectedYear, selectedMonth - 1, 1));
//     setOpen((previous) => !previous);
//   }

//   function selectToday() {
//     const today = getToday();
//     onChange(today);

//     const [todayYear, todayMonth] = today.split("-").map(Number);

//     setViewDate(new Date(todayYear, todayMonth - 1, 1));
//     setOpen(false);
//   }

//   return (
//     <div className="journal-date-picker">
//       <div className="journal-date-input-wrap">
//         <input
//           type="text"
//           className="journal-input journal-date-input"
//           value={formatDate(value, "DD/MM/YYYY")}
//           readOnly
//           onClick={openCalendar}
//           aria-label="Selected entry date"
//         />

//         <button
//           type="button"
//           className={`journal-date-trigger ${open ? "active" : ""}`}
//           onClick={openCalendar}
//           aria-label="Open calendar"
//           aria-expanded={open}
//         >
//           <CalendarDays size={18} />
//         </button>
//       </div>

//       {open && (
//         <div className="journal-calendar-popup">
//           <div className="journal-calendar-header">
//             <button
//               type="button"
//               onClick={() => changeMonth(-1)}
//               aria-label="Previous month"
//             >
//               <ChevronLeft size={18} />
//             </button>

//             <strong>{formatCalendarMonth(year, month)}</strong>

//             <button
//               type="button"
//               onClick={() => changeMonth(1)}
//               aria-label="Next month"
//             >
//               <ChevronRight size={18} />
//             </button>
//           </div>

//           <div className="journal-calendar-weekdays">
//             {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
//               <span key={day}>{day}</span>
//             ))}
//           </div>

//           <div className="journal-calendar-grid">
//             {days.map((day, index) => {
//               if (!day) {
//                 return (
//                   <span
//                     className="journal-calendar-blank"
//                     key={`blank-${index}`}
//                   />
//                 );
//               }

//               const isSelected =
//                 selectedDate.getFullYear() === year &&
//                 selectedDate.getMonth() === month &&
//                 selectedDate.getDate() === day;

//               const today = getToday().split("-").map(Number);

//               const isToday =
//                 today[0] === year && today[1] === month + 1 && today[2] === day;

//               return (
//                 <button
//                   type="button"
//                   key={day}
//                   className={`journal-calendar-day ${
//                     isSelected ? "selected" : ""
//                   } ${isToday ? "today" : ""}`}
//                   onClick={() => selectDate(day)}
//                 >
//                   {day}
//                 </button>
//               );
//             })}
//           </div>

//           <div className="journal-calendar-footer">
//             <button type="button" onClick={selectToday}>
//               Today
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// /* =========================
//    Journal Page
// ========================= */

// function JournalPage() {
//   const [title, setTitle] = useState("");
//   const [content, setContent] = useState("");
//   const [selectedDate, setSelectedDate] = useState(getToday());

//   const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

//   const [editingId, setEditingId] = useState(null);

//   const [saving, setSaving] = useState(false);

//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");

//   const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

//   /* =========================
//      Cached Journal Fetch
//   ========================= */

//   const fetchJournal = useCallback(async () => {
//     const response = await API.get("/journal/");

//     if (!Array.isArray(response.data)) {
//       throw new Error("Journal API returned an unexpected response.");
//     }

//     return response.data;
//   }, []);

//   const {
//     data: entries,
//     setData: setEntries,
//     loading,
//     error: loadingError,
//     refresh,
//   } = useCachedFetch("journal", fetchJournal, []);

//   /* =========================
//      Settings Fetch
//   ========================= */

//   useEffect(() => {
//     let active = true;

//     async function fetchSettings() {
//       try {
//         const response = await API.get("/settings/");

//         if (active) {
//           setDateFormat(response.data?.date_format || "DD/MM/YYYY");
//         }
//       } catch (err) {
//         console.error("Journal settings loading error:", err);
//       }
//     }

//     fetchSettings();

//     return () => {
//       active = false;
//     };
//   }, []);

//   /* =========================
//      Automatic Month Update
//   ========================= */

//   useEffect(() => {
//     let lastCurrentMonth = getCurrentMonth();

//     function checkCurrentMonth() {
//       const currentMonth = getCurrentMonth();

//       if (currentMonth !== lastCurrentMonth) {
//         setSelectedMonth((previousMonth) =>
//           previousMonth === lastCurrentMonth ? currentMonth : previousMonth,
//         );

//         lastCurrentMonth = currentMonth;
//       }
//     }

//     const interval = setInterval(checkCurrentMonth, 60000);

//     function handleVisibilityChange() {
//       if (document.visibilityState === "visible") {
//         checkCurrentMonth();
//       }
//     }

//     document.addEventListener("visibilitychange", handleVisibilityChange);

//     return () => {
//       clearInterval(interval);
//       document.removeEventListener("visibilitychange", handleVisibilityChange);
//     };
//   }, []);

//   /* =========================
//      Filter Entries by Month
//   ========================= */

//   const filteredEntries = useMemo(() => {
//     return entries.filter(
//       (entry) => entry.entry_date?.slice(0, 7) === selectedMonth,
//     );
//   }, [entries, selectedMonth]);

//   const formattedMonth = useMemo(() => {
//     const [year, month] = selectedMonth.split("-");

//     const monthDate = new Date(Number(year), Number(month) - 1, 1);

//     return monthDate.toLocaleDateString("en-IN", {
//       month: "long",
//       year: "numeric",
//     });
//   }, [selectedMonth]);

//   /* =========================
//      Month Navigation
//   ========================= */

//   function changeMonth(direction) {
//     const [year, month] = selectedMonth.split("-").map(Number);

//     const newDate = new Date(year, month - 1 + direction, 1);

//     const newYear = newDate.getFullYear();
//     const newMonth = String(newDate.getMonth() + 1).padStart(2, "0");

//     setSelectedMonth(`${newYear}-${newMonth}`);
//   }

//   function goToThisMonth() {
//     setSelectedMonth(getCurrentMonth());
//   }

//   /* =========================
//      Clear Form
//   ========================= */

//   function clearForm() {
//     setTitle("");
//     setContent("");
//     setSelectedDate(getToday());
//     setEditingId(null);
//     setMessage("");
//     setError("");
//   }

//   /* =========================
//      Save / Update Entry
//   ========================= */

//   async function saveEntry() {
//     if (!title.trim() || !content.trim()) {
//       setError("Please enter both title and thoughts.");
//       setMessage("");
//       return;
//     }

//     if (!selectedDate) {
//       setError("Please select an entry date.");
//       return;
//     }

//     try {
//       setSaving(true);
//       setError("");
//       setMessage("");

//       const entryData = {
//         title: title.trim(),
//         content: content.trim(),
//         entry_date: selectedDate,
//       };

//       if (editingId !== null) {
//         await API.put(`/journal/${editingId}`, entryData);
//         setMessage("Journal entry updated successfully.");
//       } else {
//         await API.post("/journal/", entryData);
//         setMessage("Journal entry saved successfully.");
//       }

//       setSelectedMonth(selectedDate.slice(0, 7));

//       // Fetch fresh entries and update shared cache.
//       await refresh();

//       setTitle("");
//       setContent("");
//       setSelectedDate(getToday());
//       setEditingId(null);
//     } catch (err) {
//       console.error("Journal saving error:", err);

//       setError(
//         err.response?.data?.detail ||
//           err.message ||
//           "Unable to save journal entry.",
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   /* =========================
//      Edit Entry
//   ========================= */

//   function editEntry(entry) {
//     setEditingId(entry.id);
//     setTitle(entry.title);
//     setContent(entry.content);
//     setSelectedDate(entry.entry_date.slice(0, 10));

//     setSelectedMonth(entry.entry_date.slice(0, 7));

//     setMessage("");
//     setError("");

//     window.scrollTo({
//       top: 0,
//       behavior: "smooth",
//     });
//   }

//   /* =========================
//      Delete Entry
//   ========================= */

//   async function deleteEntry(id) {
//     const confirmed = window.confirm(
//       "Are you sure you want to delete this journal entry?",
//     );

//     if (!confirmed) return;

//     try {
//       setError("");
//       setMessage("");

//       await API.delete(`/journal/${id}`);

//       // Update cache immediately without waiting for another fetch.
//       setEntries((previousEntries) =>
//         previousEntries.filter((entry) => entry.id !== id),
//       );

//       if (editingId === id) {
//         clearForm();
//       }

//       setMessage("Journal entry deleted successfully.");
//     } catch (err) {
//       console.error("Journal deletion error:", err);

//       setError(
//         err.response?.data?.detail ||
//           err.message ||
//           "Unable to delete journal entry.",
//       );
//     }
//   }

//   /* =========================
//      Page UI
//   ========================= */

//   return (
//     <main className="main-content journal-page">
//       <div className="journal-title">
//         <span className="card-subtitle">YOUR THOUGHTS MATTER</span>

//         <h1>My Personal Journal</h1>

//         <p>A quiet little space to write, reflect and grow.</p>
//       </div>

//       <section className="journal-card">
//         <div className="journal-heading">
//           <NotebookPen size={21} />

//           <div>
//             <h3>
//               {editingId !== null ? "Edit Your Story" : "Write Your Story"}
//             </h3>

//             <p>Capture your thoughts and memories.</p>
//           </div>
//         </div>

//         <label className="journal-label">Entry Title</label>

//         <input
//           type="text"
//           className="journal-input"
//           placeholder="Give your day a title..."
//           value={title}
//           onChange={(e) => setTitle(e.target.value)}
//         />

//         <label className="journal-label">
//           <CalendarDays className="journal-date-label-icon" size={18} />
//           Entry Date
//         </label>

//         <EntryDatePicker value={selectedDate} onChange={setSelectedDate} />

//         <label className="journal-label">Your Thoughts</label>

//         <textarea
//           className="journal-textarea"
//           placeholder="Dear diary, today I feel..."
//           value={content}
//           onChange={(e) => setContent(e.target.value)}
//         />

//         {message && <p className="journal-success">{message}</p>}

//         {error && <p className="journal-error">{error}</p>}

//         <div className="journal-form-buttons">
//           <button
//             className="journal-save-button"
//             onClick={saveEntry}
//             disabled={saving}
//           >
//             {editingId !== null ? (
//               <>
//                 <Save size={16} />
//                 {saving ? "Updating..." : "Update Entry"}
//               </>
//             ) : (
//               <>
//                 <Plus size={16} />
//                 <Save size={16} />
//                 {saving ? "Saving..." : "Save Journal Entry"}
//               </>
//             )}
//           </button>

//           {editingId !== null && (
//             <button
//               className="journal-cancel-button"
//               onClick={clearForm}
//               disabled={saving}
//             >
//               <X size={16} />
//               Cancel
//             </button>
//           )}
//         </div>
//       </section>

//       <section className="journal-entries-section">
//         <div className="journal-entries-heading">
//           <BookHeart size={20} />
//           <h3>My Previous Entries</h3>
//         </div>

//         <div className="journal-month-controls">
//           <div className="journal-month-selector">
//             <button
//               type="button"
//               className="journal-month-arrow"
//               onClick={() => changeMonth(-1)}
//               aria-label="Previous month"
//             >
//               <ChevronLeft size={19} />
//             </button>

//             <div className="journal-month-display">
//               <CalendarDays size={17} />

//               <span>{formattedMonth}</span>

//               <input
//                 type="month"
//                 value={selectedMonth}
//                 onChange={(e) => {
//                   if (e.target.value) {
//                     setSelectedMonth(e.target.value);
//                   }
//                 }}
//                 aria-label="Select journal month"
//               />
//             </div>

//             <button
//               type="button"
//               className="journal-month-arrow"
//               onClick={() => changeMonth(1)}
//               aria-label="Next month"
//             >
//               <ChevronRight size={19} />
//             </button>
//           </div>

//           <button
//             type="button"
//             className="journal-this-month-button"
//             onClick={goToThisMonth}
//           >
//             This Month
//           </button>
//         </div>

//         <p className="journal-month-count">
//           {filteredEntries.length}{" "}
//           {filteredEntries.length === 1 ? "entry" : "entries"} in{" "}
//           {formattedMonth}
//         </p>

//         {loading ? (
//           <div className="page-loader-wrapper">
//             <span className="page-loader"></span>
//           </div>
//         ) : loadingError ? (
//           <div className="journal-empty">
//             Unable to load journal entries.
//             <br />
//             {loadingError}
//           </div>
//         ) : filteredEntries.length === 0 ? (
//           <div className="journal-empty">
//             No journal entries found for {formattedMonth}.
//             <br />
//             Your memories from other months are still saved.
//           </div>
//         ) : (
//           <div className="journal-entries">
//             {filteredEntries.map((entry) => (
//               <div className="journal-entry" key={entry.id}>
//                 <div className="journal-entry-top">
//                   <div>
//                     <h4>{entry.title}</h4>

//                     <span>{formatDate(entry.entry_date, dateFormat)}</span>
//                   </div>

//                   <div className="journal-entry-actions">
//                     <button
//                       className="journal-edit-button"
//                       onClick={() => editEntry(entry)}
//                       title="Edit entry"
//                     >
//                       <Pencil size={16} />
//                     </button>

//                     <button
//                       className="journal-delete-button"
//                       onClick={() => deleteEntry(entry.id)}
//                       title="Delete entry"
//                     >
//                       <Trash2 size={16} />
//                     </button>
//                   </div>
//                 </div>

//                 <p>{entry.content}</p>
//               </div>
//             ))}
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }

// export default JournalPage;

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  BookHeart,
  Plus,
  Save,
  Trash2,
  CalendarDays,
  NotebookPen,
  Pencil,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import CustomAlert from "../components/CustomAlert";

import "./JournalPage.css";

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

function getCurrentMonth() {
  return getToday().slice(0, 7);
}

function formatDate(date, dateFormat) {
  if (!date) return "";

  const [year, month, day] = date.slice(0, 10).split("-");

  if (!year || !month || !day) return date;

  switch (dateFormat) {
    case "DD/MM/YYYY":
      return `${day}/${month}/${year}`;

    case "MM/DD/YYYY":
      return `${month}/${day}/${year}`;

    case "YYYY-MM-DD":
    default:
      return `${year}-${month}-${day}`;
  }
}

function formatCalendarMonth(year, month) {
  return new Date(year, month, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

// =========================
// CUSTOM ENTRY DATE PICKER
// =========================

function EntryDatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);

  const [viewDate, setViewDate] = useState(() => {
    const [year, month] = value.split("-").map(Number);
    return new Date(year, month - 1, 1);
  });

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event) {
      if (!event.target.closest(".journal-date-picker")) {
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

  const selectedDate = value ? new Date(`${value}T00:00:00`) : new Date();

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = Array.from({ length: firstDay }, () => null);

  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }

  function changeMonth(direction) {
    setViewDate(new Date(year, month + direction, 1));
  }

  function selectDate(day) {
    const selected = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    onChange(selected);
    setOpen(false);
  }

  function openCalendar() {
    const [selectedYear, selectedMonth] = value.split("-").map(Number);

    setViewDate(new Date(selectedYear, selectedMonth - 1, 1));
    setOpen((previous) => !previous);
  }

  function selectToday() {
    const today = getToday();
    onChange(today);

    const [todayYear, todayMonth] = today.split("-").map(Number);

    setViewDate(new Date(todayYear, todayMonth - 1, 1));
    setOpen(false);
  }

  return (
    <div className="journal-date-picker">
      <div className="journal-date-input-wrap">
        <input
          type="text"
          className="journal-input journal-date-input"
          value={formatDate(value, "DD/MM/YYYY")}
          readOnly
          onClick={openCalendar}
          aria-label="Selected entry date"
        />

        <button
          type="button"
          className={`journal-date-trigger ${open ? "active" : ""}`}
          onClick={openCalendar}
          aria-label="Open calendar"
          aria-expanded={open}
        >
          <CalendarDays size={18} />
        </button>
      </div>

      {open && (
        <div className="journal-calendar-popup">
          <div className="journal-calendar-header">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={18} />
            </button>

            <strong>{formatCalendarMonth(year, month)}</strong>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="journal-calendar-weekdays">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="journal-calendar-grid">
            {days.map((day, index) => {
              if (!day) {
                return (
                  <span
                    className="journal-calendar-blank"
                    key={`blank-${index}`}
                  />
                );
              }

              const isSelected =
                selectedDate.getFullYear() === year &&
                selectedDate.getMonth() === month &&
                selectedDate.getDate() === day;

              const today = getToday().split("-").map(Number);

              const isToday =
                today[0] === year && today[1] === month + 1 && today[2] === day;

              return (
                <button
                  type="button"
                  key={day}
                  className={`journal-calendar-day ${
                    isSelected ? "selected" : ""
                  } ${isToday ? "today" : ""}`}
                  onClick={() => selectDate(day)}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="journal-calendar-footer">
            <button type="button" onClick={selectToday}>
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================
// JOURNAL PAGE
// =========================

function JournalPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedDate, setSelectedDate] = useState(getToday());

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const [editingId, setEditingId] = useState(null);

  const [saving, setSaving] = useState(false);

  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

  // =========================
  // CUSTOM ALERT
  // =========================

  const [alert, setAlert] = useState(null);

  function showAlert(type, message, title = "") {
    setAlert({ type, message, title });
  }

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // CACHED JOURNAL FETCH
  // =========================

  const fetchJournal = useCallback(async () => {
    const response = await API.get("/journal/");

    if (!Array.isArray(response.data)) {
      throw new Error("Journal API returned an unexpected response.");
    }

    return response.data;
  }, []);

  const {
    data: entries,
    setData: setEntries,
    loading,
    error: loadingError,
    refresh,
  } = useCachedFetch("journal", fetchJournal, []);

  // =========================
  // SETTINGS FETCH
  // =========================

  useEffect(() => {
    let active = true;

    async function fetchSettings() {
      try {
        const response = await API.get("/settings/");

        if (active) {
          setDateFormat(response.data?.date_format || "DD/MM/YYYY");
        }
      } catch (err) {
        console.error("Journal settings loading error:", err);
      }
    }

    fetchSettings();

    return () => {
      active = false;
    };
  }, []);

  // =========================
  // AUTOMATIC MONTH UPDATE
  // =========================

  useEffect(() => {
    let lastCurrentMonth = getCurrentMonth();

    function checkCurrentMonth() {
      const currentMonth = getCurrentMonth();

      if (currentMonth !== lastCurrentMonth) {
        setSelectedMonth((previousMonth) =>
          previousMonth === lastCurrentMonth ? currentMonth : previousMonth,
        );

        lastCurrentMonth = currentMonth;
      }
    }

    const interval = setInterval(checkCurrentMonth, 60000);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        checkCurrentMonth();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // =========================
  // FILTER ENTRIES BY MONTH
  // =========================

  const filteredEntries = useMemo(() => {
    return entries.filter(
      (entry) => entry.entry_date?.slice(0, 7) === selectedMonth,
    );
  }, [entries, selectedMonth]);

  const formattedMonth = useMemo(() => {
    const [year, month] = selectedMonth.split("-");

    const monthDate = new Date(Number(year), Number(month) - 1, 1);

    return monthDate.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }, [selectedMonth]);

  // =========================
  // MONTH NAVIGATION
  // =========================

  function changeMonth(direction) {
    const [year, month] = selectedMonth.split("-").map(Number);

    const newDate = new Date(year, month - 1 + direction, 1);

    const newYear = newDate.getFullYear();
    const newMonth = String(newDate.getMonth() + 1).padStart(2, "0");

    setSelectedMonth(`${newYear}-${newMonth}`);
  }

  function goToThisMonth() {
    setSelectedMonth(getCurrentMonth());
  }

  // =========================
  // CLEAR FORM
  // =========================

  function clearForm() {
    setTitle("");
    setContent("");
    setSelectedDate(getToday());
    setEditingId(null);
  }

  // =========================
  // SAVE / UPDATE ENTRY
  // =========================

  async function saveEntry() {
    if (!title.trim() || !content.trim()) {
      showAlert("error", "Please enter both title and thoughts.");
      return;
    }

    if (!selectedDate) {
      showAlert("error", "Please select an entry date.");
      return;
    }

    if (saving) return;

    try {
      setSaving(true);

      const entryData = {
        title: title.trim(),
        content: content.trim(),
        entry_date: selectedDate,
      };

      if (editingId !== null) {
        await API.put(`/journal/${editingId}`, entryData);
      } else {
        await API.post("/journal/", entryData);
      }

      setSelectedMonth(selectedDate.slice(0, 7));

      // Fetch fresh entries and update shared cache.
      await refresh();

      setTitle("");
      setContent("");
      setSelectedDate(getToday());
      setEditingId(null);

      showAlert(
        "success",
        editingId !== null
          ? "Journal entry updated successfully."
          : "Journal entry saved successfully.",
      );
    } catch (err) {
      console.error("Journal saving error:", err);

      showAlert(
        "error",
        err.response?.data?.detail ||
          err.message ||
          "Unable to save journal entry.",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // EDIT ENTRY
  // =========================

  function editEntry(entry) {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setSelectedDate(entry.entry_date.slice(0, 10));

    setSelectedMonth(entry.entry_date.slice(0, 7));

    closeAlert();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =========================
  // DELETE ENTRY
  // =========================

  function deleteEntry(id) {
    if (saving) return;

    setAlert({
      type: "confirm",
      title: "Delete Journal Entry?",
      message: "Are you sure you want to delete this journal entry?",
      onConfirm: () => confirmDeleteEntry(id),
    });
  }

  async function confirmDeleteEntry(id) {
    closeAlert();

    try {
      setSaving(true);

      await API.delete(`/journal/${id}`);

      // Update cache immediately without waiting for another fetch.
      setEntries((previousEntries) =>
        previousEntries.filter((entry) => entry.id !== id),
      );

      if (editingId === id) {
        clearForm();
      }

      showAlert("success", "Journal entry deleted successfully.");
    } catch (err) {
      console.error("Journal deletion error:", err);

      showAlert(
        "error",
        err.response?.data?.detail ||
          err.message ||
          "Unable to delete journal entry.",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // PAGE UI
  // =========================

  return (
    <main className="main-content journal-page">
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

      <div className="journal-title">
        <span className="card-subtitle">YOUR THOUGHTS MATTER</span>

        <h1>My Personal Journal</h1>

        <p>A quiet little space to write, reflect and grow.</p>
      </div>

      <section className="journal-card">
        <div className="journal-heading">
          <NotebookPen size={21} />

          <div>
            <h3>
              {editingId !== null ? "Edit Your Story" : "Write Your Story"}
            </h3>

            <p>Capture your thoughts and memories.</p>
          </div>
        </div>

        <label className="journal-label">Entry Title</label>

        <input
          type="text"
          className="journal-input"
          placeholder="Give your day a title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label className="journal-label">
          <CalendarDays className="journal-date-label-icon" size={18} />
          Entry Date
        </label>

        <EntryDatePicker value={selectedDate} onChange={setSelectedDate} />

        <label className="journal-label">Your Thoughts</label>

        <textarea
          className="journal-textarea"
          placeholder="Dear diary, today I feel..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="journal-form-buttons">
          <button
            className="journal-save-button"
            onClick={saveEntry}
            disabled={saving}
          >
            {editingId !== null ? (
              <>
                <Save size={16} />
                {saving ? "Updating..." : "Update Entry"}
              </>
            ) : (
              <>
                <Plus size={16} />
                <Save size={16} />
                {saving ? "Saving..." : "Save Journal Entry"}
              </>
            )}
          </button>

          {editingId !== null && (
            <button
              className="journal-cancel-button"
              onClick={clearForm}
              disabled={saving}
            >
              <X size={16} />
              Cancel
            </button>
          )}
        </div>
      </section>

      <section className="journal-entries-section">
        <div className="journal-entries-heading">
          <BookHeart size={20} />
          <h3>My Previous Entries</h3>
        </div>

        <div className="journal-month-controls">
          <div className="journal-month-selector">
            <button
              type="button"
              className="journal-month-arrow"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={19} />
            </button>

            <div className="journal-month-display">
              <CalendarDays size={17} />

              <span>{formattedMonth}</span>

              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedMonth(e.target.value);
                  }
                }}
                aria-label="Select journal month"
              />
            </div>

            <button
              type="button"
              className="journal-month-arrow"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={19} />
            </button>
          </div>

          <button
            type="button"
            className="journal-this-month-button"
            onClick={goToThisMonth}
          >
            This Month
          </button>
        </div>

        <p className="journal-month-count">
          {filteredEntries.length}{" "}
          {filteredEntries.length === 1 ? "entry" : "entries"} in{" "}
          {formattedMonth}
        </p>

        {loading ? (
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        ) : loadingError ? (
          <div className="journal-empty">
            Unable to load journal entries.
            <br />
            {loadingError}
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="journal-empty">
            No journal entries found for {formattedMonth}.
            <br />
            Your memories from other months are still saved.
          </div>
        ) : (
          <div className="journal-entries">
            {filteredEntries.map((entry) => (
              <div className="journal-entry" key={entry.id}>
                <div className="journal-entry-top">
                  <div>
                    <h4>{entry.title}</h4>

                    <span>{formatDate(entry.entry_date, dateFormat)}</span>
                  </div>

                  <div className="journal-entry-actions">
                    <button
                      className="journal-edit-button"
                      onClick={() => editEntry(entry)}
                      title="Edit entry"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="journal-delete-button"
                      onClick={() => deleteEntry(entry.id)}
                      title="Delete entry"
                      disabled={saving}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <p>{entry.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default JournalPage;
