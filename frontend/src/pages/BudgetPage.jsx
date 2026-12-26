// import { useEffect, useRef, useState } from "react";
// import {
//   Wallet,
//   Plus,
//   Trash2,
//   TrendingUp,
//   TrendingDown,
//   PiggyBank,
//   Pencil,
//   X,
//   CalendarDays,
//   ChevronLeft,
//   ChevronRight,
// } from "lucide-react";

// import API from "../api/axios";
// import { useCachedFetch, setCachedData } from "../hooks/useCachedFetch";
// import MonthPicker from "../components/MonthPicker";
// import CustomAlert from "../components/CustomAlert";
// import "../page-styling/BudgetPage.css";

// // =========================
// // DATE HELPERS
// // =========================

// function getCurrentMonth() {
//   const today = new Date();
//   const year = today.getFullYear();
//   const month = String(today.getMonth() + 1).padStart(2, "0");
//   return `${year}-${month}`;
// }

// function getTodayDate() {
//   const today = new Date();
//   const year = today.getFullYear();
//   const month = String(today.getMonth() + 1).padStart(2, "0");
//   const day = String(today.getDate()).padStart(2, "0");
//   return `${year}-${month}-${day}`;
// }

// // Show the date in the format chosen in Settings
// function formatTransactionDate(dateString, dateFormat) {
//   if (!dateString) return "";
//   const [year, month, day] = dateString.slice(0, 10).split("-");

//   switch (dateFormat) {
//     case "MM/DD/YYYY":
//       return `${month}/${day}/${year}`;
//     case "YYYY-MM-DD":
//       return `${year}-${month}-${day}`;
//     case "DD - MM - YYYY":
//       return `${day} - ${month} - ${year}`;
//     case "DD/MM/YYYY":
//     default:
//       return `${day}/${month}/${year}`;
//   }
// }

// // =========================
// // DATE PICKER (same as Planner)
// // =========================

// const DATE_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// function parseDate(dateString) {
//   const [year, month, day] = dateString.slice(0, 10).split("-").map(Number);
//   return new Date(year, month - 1, day);
// }

// function formatDateKey(date) {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const day = String(date.getDate()).padStart(2, "0");
//   return `${year}-${month}-${day}`;
// }

// function PlannerDatePicker({ value, onChange, dateFormat }) {
//   const [open, setOpen] = useState(false);
//   const [viewDate, setViewDate] = useState(() => {
//     const date = parseDate(value);
//     return new Date(date.getFullYear(), date.getMonth(), 1);
//   });
//   const wrapperRef = useRef(null);
//   const selectedDate = parseDate(value);
//   const today = parseDate(getTodayDate());

//   useEffect(() => {
//     if (!open) return;

//     function handleOutsideClick(event) {
//       if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
//         setOpen(false);
//       }
//     }

//     function handleEscape(event) {
//       if (event.key === "Escape") setOpen(false);
//     }

//     document.addEventListener("mousedown", handleOutsideClick);
//     document.addEventListener("keydown", handleEscape);

//     return () => {
//       document.removeEventListener("mousedown", handleOutsideClick);
//       document.removeEventListener("keydown", handleEscape);
//     };
//   }, [open]);

//   function togglePicker() {
//     if (!open) {
//       setViewDate(
//         new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
//       );
//     }
//     setOpen((previous) => !previous);
//   }

//   function changeMonth(amount) {
//     setViewDate(
//       (previous) =>
//         new Date(previous.getFullYear(), previous.getMonth() + amount, 1),
//     );
//   }

//   function chooseDate(day) {
//     onChange(
//       formatDateKey(new Date(viewDate.getFullYear(), viewDate.getMonth(), day)),
//     );
//     setOpen(false);
//   }

//   function chooseToday() {
//     onChange(getTodayDate());
//     setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
//     setOpen(false);
//   }

//   const year = viewDate.getFullYear();
//   const month = viewDate.getMonth();
//   const mondayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
//   const daysInMonth = new Date(year, month + 1, 0).getDate();
//   const previousMonthDays = new Date(year, month, 0).getDate();
//   const calendarCells = [];

//   for (let index = 0; index < mondayOffset; index++) {
//     calendarCells.push({
//       day: previousMonthDays - mondayOffset + index + 1,
//       outside: true,
//       key: `previous-${index}`,
//     });
//   }

//   for (let day = 1; day <= daysInMonth; day++) {
//     calendarCells.push({ day, outside: false, key: `day-${day}` });
//   }

//   const remainingCells = 42 - calendarCells.length;

//   for (let day = 1; day <= remainingCells; day++) {
//     calendarCells.push({ day, outside: true, key: `next-${day}` });
//   }

//   const monthLabel = viewDate.toLocaleDateString("en-US", {
//     month: "long",
//     year: "numeric",
//   });

//   return (
//     <div className="planner-date-picker" ref={wrapperRef}>
//       <button
//         type="button"
//         className="planner-date-picker-trigger"
//         onClick={togglePicker}
//         aria-haspopup="dialog"
//         aria-expanded={open}
//       >
//         <span>{formatTransactionDate(value, dateFormat)}</span>
//         <CalendarDays size={18} />
//       </button>

//       {open && (
//         <div
//           className="planner-date-picker-popup"
//           role="dialog"
//           aria-label="Choose a date"
//         >
//           <div className="planner-date-picker-header">
//             <button
//               type="button"
//               onClick={() => changeMonth(-1)}
//               aria-label="Previous month"
//             >
//               <ChevronLeft size={17} />
//             </button>
//             <strong>{monthLabel}</strong>
//             <button
//               type="button"
//               onClick={() => changeMonth(1)}
//               aria-label="Next month"
//             >
//               <ChevronRight size={17} />
//             </button>
//           </div>

//           <div className="planner-date-picker-weekdays">
//             {DATE_WEEKDAYS.map((day) => (
//               <span key={day}>{day}</span>
//             ))}
//           </div>

//           <div className="planner-date-picker-grid">
//             {calendarCells.map((cell) => {
//               const isSelected =
//                 !cell.outside &&
//                 year === selectedDate.getFullYear() &&
//                 month === selectedDate.getMonth() &&
//                 cell.day === selectedDate.getDate();

//               const isToday =
//                 !cell.outside &&
//                 year === today.getFullYear() &&
//                 month === today.getMonth() &&
//                 cell.day === today.getDate();

//               return (
//                 <button
//                   type="button"
//                   key={cell.key}
//                   disabled={cell.outside}
//                   className={`planner-date-picker-day ${
//                     cell.outside ? "outside" : ""
//                   } ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
//                   onClick={() => chooseDate(cell.day)}
//                 >
//                   {cell.day}
//                 </button>
//               );
//             })}
//           </div>

//           <div className="planner-date-picker-footer">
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

// const fetchSettings = () =>
//   API.get("/settings/").then((response) => ({
//     ...defaultSettings,
//     ...response.data,
//   }));

// const fetchBudgetLimit = (monthStart) =>
//   API.get(`/budget/monthly/${monthStart}`)
//     .then((response) => String(response.data.budget_limit ?? ""))
//     .catch((err) => {
//       if (err.response?.status === 404) return "";
//       throw err;
//     });

// const fetchTransactions = (monthStart) =>
//   API.get("/budget/transactions", {
//     params: { month: monthStart },
//   }).then((response) => response.data);

// // =========================
// // BUDGET PAGE
// // =========================

// // Maximum budget / amount: ₹1,00,00,000 (1 crore)
// const MAX_AMOUNT = 10000000;

// // Allow only digits, and only up to the limit
// function updateAmount(value, setValue) {
//   const digits = value.replace(/\D/g, "");
//   if (Number(digits) <= MAX_AMOUNT) setValue(digits);
// }

// function BudgetPage() {
//   const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);
//   const [budget, setBudget] = useState("");
//   const [title, setTitle] = useState("");
//   const [amount, setAmount] = useState("");
//   const [type, setType] = useState("expense");
//   const [category, setCategory] = useState("Food");
//   const [transactionDate, setTransactionDate] = useState(getTodayDate());
//   const [editingId, setEditingId] = useState(null);
//   const [savingBudget, setSavingBudget] = useState(false);
//   const [alert, setAlert] = useState(null);

//   // Month date range
//   const monthStart = `${selectedMonth}-01`;
//   const monthParts = selectedMonth.split("-");
//   const monthEnd = `${selectedMonth}-${String(
//     new Date(Number(monthParts[0]), Number(monthParts[1]), 0).getDate(),
//   ).padStart(2, "0")}`;

//   const { data: settings } = useCachedFetch(
//     "settings",
//     fetchSettings,
//     defaultSettings,
//   );

//   const dateFormat = settings.date_format || "DD/MM/YYYY";

//   const {
//     data: savedBudget,
//     loading: budgetLoading,
//     error: budgetError,
//   } = useCachedFetch(
//     `budget-limit-${monthStart}`,
//     () => fetchBudgetLimit(monthStart),
//     "",
//   );

//   const {
//     data: transactions,
//     setData: setTransactions,
//     loading: transactionsLoading,
//     error: transactionsError,
//   } = useCachedFetch(`budget-transactions-${monthStart}`, () =>
//     fetchTransactions(monthStart),
//   );

//   const loading = budgetLoading || transactionsLoading;

//   const loadError =
//     budgetError || transactionsError
//       ? "Unable to load your budget information."
//       : "";

//   // Update the budget input when the month changes.
//   // The prefetch can save an object or a number here, so handle both.
//   useEffect(() => {
//     const value =
//       typeof savedBudget === "object" && savedBudget !== null
//         ? savedBudget.budget_limit
//         : savedBudget;

//     setBudget(String(value ?? ""));
//   }, [savedBudget, monthStart]);

//   // =========================
//   // ALERT AND FORM HELPERS
//   // =========================

//   function showAlert(type, message, title = "") {
//     setAlert({ type, message, title: title || undefined });
//   }

//   function closeAlert() {
//     setAlert(null);
//   }

//   function resetTransactionForm() {
//     setTitle("");
//     setAmount("");
//     setType("expense");
//     setCategory("Food");
//     setEditingId(null);
//   }

//   // =========================
//   // AUTOMATIC MONTH UPDATE
//   // =========================

//   useEffect(() => {
//     let lastCurrentMonth = getCurrentMonth();

//     function checkCurrentMonth() {
//       const currentMonth = getCurrentMonth();

//       if (currentMonth !== lastCurrentMonth) {
//         const previousCurrentMonth = lastCurrentMonth;

//         setSelectedMonth((previousMonth) => {
//           if (previousMonth === previousCurrentMonth) {
//             resetTransactionForm();
//             closeAlert();
//             return currentMonth;
//           }
//           return previousMonth;
//         });

//         setTransactionDate((previousDate) => {
//           if (previousDate.startsWith(`${previousCurrentMonth}-`)) {
//             return getTodayDate();
//           }
//           return previousDate;
//         });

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

//   function handleMonthChange(month) {
//     if (!month) return;

//     setSelectedMonth(month);
//     setTransactionDate(
//       month === getCurrentMonth() ? getTodayDate() : `${month}-01`,
//     );
//     resetTransactionForm();
//     closeAlert();
//   }

//   // =========================
//   // SAVE MONTHLY BUDGET
//   // =========================

//   async function saveBudget() {
//     if (
//       budget === "" ||
//       !Number.isInteger(Number(budget)) ||
//       Number(budget) < 0 ||
//       Number(budget) > MAX_AMOUNT
//     ) {
//       showAlert("error", "Please enter a budget between ₹0 and ₹1,00,00,000.");
//       return;
//     }

//     try {
//       setSavingBudget(true);
//       closeAlert();

//       await API.put("/budget/monthly", {
//         budget_month: monthStart,
//         budget_limit: Number(budget),
//       });

//       setCachedData(`budget-limit-${monthStart}`, String(Number(budget)));
//       showAlert("success", "Monthly budget saved successfully!");
//     } catch (err) {
//       showAlert(
//         "error",
//         err.response?.data?.detail || "Unable to save monthly budget.",
//       );
//     } finally {
//       setSavingBudget(false);
//     }
//   }

//   // =========================
//   // ADD OR UPDATE TRANSACTION
//   // =========================

//   async function saveTransaction() {
//     if (!title.trim() || !amount || Number(amount) <= 0) {
//       showAlert("error", "Please enter a transaction name and valid amount.");
//       return;
//     }

//     if (!Number.isInteger(Number(amount))) {
//       showAlert("error", "Please enter the amount in whole rupees.");
//       return;
//     }

//     if (Number(amount) > MAX_AMOUNT) {
//       showAlert("error", "Amount cannot be more than ₹1,00,00,000.");
//       return;
//     }

//     if (!transactionDate.startsWith(`${selectedMonth}-`)) {
//       showAlert("error", "Please select a date within the selected month.");
//       return;
//     }

//     const transactionData = {
//       title: title.trim(),
//       amount: Number(amount),
//       transaction_type: type,
//       category,
//       transaction_date: transactionDate,
//     };

//     try {
//       closeAlert();

//       if (editingId) {
//         const response = await API.put(
//           `/budget/transactions/${editingId}`,
//           transactionData,
//         );

//         setTransactions((previous) =>
//           previous.map((item) =>
//             item.id === editingId ? response.data : item,
//           ),
//         );
//         resetTransactionForm();
//         showAlert("success", "Transaction updated successfully!");
//       } else {
//         const response = await API.post(
//           "/budget/transactions",
//           transactionData,
//         );

//         setTransactions((previous) => [response.data, ...previous]);
//         resetTransactionForm();
//         showAlert("success", "Transaction added successfully!");
//       }
//     } catch (err) {
//       showAlert(
//         "error",
//         err.response?.data?.detail || "Unable to save transaction.",
//       );
//     }
//   }

//   // =========================
//   // EDIT AND DELETE
//   // =========================

//   function editTransaction(item) {
//     setEditingId(item.id);
//     setTitle(item.title);
//     setAmount(String(item.amount));
//     setType(item.transaction_type);
//     setCategory(item.category);
//     setTransactionDate(item.transaction_date.slice(0, 10));
//     closeAlert();
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   function deleteTransaction(id) {
//     setAlert({
//       type: "confirm",
//       title: "Delete Transaction?",
//       message: "Are you sure you want to delete this transaction?",
//       onConfirm: () => confirmDeleteTransaction(id),
//     });
//   }

//   async function confirmDeleteTransaction(id) {
//     closeAlert();

//     try {
//       await API.delete(`/budget/transactions/${id}`);
//       setTransactions((previous) => previous.filter((item) => item.id !== id));

//       if (editingId === id) {
//         resetTransactionForm();
//       }

//       showAlert("success", "Transaction deleted successfully!");
//     } catch (err) {
//       showAlert(
//         "error",
//         err.response?.data?.detail || "Unable to delete transaction.",
//       );
//     }
//   }

//   // =========================
//   // TOTALS
//   // =========================

//   const totalIncome = transactions
//     .filter((item) => item.transaction_type === "income")
//     .reduce((total, item) => total + Number(item.amount), 0);

//   const totalExpenses = transactions
//     .filter((item) => item.transaction_type === "expense")
//     .reduce((total, item) => total + Number(item.amount), 0);

//   const remaining = (Number(budget) || 0) + totalIncome - totalExpenses;

//   const formattedAmount = (value) => value.toLocaleString("en-IN");

//   // =========================
//   // UI
//   // =========================

//   return (
//     <main className="main-content budget-page">
//       {alert && (
//         <CustomAlert
//           type={alert.type}
//           title={alert.title}
//           message={alert.message}
//           onClose={closeAlert}
//           onCancel={closeAlert}
//           onConfirm={alert.onConfirm}
//         />
//       )}

//       <div className="budget-title">
//         <span className="card-subtitle">BE SMART WITH YOUR MONEY</span>
//         <h1>My Budget Planner</h1>
//         <p>Keep track of your spending and save for your dreams.</p>
//       </div>

//       {loadError && <p className="auth-error">{loadError}</p>}

//       {/* MONTH SELECTOR */}
//       <section className="budget-card">
//         <h3>Select Budget Month</h3>
//         <div className="budget-month-controls">
//           <MonthPicker value={selectedMonth} onChange={handleMonthChange} />
//           <button
//             type="button"
//             className="budget-this-month-button"
//             onClick={() => handleMonthChange(getCurrentMonth())}
//           >
//             This Month
//           </button>
//         </div>
//       </section>

//       {/* SUMMARY CARDS */}
//       <section className="budget-summary">
//         <div className="budget-summary-card">
//           <Wallet size={21} />
//           <p>Monthly Budget</p>
//           <h2>₹{formattedAmount(Number(budget) || 0)}</h2>
//         </div>
//         <div className="budget-summary-card">
//           <TrendingUp size={21} />
//           <p>Total Income</p>
//           <h2>₹{formattedAmount(totalIncome)}</h2>
//         </div>
//         <div className="budget-summary-card">
//           <TrendingDown size={21} />
//           <p>Total Expenses</p>
//           <h2>₹{formattedAmount(totalExpenses)}</h2>
//         </div>
//         <div className="budget-summary-card">
//           <PiggyBank size={21} />
//           <p>Remaining Balance</p>
//           <h2>₹{formattedAmount(remaining)}</h2>
//         </div>
//       </section>

//       {/* MONTHLY BUDGET */}
//       <section className="budget-card">
//         <h3>Set Monthly Budget</h3>
//         <div className="budget-setting">
//           <input
//             type="text"
//             inputMode="numeric"
//             placeholder="Monthly budget (max ₹1 crore)"
//             value={budget}
//             onChange={(e) => updateAmount(e.target.value, setBudget)}
//             disabled={loading}
//           />
//           <button
//             type="button"
//             className="budget-save-button"
//             onClick={saveBudget}
//             disabled={loading || savingBudget}
//           >
//             {savingBudget ? "Saving..." : "Save Budget"}
//           </button>
//         </div>
//       </section>

//       {/* ADD TRANSACTION */}
//       <section className="budget-card">
//         <h3>{editingId ? "Edit Transaction" : "Add Transaction"}</h3>
//         <div className="budget-form">
//           <input
//             type="text"
//             placeholder="Transaction name"
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//           />
//           <input
//             type="text"
//             inputMode="numeric"
//             placeholder="Amount (₹)"
//             value={amount}
//             onChange={(e) => updateAmount(e.target.value, setAmount)}
//           />
//           <select value={type} onChange={(e) => setType(e.target.value)}>
//             <option value="expense">Expense</option>
//             <option value="income">Income</option>
//           </select>
//           <select
//             value={category}
//             onChange={(e) => setCategory(e.target.value)}
//           >
//             <option>Food</option>
//             <option>Shopping</option>
//             <option>Travel</option>
//             <option>Education</option>
//             <option>Health</option>
//             <option>Bills</option>
//             <option>Salary</option>
//             <option>Other</option>
//           </select>

//           <PlannerDatePicker
//             value={transactionDate}
//             onChange={setTransactionDate}
//             dateFormat={dateFormat}
//           />

//           <button type="button" onClick={saveTransaction} disabled={loading}>
//             {editingId ? (
//               "Update"
//             ) : (
//               <>
//                 <Plus size={17} />
//                 Add
//               </>
//             )}
//           </button>
//           {editingId && (
//             <button
//               type="button"
//               className="budget-cancel-button"
//               onClick={resetTransactionForm}
//             >
//               <X size={16} />
//               Cancel
//             </button>
//           )}
//         </div>
//       </section>

//       {/* TRANSACTIONS */}
//       <section className="budget-card">
//         <h3>Transactions</h3>
//         <div className="transaction-list">
//           {loading ? (
//             <div className="page-loader-wrapper">
//               <span className="page-loader"></span>
//             </div>
//           ) : transactions.length === 0 ? (
//             <p className="transaction-empty">
//               No transactions for this month. Add your first transaction!
//             </p>
//           ) : (
//             transactions.map((item) => (
//               <div className="transaction-item" key={item.id}>
//                 <div className="transaction-icon">
//                   {item.transaction_type === "income" ? (
//                     <TrendingUp size={18} />
//                   ) : (
//                     <TrendingDown size={18} />
//                   )}
//                 </div>
//                 <div className="transaction-details">
//                   <strong>{item.title}</strong>
//                   <span>
//                     {item.category} |{" "}
//                     {formatTransactionDate(item.transaction_date, dateFormat)}
//                   </span>
//                 </div>
//                 <strong
//                   className={
//                     item.transaction_type === "income"
//                       ? "income-amount"
//                       : "expense-amount"
//                   }
//                 >
//                   {item.transaction_type === "income" ? "+" : "-"}₹
//                   {formattedAmount(Number(item.amount))}
//                 </strong>
//                 <button
//                   type="button"
//                   className="transaction-edit"
//                   onClick={() => editTransaction(item)}
//                   aria-label="Edit transaction"
//                 >
//                   <Pencil size={16} />
//                 </button>
//                 <button
//                   type="button"
//                   className="transaction-delete"
//                   onClick={() => deleteTransaction(item.id)}
//                   aria-label="Delete transaction"
//                 >
//                   <Trash2 size={16} />
//                 </button>
//               </div>
//             ))
//           )}
//         </div>
//       </section>
//     </main>
//   );
// }

// export default BudgetPage;

import { useEffect, useRef, useState } from "react";
import {
  Wallet,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Pencil,
  X,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch, setCachedData } from "../hooks/useCachedFetch";
import MonthPicker from "../components/MonthPicker";
import CustomAlert from "../components/CustomAlert";
import "../page-styling/BudgetPage.css";

// =========================
// DATE HELPERS
// =========================

function getCurrentMonth() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Show the date in the format chosen in Settings
function formatTransactionDate(dateString, dateFormat) {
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

// =========================
// DATE PICKER (same as Planner)
// =========================

const DATE_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function parseDate(dateString) {
  const [year, month, day] = dateString.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function PlannerDatePicker({ value, onChange, dateFormat }) {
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
      setViewDate(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
      );
    }
    setOpen((previous) => !previous);
  }

  function changeMonth(amount) {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + amount, 1),
    );
  }

  function chooseDate(day) {
    onChange(
      formatDateKey(new Date(viewDate.getFullYear(), viewDate.getMonth(), day)),
    );
    setOpen(false);
  }

  function chooseToday() {
    onChange(getTodayDate());
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setOpen(false);
  }

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const mondayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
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
    calendarCells.push({ day, outside: false, key: `day-${day}` });
  }

  const remainingCells = 42 - calendarCells.length;

  for (let day = 1; day <= remainingCells; day++) {
    calendarCells.push({ day, outside: true, key: `next-${day}` });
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
        <span>{formatTransactionDate(value, dateFormat)}</span>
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
// CACHED DATA FETCHERS
// =========================

const defaultSettings = {
  date_format: "DD/MM/YYYY",
  week_start: "Monday",
  calendar_view: "Monthly",
};

const fetchSettings = () =>
  API.get("/settings/").then((response) => ({
    ...defaultSettings,
    ...response.data,
  }));

const fetchBudgetLimit = (monthStart) =>
  API.get(`/budget/monthly/${monthStart}`)
    .then((response) => String(response.data.budget_limit ?? ""))
    .catch((err) => {
      if (err.response?.status === 404) return "";
      throw err;
    });

const fetchTransactions = (monthStart) =>
  API.get("/budget/transactions", {
    params: { month: monthStart },
  }).then((response) => response.data);

// =========================
// DROPDOWN OPTIONS
// =========================

const TYPE_OPTIONS = [
  { value: "expense", label: "Expense", color: "#c75c70" },
  { value: "income", label: "Income", color: "#65a879" },
];

const CATEGORY_OPTIONS = [
  ["Food", "#d6a044"],
  ["Shopping", "#c75c90"],
  ["Travel", "#4f93c4"],
  ["Education", "#76538c"],
  ["Health", "#65a879"],
  ["Bills", "#c75c70"],
  ["Salary", "#3f9c96"],
  ["Other", "#9a95a0"],
].map(([name, color]) => ({ value: name, label: name, color }));

// =========================
// CUSTOM DROPDOWN
// =========================

function BudgetDropdown({ value, onChange, options, label }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const selected = options.find((item) => item.value === value);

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

  return (
    <div className="budget-dropdown" ref={wrapperRef}>
      <button
        type="button"
        className={`budget-dropdown-trigger ${open ? "active" : ""}`}
        onClick={() => setOpen((previous) => !previous)}
        aria-label={`${label}: ${selected?.label ?? value}`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span>{selected?.label ?? value}</span>
        <ChevronRight size={16} className="budget-dropdown-chevron" />
      </button>

      {open && (
        <div
          className="budget-dropdown-options"
          role="listbox"
          aria-label={label}
        >
          {options.map((item) => (
            <button
              type="button"
              key={item.value}
              role="option"
              aria-selected={value === item.value}
              className={`budget-dropdown-option ${
                value === item.value ? "selected" : ""
              }`}
              onClick={() => {
                onChange(item.value);
                setOpen(false);
              }}
            >
              <span
                className="budget-dropdown-dot"
                style={{ background: item.color }}
              />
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
// BUDGET PAGE
// =========================

// Maximum budget / amount: ₹1,00,00,000 (1 crore)
const MAX_AMOUNT = 10000000;

// Allow only digits, and only up to the limit
function updateAmount(value, setValue) {
  const digits = value.replace(/\D/g, "");
  if (Number(digits) <= MAX_AMOUNT) setValue(digits);
}

function BudgetPage() {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);
  const [budget, setBudget] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [transactionDate, setTransactionDate] = useState(getTodayDate());
  const [editingId, setEditingId] = useState(null);
  const [savingBudget, setSavingBudget] = useState(false);
  const [alert, setAlert] = useState(null);

  // Month date range
  const monthStart = `${selectedMonth}-01`;

  const { data: settings } = useCachedFetch(
    "settings",
    fetchSettings,
    defaultSettings,
  );

  const dateFormat = settings.date_format || "DD/MM/YYYY";

  const {
    data: savedBudget,
    loading: budgetLoading,
    error: budgetError,
  } = useCachedFetch(
    `budget-limit-${monthStart}`,
    () => fetchBudgetLimit(monthStart),
    "",
  );

  const {
    data: transactions,
    setData: setTransactions,
    loading: transactionsLoading,
    error: transactionsError,
  } = useCachedFetch(`budget-transactions-${monthStart}`, () =>
    fetchTransactions(monthStart),
  );

  const loading = budgetLoading || transactionsLoading;

  const loadError =
    budgetError || transactionsError
      ? "Unable to load your budget information."
      : "";

  // Update the budget input when the month changes.
  // The prefetch can save an object or a number here, so handle both.
  useEffect(() => {
    const value =
      typeof savedBudget === "object" && savedBudget !== null
        ? savedBudget.budget_limit
        : savedBudget;

    setBudget(String(value ?? ""));
  }, [savedBudget, monthStart]);

  // =========================
  // ALERT AND FORM HELPERS
  // =========================

  function showAlert(type, message, title = "") {
    setAlert({ type, message, title: title || undefined });
  }

  function closeAlert() {
    setAlert(null);
  }

  function resetTransactionForm() {
    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setEditingId(null);
  }

  // =========================
  // AUTOMATIC MONTH UPDATE
  // =========================

  useEffect(() => {
    let lastCurrentMonth = getCurrentMonth();

    function checkCurrentMonth() {
      const currentMonth = getCurrentMonth();

      if (currentMonth !== lastCurrentMonth) {
        const previousCurrentMonth = lastCurrentMonth;

        setSelectedMonth((previousMonth) => {
          if (previousMonth === previousCurrentMonth) {
            resetTransactionForm();
            closeAlert();
            return currentMonth;
          }
          return previousMonth;
        });

        setTransactionDate((previousDate) => {
          if (previousDate.startsWith(`${previousCurrentMonth}-`)) {
            return getTodayDate();
          }
          return previousDate;
        });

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

  function handleMonthChange(month) {
    if (!month) return;

    setSelectedMonth(month);
    setTransactionDate(
      month === getCurrentMonth() ? getTodayDate() : `${month}-01`,
    );
    resetTransactionForm();
    closeAlert();
  }

  // =========================
  // SAVE MONTHLY BUDGET
  // =========================

  async function saveBudget() {
    if (
      budget === "" ||
      !Number.isInteger(Number(budget)) ||
      Number(budget) < 0 ||
      Number(budget) > MAX_AMOUNT
    ) {
      showAlert("error", "Please enter a budget between ₹0 and ₹1,00,00,000.");
      return;
    }

    try {
      setSavingBudget(true);
      closeAlert();

      await API.put("/budget/monthly", {
        budget_month: monthStart,
        budget_limit: Number(budget),
      });

      setCachedData(`budget-limit-${monthStart}`, String(Number(budget)));
      showAlert("success", "Monthly budget saved successfully!");
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to save monthly budget.",
      );
    } finally {
      setSavingBudget(false);
    }
  }

  // =========================
  // ADD OR UPDATE TRANSACTION
  // =========================

  async function saveTransaction() {
    if (!title.trim() || !amount || Number(amount) <= 0) {
      showAlert("error", "Please enter a transaction name and valid amount.");
      return;
    }

    if (!Number.isInteger(Number(amount))) {
      showAlert("error", "Please enter the amount in whole rupees.");
      return;
    }

    if (Number(amount) > MAX_AMOUNT) {
      showAlert("error", "Amount cannot be more than ₹1,00,00,000.");
      return;
    }

    if (!transactionDate.startsWith(`${selectedMonth}-`)) {
      showAlert("error", "Please select a date within the selected month.");
      return;
    }

    const transactionData = {
      title: title.trim(),
      amount: Number(amount),
      transaction_type: type,
      category,
      transaction_date: transactionDate,
    };

    try {
      closeAlert();

      if (editingId) {
        const response = await API.put(
          `/budget/transactions/${editingId}`,
          transactionData,
        );

        setTransactions((previous) =>
          previous.map((item) =>
            item.id === editingId ? response.data : item,
          ),
        );
        resetTransactionForm();
        showAlert("success", "Transaction updated successfully!");
      } else {
        const response = await API.post(
          "/budget/transactions",
          transactionData,
        );

        setTransactions((previous) => [response.data, ...previous]);
        resetTransactionForm();
        showAlert("success", "Transaction added successfully!");
      }
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to save transaction.",
      );
    }
  }

  // =========================
  // EDIT AND DELETE
  // =========================

  function editTransaction(item) {
    setEditingId(item.id);
    setTitle(item.title);
    setAmount(String(item.amount));
    setType(item.transaction_type);
    setCategory(item.category);
    setTransactionDate(item.transaction_date.slice(0, 10));
    closeAlert();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteTransaction(id) {
    setAlert({
      type: "confirm",
      title: "Delete Transaction?",
      message: "Are you sure you want to delete this transaction?",
      onConfirm: () => confirmDeleteTransaction(id),
    });
  }

  async function confirmDeleteTransaction(id) {
    closeAlert();

    try {
      await API.delete(`/budget/transactions/${id}`);
      setTransactions((previous) => previous.filter((item) => item.id !== id));

      if (editingId === id) {
        resetTransactionForm();
      }

      showAlert("success", "Transaction deleted successfully!");
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to delete transaction.",
      );
    }
  }

  // =========================
  // TOTALS
  // =========================

  const totalIncome = transactions
    .filter((item) => item.transaction_type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpenses = transactions
    .filter((item) => item.transaction_type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const remaining = (Number(budget) || 0) + totalIncome - totalExpenses;

  const formattedAmount = (value) => value.toLocaleString("en-IN");

  // =========================
  // UI
  // =========================

  return (
    <main className="main-content budget-page">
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

      <div className="budget-title">
        <span className="card-subtitle">BE SMART WITH YOUR MONEY</span>
        <h1>My Budget Planner</h1>
        <p>Keep track of your spending and save for your dreams.</p>
      </div>

      {loadError && <p className="auth-error">{loadError}</p>}

      {/* MONTH SELECTOR */}
      <section className="budget-card">
        <h3>Select Budget Month</h3>
        <div className="budget-month-controls">
          <MonthPicker value={selectedMonth} onChange={handleMonthChange} />
          <button
            type="button"
            className="budget-this-month-button"
            onClick={() => handleMonthChange(getCurrentMonth())}
          >
            This Month
          </button>
        </div>
      </section>

      {/* SUMMARY CARDS */}
      <section className="budget-summary">
        <div className="budget-summary-card">
          <Wallet size={21} />
          <p>Monthly Budget</p>
          <h2>₹{formattedAmount(Number(budget) || 0)}</h2>
        </div>
        <div className="budget-summary-card">
          <TrendingUp size={21} />
          <p>Total Income</p>
          <h2>₹{formattedAmount(totalIncome)}</h2>
        </div>
        <div className="budget-summary-card">
          <TrendingDown size={21} />
          <p>Total Expenses</p>
          <h2>₹{formattedAmount(totalExpenses)}</h2>
        </div>
        <div className="budget-summary-card">
          <PiggyBank size={21} />
          <p>Remaining Balance</p>
          <h2>₹{formattedAmount(remaining)}</h2>
        </div>
      </section>

      {/* MONTHLY BUDGET */}
      <section className="budget-card">
        <h3>Set Monthly Budget</h3>
        <div className="budget-setting">
          <input
            type="text"
            inputMode="numeric"
            placeholder="Monthly budget (max ₹1 crore)"
            value={budget}
            onChange={(e) => updateAmount(e.target.value, setBudget)}
            disabled={loading}
          />
          <button
            type="button"
            className="budget-save-button"
            onClick={saveBudget}
            disabled={loading || savingBudget}
          >
            {savingBudget ? "Saving..." : "Save Budget"}
          </button>
        </div>
      </section>

      {/* ADD TRANSACTION */}
      <section className="budget-card">
        <h3>{editingId ? "Edit Transaction" : "Add Transaction"}</h3>
        <div className="budget-form">
          <input
            type="text"
            placeholder="Transaction name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            inputMode="numeric"
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => updateAmount(e.target.value, setAmount)}
          />

          <BudgetDropdown
            label="Transaction type"
            value={type}
            onChange={setType}
            options={TYPE_OPTIONS}
          />

          <BudgetDropdown
            label="Category"
            value={category}
            onChange={setCategory}
            options={CATEGORY_OPTIONS}
          />

          <PlannerDatePicker
            value={transactionDate}
            onChange={setTransactionDate}
            dateFormat={dateFormat}
          />

          <button type="button" onClick={saveTransaction} disabled={loading}>
            {editingId ? (
              "Update"
            ) : (
              <>
                <Plus size={17} />
                Add
              </>
            )}
          </button>
          {editingId && (
            <button
              type="button"
              className="budget-cancel-button"
              onClick={resetTransactionForm}
            >
              <X size={16} />
              Cancel
            </button>
          )}
        </div>
      </section>

      {/* TRANSACTIONS */}
      <section className="budget-card">
        <h3>Transactions</h3>
        <div className="transaction-list">
          {loading ? (
            <div className="page-loader-wrapper">
              <span className="page-loader"></span>
            </div>
          ) : transactions.length === 0 ? (
            <p className="transaction-empty">
              No transactions for this month. Add your first transaction!
            </p>
          ) : (
            transactions.map((item) => (
              <div className="transaction-item" key={item.id}>
                <div className="transaction-icon">
                  {item.transaction_type === "income" ? (
                    <TrendingUp size={18} />
                  ) : (
                    <TrendingDown size={18} />
                  )}
                </div>
                <div className="transaction-details">
                  <strong>{item.title}</strong>
                  <span>
                    {item.category} |{" "}
                    {formatTransactionDate(item.transaction_date, dateFormat)}
                  </span>
                </div>
                <strong
                  className={
                    item.transaction_type === "income"
                      ? "income-amount"
                      : "expense-amount"
                  }
                >
                  {item.transaction_type === "income" ? "+" : "-"}₹
                  {formattedAmount(Number(item.amount))}
                </strong>
                <button
                  type="button"
                  className="transaction-edit"
                  onClick={() => editTransaction(item)}
                  aria-label="Edit transaction"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  className="transaction-delete"
                  onClick={() => deleteTransaction(item.id)}
                  aria-label="Delete transaction"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default BudgetPage;
