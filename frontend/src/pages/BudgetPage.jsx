// import { useEffect, useState } from "react";

// import {
//   Wallet,
//   Plus,
//   Trash2,
//   TrendingUp,
//   TrendingDown,
//   PiggyBank,
//   Pencil,
//   X,
// } from "lucide-react";

// import API from "../api/axios";
// import "./BudgetPage.css";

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

// // =========================
// // FORMAT TRANSACTION DATE
// // =========================

// function formatTransactionDate(dateString, dateFormat) {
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

// // =========================
// // BUDGET PAGE
// // =========================

// function BudgetPage() {
//   const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);

//   const [budget, setBudget] = useState("");
//   const [transactions, setTransactions] = useState([]);

//   const [title, setTitle] = useState("");
//   const [amount, setAmount] = useState("");
//   const [type, setType] = useState("expense");
//   const [category, setCategory] = useState("Food");

//   const [transactionDate, setTransactionDate] = useState(getTodayDate());

//   const [editingId, setEditingId] = useState(null);

//   const [loading, setLoading] = useState(true);
//   const [savingBudget, setSavingBudget] = useState(false);

//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");

//   // USER SETTINGS
//   const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

//   // =========================
//   // RESET TRANSACTION FORM
//   // =========================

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
//           return previousMonth === previousCurrentMonth
//             ? currentMonth
//             : previousMonth;
//         });

//         setTransactionDate((previousDate) => {
//           if (previousDate.startsWith(`${previousCurrentMonth}-`)) {
//             return getTodayDate();
//           }

//           return previousDate;
//         });

//         setSelectedMonth((previousMonth) => {
//           if (previousMonth === previousCurrentMonth) {
//             resetTransactionForm();
//             setMessage("");
//             setError("");
//           }

//           return previousMonth === previousCurrentMonth
//             ? currentMonth
//             : previousMonth;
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

//   // =========================
//   // LOAD USER SETTINGS
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     async function loadSettings() {
//       try {
//         const response = await API.get("/settings/");

//         if (isActive) {
//           setDateFormat(response.data.date_format || "DD/MM/YYYY");
//         }
//       } catch (err) {
//         console.error("Unable to load user settings:", err);
//       }
//     }

//     loadSettings();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // =========================
//   // MONTH DATE RANGE
//   // =========================

//   const monthStart = `${selectedMonth}-01`;

//   const monthParts = selectedMonth.split("-");

//   const monthEnd = `${selectedMonth}-${String(
//     new Date(Number(monthParts[0]), Number(monthParts[1]), 0).getDate(),
//   ).padStart(2, "0")}`;

//   // =========================
//   // LOAD MONTHLY BUDGET
//   // AND TRANSACTIONS
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     async function loadBudgetData() {
//       setLoading(true);
//       setError("");
//       setMessage("");

//       try {
//         const [budgetResponse, transactionsResponse] = await Promise.allSettled(
//           [
//             API.get(`/budget/monthly/${monthStart}`),

//             API.get("/budget/transactions", {
//               params: {
//                 month: monthStart,
//               },
//             }),
//           ],
//         );

//         if (!isActive) return;

//         if (budgetResponse.status === "fulfilled") {
//           setBudget(String(budgetResponse.value.data.budget_limit ?? ""));
//         } else if (budgetResponse.reason.response?.status === 404) {
//           setBudget("");
//         } else {
//           throw budgetResponse.reason;
//         }

//         if (transactionsResponse.status === "fulfilled") {
//           setTransactions(transactionsResponse.value.data);
//         } else {
//           throw transactionsResponse.reason;
//         }
//       } catch (err) {
//         if (isActive) {
//           setError(
//             err.response?.data?.detail ||
//               "Unable to load your budget information.",
//           );
//         }
//       } finally {
//         if (isActive) {
//           setLoading(false);
//         }
//       }
//     }

//     loadBudgetData();

//     return () => {
//       isActive = false;
//     };
//   }, [monthStart]);

//   // =========================
//   // MONTH CHANGE
//   // =========================

//   function handleMonthChange(e) {
//     const month = e.target.value;

//     if (!month) return;

//     setSelectedMonth(month);

//     setTransactionDate(
//       month === getCurrentMonth() ? getTodayDate() : `${month}-01`,
//     );

//     resetTransactionForm();

//     setMessage("");
//     setError("");
//   }

//   // =========================
//   // THIS MONTH
//   // =========================

//   function handleThisMonth() {
//     handleMonthChange({
//       target: {
//         value: getCurrentMonth(),
//       },
//     });
//   }

//   // =========================
//   // SAVE MONTHLY BUDGET
//   // =========================

//   async function saveBudget() {
//     if (
//       budget === "" ||
//       !Number.isInteger(Number(budget)) ||
//       Number(budget) < 0
//     ) {
//       setError("Please enter a valid monthly budget.");
//       setMessage("");
//       return;
//     }

//     try {
//       setSavingBudget(true);
//       setError("");
//       setMessage("");

//       await API.put("/budget/monthly", {
//         budget_month: monthStart,
//         budget_limit: Number(budget),
//       });

//       setMessage("Monthly budget saved successfully!");
//     } catch (err) {
//       setError(err.response?.data?.detail || "Unable to save monthly budget.");
//     } finally {
//       setSavingBudget(false);
//     }
//   }

//   // =========================
//   // ADD OR UPDATE TRANSACTION
//   // =========================

//   async function saveTransaction() {
//     if (!title.trim() || !amount || Number(amount) <= 0) {
//       setError("Please enter a transaction name and valid amount.");
//       setMessage("");
//       return;
//     }

//     if (!Number.isInteger(Number(amount))) {
//       setError("Please enter the amount in whole rupees.");
//       setMessage("");
//       return;
//     }

//     if (!transactionDate.startsWith(`${selectedMonth}-`)) {
//       setError("Please select a date within the selected month.");
//       setMessage("");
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
//       setError("");
//       setMessage("");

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

//         setMessage("Transaction updated successfully!");
//       } else {
//         const response = await API.post(
//           "/budget/transactions",
//           transactionData,
//         );

//         setTransactions((previous) => [response.data, ...previous]);

//         setMessage("Transaction added successfully!");
//       }

//       resetTransactionForm();
//     } catch (err) {
//       setError(err.response?.data?.detail || "Unable to save transaction.");
//     }
//   }

//   // =========================
//   // EDIT TRANSACTION
//   // =========================

//   function editTransaction(item) {
//     setEditingId(item.id);

//     setTitle(item.title);
//     setAmount(String(item.amount));
//     setType(item.transaction_type);
//     setCategory(item.category);

//     setTransactionDate(item.transaction_date.slice(0, 10));

//     setError("");
//     setMessage("");

//     window.scrollTo({
//       top: 0,
//       behavior: "smooth",
//     });
//   }

//   // =========================
//   // DELETE TRANSACTION
//   // =========================

//   async function deleteTransaction(id) {
//     const confirmed = window.confirm(
//       "Are you sure you want to delete this transaction?",
//     );

//     if (!confirmed) return;

//     try {
//       setError("");
//       setMessage("");

//       await API.delete(`/budget/transactions/${id}`);

//       setTransactions((previous) => previous.filter((item) => item.id !== id));

//       if (editingId === id) {
//         resetTransactionForm();
//       }

//       setMessage("Transaction deleted successfully!");
//     } catch (err) {
//       setError(err.response?.data?.detail || "Unable to delete transaction.");
//     }
//   }

//   // =========================
//   // CALCULATE TOTALS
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
//       {/* PAGE HEADING */}

//       <div className="budget-title">
//         <span className="card-subtitle">BE SMART WITH YOUR MONEY</span>

//         <h1>My Budget Planner</h1>

//         <p>Keep track of your spending and save for your dreams.</p>
//       </div>

//       {error && <p className="auth-error">{error}</p>}

//       {message && <p className="budget-success">{message}</p>}

//       {/* MONTH SELECTOR */}

//       <section className="budget-card">
//         <h3>Select Budget Month</h3>

//         <div className="budget-month-controls">
//           <input
//             className="budget-month-input"
//             type="month"
//             value={selectedMonth}
//             onChange={handleMonthChange}
//           />

//           <button
//             type="button"
//             className="budget-this-month-button"
//             onClick={handleThisMonth}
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
//             type="number"
//             min="0"
//             step="1"
//             placeholder="Enter your monthly budget"
//             value={budget}
//             onChange={(e) => setBudget(e.target.value)}
//             disabled={loading}
//           />

//           <button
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
//             type="number"
//             min="1"
//             step="1"
//             placeholder="Amount (₹)"
//             value={amount}
//             onChange={(e) => setAmount(e.target.value)}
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

//           <input
//             type="date"
//             value={transactionDate}
//             min={monthStart}
//             max={monthEnd}
//             onChange={(e) => setTransactionDate(e.target.value)}
//           />

//           <button onClick={saveTransaction} disabled={loading}>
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
//                   className="transaction-edit"
//                   onClick={() => editTransaction(item)}
//                   aria-label="Edit transaction"
//                 >
//                   <Pencil size={16} />
//                 </button>

//                 <button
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

import { useEffect, useState } from "react";

import {
  Wallet,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Pencil,
  X,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch, setCachedData } from "../hooks/useCachedFetch";
import MonthPicker from "../components/MonthPicker";
import CustomAlert from "../components/CustomAlert";

import "./BudgetPage.css";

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

// =========================
// FORMAT TRANSACTION DATE
// =========================

function formatTransactionDate(dateString, dateFormat) {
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

// =========================
// CACHED DATA FETCHERS
// =========================

const defaultSettings = {
  date_format: "DD/MM/YYYY",
  week_start: "Monday",
  calendar_view: "Monthly",
};

const fetchSettings = () =>
  API.get("/settings/")
    .then((response) => ({
      ...defaultSettings,
      ...response.data,
    }))
    .catch(() => defaultSettings);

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
// BUDGET PAGE
// =========================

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

  // CUSTOM ALERT STATE
  const [alert, setAlert] = useState(null);

  // MONTH DATE RANGE

  const monthStart = `${selectedMonth}-01`;

  const monthParts = selectedMonth.split("-");

  const monthEnd = `${selectedMonth}-${String(
    new Date(Number(monthParts[0]), Number(monthParts[1]), 0).getDate(),
  ).padStart(2, "0")}`;

  // =========================
  // CACHED DATA
  // =========================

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

  // UPDATE BUDGET INPUT WHEN MONTH CHANGES

  useEffect(() => {
    setBudget(savedBudget);
  }, [savedBudget, monthStart]);

  // =========================
  // CUSTOM ALERT HELPERS
  // =========================

  function showAlert(type, message, title = "") {
    setAlert({
      type,
      message,
      title: title || undefined,
    });
  }

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // RESET TRANSACTION FORM
  // =========================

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

  // =========================
  // MONTH CHANGE
  // =========================

  function handleMonthChange(e) {
    const month = e.target.value;

    if (!month) return;

    setSelectedMonth(month);

    setTransactionDate(
      month === getCurrentMonth() ? getTodayDate() : `${month}-01`,
    );

    resetTransactionForm();
    closeAlert();
  }

  // =========================
  // THIS MONTH
  // =========================

  function handleThisMonth() {
    handleMonthChange({
      target: {
        value: getCurrentMonth(),
      },
    });
  }

  // =========================
  // SAVE MONTHLY BUDGET
  // =========================

  async function saveBudget() {
    if (
      budget === "" ||
      !Number.isInteger(Number(budget)) ||
      Number(budget) < 0
    ) {
      showAlert("error", "Please enter a valid monthly budget.");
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
  // EDIT TRANSACTION
  // =========================

  function editTransaction(item) {
    setEditingId(item.id);

    setTitle(item.title);
    setAmount(String(item.amount));
    setType(item.transaction_type);
    setCategory(item.category);

    setTransactionDate(item.transaction_date.slice(0, 10));

    closeAlert();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =========================
  // DELETE TRANSACTION
  // =========================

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
  // CALCULATE TOTALS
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
          <MonthPicker
            value={selectedMonth}
            onChange={(month) =>
              handleMonthChange({ target: { value: month } })
            }
          />

          <button
            type="button"
            className="budget-this-month-button"
            onClick={handleThisMonth}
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
            type="number"
            min="0"
            step="1"
            placeholder="Enter your monthly budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            disabled={loading}
          />

          <button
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
            type="number"
            min="1"
            step="1"
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Food</option>
            <option>Shopping</option>
            <option>Travel</option>
            <option>Education</option>
            <option>Health</option>
            <option>Bills</option>
            <option>Salary</option>
            <option>Other</option>
          </select>

          <input
            type="date"
            value={transactionDate}
            min={monthStart}
            max={monthEnd}
            onChange={(e) => setTransactionDate(e.target.value)}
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
