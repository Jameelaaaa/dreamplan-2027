// import { useState, useEffect, useMemo } from "react";

// import {
//   ListTodo,
//   Plus,
//   Trash2,
//   Check,
//   ChevronLeft,
//   ChevronRight,
//   CalendarDays,
//   ClipboardList,
//   CircleCheck,
//   Clock,
// } from "lucide-react";

// import API from "../api/axios";
// import { saveNotificationCache } from "../utils/notificationSync";

// import "./TodoPage.css";

// // =========================
// // DATE HELPERS
// // =========================

// function getTodayDate() {
//   const today = new Date();

//   const year = today.getFullYear();
//   const month = String(today.getMonth() + 1).padStart(2, "0");
//   const day = String(today.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// }

// function getCurrentMonth() {
//   return getTodayDate().slice(0, 7);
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

// function formatDate(dateString, format) {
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

// // =========================
// // TODO PAGE
// // =========================

// function TodoPage() {
//   const [tasks, setTasks] = useState([]);

//   const [newTask, setNewTask] = useState("");
//   const [dueDate, setDueDate] = useState(getTodayDate());
//   const [priority, setPriority] = useState("Medium");

//   const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);

//   const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

//   const [loading, setLoading] = useState(true);
//   const [adding, setAdding] = useState(false);
//   const [error, setError] = useState("");

//   // =========================
//   // LOAD USER SETTINGS
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     async function fetchSettings() {
//       try {
//         const response = await API.get("/settings/");

//         if (isActive) {
//           setDateFormat(response.data?.date_format || "DD/MM/YYYY");
//         }
//       } catch (err) {
//         console.error("Unable to load settings:", err);
//       }
//     }

//     fetchSettings();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // =========================
//   // LOAD TASKS FROM NEONDB
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     async function fetchTasks() {
//       try {
//         const response = await API.get("/todos/");

//         const loadedTasks = Array.isArray(response.data) ? response.data : [];

//         if (isActive) {
//           setTasks(loadedTasks);

//           // Update notification cache
//           saveNotificationCache({
//             tasks: loadedTasks,
//           });
//         }
//       } catch (err) {
//         if (isActive) {
//           setError(
//             err.response?.data?.detail ||
//               "Unable to load tasks. Please log in again.",
//           );
//         }
//       } finally {
//         if (isActive) {
//           setLoading(false);
//         }
//       }
//     }

//     fetchTasks();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // =========================
//   // MONTHLY TASKS
//   // =========================

//   const monthlyTasks = useMemo(() => {
//     return tasks
//       .filter((task) => task.due_date?.slice(0, 7) === selectedMonth)
//       .sort((a, b) => a.due_date.localeCompare(b.due_date));
//   }, [tasks, selectedMonth]);

//   // =========================
//   // MONTHLY COUNTS
//   // =========================

//   const completedTasks = monthlyTasks.filter(
//     (task) => task.is_completed,
//   ).length;

//   const pendingTasks = monthlyTasks.length - completedTasks;

//   const completionPercentage =
//     monthlyTasks.length > 0
//       ? Math.round((completedTasks / monthlyTasks.length) * 100)
//       : 0;

//   // =========================
//   // MONTH NAVIGATION
//   // =========================

//   function changeMonth(direction) {
//     const [year, month] = selectedMonth.split("-").map(Number);

//     const newDate = new Date(year, month - 1 + direction, 1);

//     const newYear = newDate.getFullYear();
//     const newMonth = String(newDate.getMonth() + 1).padStart(2, "0");

//     setSelectedMonth(`${newYear}-${newMonth}`);
//   }

//   // =========================
//   // THIS MONTH
//   // =========================

//   function goToThisMonth() {
//     setSelectedMonth(getCurrentMonth());
//   }

//   // =========================
//   // ADD NEW TASK
//   // =========================

//   async function addTask() {
//     if (!newTask.trim()) {
//       setError("Please enter a task name.");
//       return;
//     }

//     if (!dueDate) {
//       setError("Please select a due date.");
//       return;
//     }

//     try {
//       setAdding(true);
//       setError("");

//       const response = await API.post("/todos/", {
//         title: newTask.trim(),
//         due_date: dueDate,
//         priority: priority,
//       });

//       const updatedTasks = [...tasks, response.data];

//       setTasks(updatedTasks);

//       // Update notification cache immediately
//       saveNotificationCache({
//         tasks: updatedTasks,
//       });

//       setNewTask("");
//       setDueDate(getTodayDate());
//       setPriority("Medium");
//     } catch (err) {
//       setError(
//         err.response?.data?.detail || "Unable to add task. Please try again.",
//       );
//     } finally {
//       setAdding(false);
//     }
//   }

//   // =========================
//   // COMPLETE / UNCOMPLETE TASK
//   // =========================

//   async function toggleTask(id) {
//     const task = tasks.find((item) => item.id === id);

//     if (!task) return;

//     try {
//       setError("");

//       const response = await API.put(`/todos/${id}`, {
//         is_completed: !task.is_completed,
//       });

//       const updatedTasks = tasks.map((item) =>
//         item.id === id ? response.data : item,
//       );

//       setTasks(updatedTasks);

//       // Update notification cache immediately
//       saveNotificationCache({
//         tasks: updatedTasks,
//       });
//     } catch (err) {
//       setError(err.response?.data?.detail || "Unable to update task.");
//     }
//   }

//   // =========================
//   // DELETE TASK
//   // =========================

//   async function deleteTask(id) {
//     const confirmed = window.confirm(
//       "Are you sure you want to delete this task?",
//     );

//     if (!confirmed) return;

//     try {
//       setError("");

//       await API.delete(`/todos/${id}`);

//       const updatedTasks = tasks.filter((task) => task.id !== id);

//       setTasks(updatedTasks);

//       // Update notification cache immediately
//       saveNotificationCache({
//         tasks: updatedTasks,
//       });
//     } catch (err) {
//       setError(err.response?.data?.detail || "Unable to delete task.");
//     }
//   }

//   // =========================
//   // UI
//   // =========================

//   return (
//     <main className="main-content todo-page">
//       {/* PAGE HEADING */}

//       <div className="todo-title">
//         <span className="card-subtitle">ONE STEP AT A TIME</span>

//         <h1>My To-Do List</h1>

//         <p>Organise your little tasks and make today productive.</p>
//       </div>

//       {/* =========================
//           ADD TASK CARD
//       ========================= */}

//       <section className="todo-card">
//         <div className="todo-heading">
//           <ListTodo size={22} />

//           <div>
//             <h3>My Tasks</h3>

//             <p>Add your tasks and set their due dates.</p>
//           </div>
//         </div>

//         <div className="todo-input-area">
//           <input
//             type="text"
//             placeholder="Write a new task..."
//             value={newTask}
//             onChange={(e) => setNewTask(e.target.value)}
//             onKeyDown={(e) => {
//               if (e.key === "Enter") addTask();
//             }}
//           />

//           <input
//             type="date"
//             value={dueDate}
//             onChange={(e) => setDueDate(e.target.value)}
//           />

//           <select
//             value={priority}
//             onChange={(e) => setPriority(e.target.value)}
//           >
//             <option value="Low">Low Priority</option>
//             <option value="Medium">Medium Priority</option>
//             <option value="High">High Priority</option>
//           </select>

//           <button type="button" onClick={addTask} disabled={adding}>
//             <Plus size={17} />
//             {adding ? "Adding..." : "Add Task"}
//           </button>
//         </div>

//         {error && <p className="auth-error">{error}</p>}
//       </section>

//       {/* =========================
//           MONTHLY TASK HISTORY
//       ========================= */}

//       <section className="todo-history-card">
//         {/* HISTORY HEADING */}

//         <div className="todo-history-heading">
//           <div className="todo-history-icon">
//             <CalendarDays size={21} />
//           </div>

//           <div>
//             <h3>Monthly To-Do History</h3>

//             <p>View all your tasks month by month.</p>
//           </div>
//         </div>

//         {/* MONTH NAVIGATION */}

//         <div className="todo-month-navigation">
//           <button
//             type="button"
//             className="todo-month-arrow"
//             onClick={() => changeMonth(-1)}
//             aria-label="Previous month"
//           >
//             <ChevronLeft size={19} />
//           </button>

//           <h3>{getMonthName(selectedMonth)}</h3>

//           <button
//             type="button"
//             className="todo-month-arrow"
//             onClick={() => changeMonth(1)}
//             aria-label="Next month"
//           >
//             <ChevronRight size={19} />
//           </button>

//           <button
//             type="button"
//             className="todo-this-month-button"
//             onClick={goToThisMonth}
//           >
//             This Month
//           </button>
//         </div>

//         {/* MONTHLY SUMMARY */}

//         <div className="todo-month-summary">
//           <div className="todo-summary-box">
//             <div className="todo-summary-icon">
//               <ClipboardList size={20} />
//             </div>

//             <div>
//               <span>Total Tasks</span>
//               <h2>{monthlyTasks.length}</h2>
//             </div>
//           </div>

//           <div className="todo-summary-box">
//             <div className="todo-summary-icon">
//               <CircleCheck size={20} />
//             </div>

//             <div>
//               <span>Completed</span>
//               <h2>{completedTasks}</h2>
//             </div>
//           </div>

//           <div className="todo-summary-box">
//             <div className="todo-summary-icon">
//               <Clock size={20} />
//             </div>

//             <div>
//               <span>Pending</span>
//               <h2>{pendingTasks}</h2>
//             </div>
//           </div>
//         </div>

//         {/* COMPLETION PROGRESS */}

//         <div className="todo-month-progress">
//           <div className="todo-progress-heading">
//             <span>Monthly Progress</span>
//             <strong>{completionPercentage}%</strong>
//           </div>

//           <div className="todo-progress-track">
//             <div
//               className="todo-progress-fill"
//               style={{
//                 width: `${completionPercentage}%`,
//               }}
//             />
//           </div>
//         </div>

//         {/* TASK LIST */}

//         <div className="todo-list">
//           {loading ? (
//             <div className="page-loader-wrapper">
//               <span className="page-loader"></span>
//             </div>
//           ) : monthlyTasks.length === 0 ? (
//             <div className="todo-empty">
//               <ListTodo size={27} />

//               <h4>No tasks for {getMonthName(selectedMonth)}</h4>

//               <p>Tasks with due dates in this month will appear here.</p>
//             </div>
//           ) : (
//             monthlyTasks.map((task) => (
//               <div
//                 className={`todo-item ${task.is_completed ? "completed" : ""}`}
//                 key={task.id}
//               >
//                 <button
//                   type="button"
//                   className={`todo-check ${task.is_completed ? "checked" : ""}`}
//                   onClick={() => toggleTask(task.id)}
//                   aria-label="Toggle task completion"
//                 >
//                   {task.is_completed && <Check size={14} />}
//                 </button>

//                 <div className="todo-task-details">
//                   <span className={task.is_completed ? "task-done" : ""}>
//                     {task.title}
//                   </span>

//                   <small>
//                     Due: {formatDate(task.due_date, dateFormat)}
//                     {" | "}
//                     Priority: {task.priority}
//                   </small>
//                 </div>

//                 <span
//                   className={`todo-priority ${task.priority?.toLowerCase()}`}
//                 >
//                   {task.priority}
//                 </span>

//                 <button
//                   type="button"
//                   className="todo-delete"
//                   onClick={() => deleteTask(task.id)}
//                   aria-label="Delete task"
//                 >
//                   <Trash2 size={17} />
//                 </button>
//               </div>
//             ))
//           )}
//         </div>
//       </section>
//     </main>
//   );
// }

// export default TodoPage;

import { useState, useEffect, useMemo, useRef } from "react";

import {
  ListTodo,
  Plus,
  Trash2,
  Check,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  ClipboardList,
  CircleCheck,
  Clock,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { saveNotificationCache } from "../utils/notificationSync";
import CustomAlert from "../components/CustomAlert";

import "./TodoPage.css";

// =========================
// DATE HELPERS
// =========================

function getTodayDate() {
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

function getCurrentMonth() {
  return getTodayDate().slice(0, 7);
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

function formatDate(dateString, format) {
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

// =========================
// CUSTOM DATE PICKER
// =========================

const DATE_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function TodoDatePicker({ value, onChange, dateFormat }) {
  const [open, setOpen] = useState(false);

  const [viewDate, setViewDate] = useState(() => {
    const date = parseDate(value);

    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  const wrapperRef = useRef(null);

  const selectedDate = parseDate(value);
  const today = parseDate(getTodayDate());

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
    onChange(getTodayDate());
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
    <div className="todo-date-picker" ref={wrapperRef}>
      <button
        type="button"
        className="todo-date-picker-trigger"
        onClick={togglePicker}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{formatDate(value, dateFormat)}</span>
        <CalendarDays size={18} />
      </button>

      {open && (
        <div
          className="todo-date-picker-popup"
          role="dialog"
          aria-label="Choose a due date"
        >
          <div className="todo-date-picker-header">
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

          <div className="todo-date-picker-weekdays">
            {DATE_WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="todo-date-picker-grid">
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
                  className={`todo-date-picker-day ${
                    cell.outside ? "outside" : ""
                  } ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
                  onClick={() => chooseDate(cell.day)}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="todo-date-picker-footer">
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
// CUSTOM PRIORITY DROPDOWN
// =========================

function TodoPriorityDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);

  const wrapperRef = useRef(null);

  const priorities = [
    { label: "Low Priority", value: "Low" },
    { label: "Medium Priority", value: "Medium" },
    { label: "High Priority", value: "High" },
  ];

  const selectedPriority =
    priorities.find((item) => item.value === value) || priorities[1];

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

  return (
    <div className="todo-priority-dropdown" ref={wrapperRef}>
      <button
        type="button"
        className={`todo-priority-trigger ${open ? "active" : ""}`}
        onClick={() => setOpen((previous) => !previous)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span>{selectedPriority.label}</span>

        <ChevronRight
          size={16}
          className={`todo-priority-chevron ${open ? "rotated" : ""}`}
        />
      </button>

      {open && (
        <div
          className="todo-priority-options"
          role="listbox"
          aria-label="Select task priority"
        >
          {priorities.map((item) => (
            <button
              type="button"
              key={item.value}
              role="option"
              aria-selected={value === item.value}
              className={`todo-priority-option ${
                value === item.value ? "selected" : ""
              } ${item.value.toLowerCase()}`}
              onClick={() => {
                onChange(item.value);
                setOpen(false);
              }}
            >
              <span className="todo-priority-option-dot" />

              <span>{item.label}</span>

              {value === item.value && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// =========================
// TODO PAGE
// =========================

function TodoPage() {
  const [newTask, setNewTask] = useState("");
  const [dueDate, setDueDate] = useState(getTodayDate());
  const [priority, setPriority] = useState("Medium");

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);

  const [adding, setAdding] = useState(false);
  const [alert, setAlert] = useState(null);

  // =========================
  // CUSTOM ALERT
  // =========================

  function showAlert(type, message, titleText, extra = {}) {
    setAlert({
      type,
      title: titleText,
      message,
      ...extra,
    });
  }

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // CACHED TASKS
  // =========================

  const {
    data: tasks,
    setData: setTasks,
    loading: tasksLoading,
    error: tasksLoadError,
  } = useCachedFetch(
    "todos",
    async () => {
      const response = await API.get("/todos/");

      return Array.isArray(response.data) ? response.data : [];
    },
    [],
  );

  // =========================
  // CACHED SETTINGS
  // =========================

  const { data: settings } = useCachedFetch(
    "settings",
    async () => {
      const response = await API.get("/settings/");

      return {
        ...(response.data || {}),
        date_format: response.data?.date_format || "DD/MM/YYYY",
      };
    },
    {
      date_format: "DD/MM/YYYY",
    },
  );

  const dateFormat = settings?.date_format || "DD/MM/YYYY";

  // Loader depends only on task loading.
  const loading = tasksLoading;

  // =========================
  // NOTIFICATION CACHE
  // =========================

  useEffect(() => {
    if (!tasksLoading) {
      saveNotificationCache({ tasks });
    }
  }, [tasks, tasksLoading]);

  // =========================
  // MONTHLY TASKS
  // =========================

  const monthlyTasks = useMemo(() => {
    return tasks
      .filter((task) => task.due_date?.slice(0, 7) === selectedMonth)
      .sort((a, b) => a.due_date.localeCompare(b.due_date));
  }, [tasks, selectedMonth]);

  // =========================
  // MONTHLY COUNTS
  // =========================

  const completedTasks = monthlyTasks.filter(
    (task) => task.is_completed,
  ).length;

  const pendingTasks = monthlyTasks.length - completedTasks;

  const completionPercentage =
    monthlyTasks.length > 0
      ? Math.round((completedTasks / monthlyTasks.length) * 100)
      : 0;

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

  // =========================
  // THIS MONTH
  // =========================

  function goToThisMonth() {
    setSelectedMonth(getCurrentMonth());
  }

  // =========================
  // ADD NEW TASK
  // =========================

  async function addTask() {
    if (!newTask.trim()) {
      showAlert("warning", "Please enter a task name.", "Task Name Required");
      return;
    }

    if (!dueDate) {
      showAlert("warning", "Please select a due date.", "Due Date Required");
      return;
    }

    try {
      setAdding(true);

      const response = await API.post("/todos/", {
        title: newTask.trim(),
        due_date: dueDate,
        priority,
      });

      setTasks((previousTasks) => [...previousTasks, response.data]);

      setNewTask("");
      setDueDate(getTodayDate());
      setPriority("Medium");

      showAlert(
        "success",
        "Your task has been added successfully.",
        "Task Added",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to add task. Please try again.",
        "Add Task Failed",
      );
    } finally {
      setAdding(false);
    }
  }

  // =========================
  // COMPLETE / UNCOMPLETE TASK
  // =========================

  async function toggleTask(id) {
    const task = tasks.find((item) => item.id === id);

    if (!task) return;

    try {
      const response = await API.put(`/todos/${id}`, {
        is_completed: !task.is_completed,
      });

      setTasks((previousTasks) =>
        previousTasks.map((item) => (item.id === id ? response.data : item)),
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to update task.",
        "Update Failed",
      );
    }
  }

  // =========================
  // DELETE TASK
  // =========================

  function deleteTask(id) {
    setAlert({
      type: "confirm",
      title: "Delete Task?",
      message: "Are you sure you want to delete this task?",
      onConfirm: () => confirmDeleteTask(id),
    });
  }

  async function confirmDeleteTask(id) {
    closeAlert();

    try {
      await API.delete(`/todos/${id}`);

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task.id !== id),
      );

      showAlert(
        "success",
        "Your task has been deleted successfully.",
        "Task Deleted",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to delete task.",
        "Delete Failed",
      );
    }
  }

  const displayedError = !tasksLoading ? tasksLoadError : "";

  // =========================
  // UI
  // =========================

  return (
    <main className="main-content todo-page">
      {/* PAGE HEADING */}

      <div className="todo-title">
        <span className="card-subtitle">ONE STEP AT A TIME</span>

        <h1>My To-Do List</h1>

        <p>Organise your little tasks and make today productive.</p>
      </div>

      {/* ADD TASK CARD */}

      <section className="todo-card">
        <div className="todo-heading">
          <ListTodo size={22} />

          <div>
            <h3>My Tasks</h3>
            <p>Add your tasks and set their due dates.</p>
          </div>
        </div>

        <div className="todo-input-area">
          <input
            type="text"
            placeholder="Write a new task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTask();
            }}
          />

          <TodoDatePicker
            value={dueDate}
            onChange={setDueDate}
            dateFormat={dateFormat}
          />

          <TodoPriorityDropdown value={priority} onChange={setPriority} />

          <button type="button" onClick={addTask} disabled={adding}>
            <Plus size={17} />
            {adding ? "Adding..." : "Add Task"}
          </button>
        </div>

        {displayedError && <p className="auth-error">{displayedError}</p>}
      </section>

      {/* MONTHLY TASK HISTORY */}

      <section className="todo-history-card">
        <div className="todo-history-heading">
          <div className="todo-history-icon">
            <CalendarDays size={21} />
          </div>

          <div>
            <h3>Monthly To-Do History</h3>
            <p>View all your tasks month by month.</p>
          </div>
        </div>

        {/* MONTH NAVIGATION */}

        <div className="todo-month-navigation">
          <button
            type="button"
            className="todo-month-arrow"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft size={19} />
          </button>

          <h3>{getMonthName(selectedMonth)}</h3>

          <button
            type="button"
            className="todo-month-arrow"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight size={19} />
          </button>

          <button
            type="button"
            className="todo-this-month-button"
            onClick={goToThisMonth}
          >
            This Month
          </button>
        </div>

        {/* MONTHLY SUMMARY */}

        <div className="todo-month-summary">
          <div className="todo-summary-box">
            <div className="todo-summary-icon">
              <ClipboardList size={20} />
            </div>

            <div>
              <span>Total Tasks</span>
              <h2>{monthlyTasks.length}</h2>
            </div>
          </div>

          <div className="todo-summary-box">
            <div className="todo-summary-icon">
              <CircleCheck size={20} />
            </div>

            <div>
              <span>Completed</span>
              <h2>{completedTasks}</h2>
            </div>
          </div>

          <div className="todo-summary-box">
            <div className="todo-summary-icon">
              <Clock size={20} />
            </div>

            <div>
              <span>Pending</span>
              <h2>{pendingTasks}</h2>
            </div>
          </div>
        </div>

        {/* COMPLETION PROGRESS */}

        <div className="todo-month-progress">
          <div className="todo-progress-heading">
            <span>Monthly Progress</span>
            <strong>{completionPercentage}%</strong>
          </div>

          <div className="todo-progress-track">
            <div
              className="todo-progress-fill"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* TASK LIST */}

        <div className="todo-list">
          {loading ? (
            <div className="page-loader-wrapper">
              <span className="page-loader"></span>
            </div>
          ) : monthlyTasks.length === 0 ? (
            <div className="todo-empty">
              <ListTodo size={27} />

              <h4>No tasks for {getMonthName(selectedMonth)}</h4>

              <p>Tasks with due dates in this month will appear here.</p>
            </div>
          ) : (
            monthlyTasks.map((task) => (
              <div
                className={`todo-item ${task.is_completed ? "completed" : ""}`}
                key={task.id}
              >
                <button
                  type="button"
                  className={`todo-check ${task.is_completed ? "checked" : ""}`}
                  onClick={() => toggleTask(task.id)}
                  aria-label="Toggle task completion"
                >
                  {task.is_completed && <Check size={14} />}
                </button>

                <div className="todo-task-details">
                  <span className={task.is_completed ? "task-done" : ""}>
                    {task.title}
                  </span>

                  <small>
                    Due: {formatDate(task.due_date, dateFormat)}
                    {" | "}
                    Priority: {task.priority}
                  </small>
                </div>

                <span
                  className={`todo-priority ${task.priority?.toLowerCase()}`}
                >
                  {task.priority}
                </span>

                <button
                  type="button"
                  className="todo-delete"
                  onClick={() => deleteTask(task.id)}
                  aria-label="Delete task"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))
          )}
        </div>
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

export default TodoPage;
