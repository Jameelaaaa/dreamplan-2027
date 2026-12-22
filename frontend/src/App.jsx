// import { useEffect } from "react";
// import { Routes, Route, useLocation } from "react-router-dom";

// import Sidebar from "./components/Sidebar";
// import ProtectedRoute from "./components/ProtectedRoute";

// import DashboardPage from "./pages/DashboardPage";
// import PlannerPage from "./pages/PlannerPage";
// import TodoPage from "./pages/TodoPage";
// import EventsPage from "./pages/EventsPage";
// import HabitPage from "./pages/HabitPage";
// import BudgetPage from "./pages/BudgetPage";
// import JournalPage from "./pages/JournalPage";
// import QuickNotes from "./components/QuickNotes";
// import VisionBoardPage from "./pages/VisionBoardPage";
// import SettingsPage from "./pages/SettingsPage";
// import ProfilePage from "./pages/ProfilePage";

// import LoginPage from "./pages/LoginPage";
// import SignupPage from "./pages/SignupPage";

// import "./App.css";

// function App() {
//   const location = useLocation();

//   useEffect(() => {
//     const savedTheme = localStorage.getItem("dreamplan-theme") || "lavender";

//     document.body.setAttribute("data-theme", savedTheme);
//   }, []);

//   const isAuthPage =
//     location.pathname === "/login" || location.pathname === "/signup";

//   const isLoggedIn = !!localStorage.getItem("dreamplan-token");

//   return (
//     <div className={isAuthPage ? "" : "app-layout"}>
//       {!isAuthPage && isLoggedIn && <Sidebar />}

//       <Routes>
//         {/* Public Pages */}
//         <Route path="/login" element={<LoginPage />} />
//         <Route path="/signup" element={<SignupPage />} />

//         {/* Protected Pages */}
//         <Route element={<ProtectedRoute />}>
//           <Route path="/" element={<DashboardPage />} />
//           <Route path="/planner" element={<PlannerPage />} />
//           <Route path="/todo" element={<TodoPage />} />
//           <Route path="/events" element={<EventsPage />} />
//           <Route path="/habits" element={<HabitPage />} />
//           <Route path="/budget" element={<BudgetPage />} />
//           <Route path="/journal" element={<JournalPage />} />
//           <Route path="/quick-notes" element={<QuickNotes />} />
//           <Route path="/vision-board" element={<VisionBoardPage />} />
//           <Route path="/settings" element={<SettingsPage />} />
//           <Route path="/profile" element={<ProfilePage />} />
//         </Route>
//       </Routes>
//     </div>
//   );
// }

// export default App;
//'''''''''''''''''''''''''''

// import { useEffect } from "react";
// import { Routes, Route, useLocation } from "react-router-dom";

// import Sidebar from "./components/Sidebar";
// import ProtectedRoute from "./components/ProtectedRoute";

// import DashboardPage from "./pages/DashboardPage";
// import PlannerPage from "./pages/PlannerPage";
// import TodoPage from "./pages/TodoPage";
// import EventsPage from "./pages/EventsPage";
// import HabitPage from "./pages/HabitPage";
// import BudgetPage from "./pages/BudgetPage";
// import JournalPage from "./pages/JournalPage";
// import QuickNotes from "./pages/QuickNotes";
// import VisionBoardPage from "./pages/VisionBoardPage";
// import SettingsPage from "./pages/SettingsPage";
// import ProfilePage from "./pages/ProfilePage";

// import LoginPage from "./pages/LoginPage";
// import SignupPage from "./pages/SignupPage";

// import { prefetchData } from "./utils/prefetchData";

// import "./App.css";

// function App() {
//   const location = useLocation();

//   // App khulte hi (refresh / naya tab), agar user logged in hai
//   // to saara data background mein load karein.
//   // Theme main.jsx aur prefetchData mein lagti hai.
//   useEffect(() => {
//     if (localStorage.getItem("dreamplan-token")) {
//       prefetchData();
//     }
//   }, []);

//   const isAuthPage =
//     location.pathname === "/login" || location.pathname === "/signup";

//   const isLoggedIn = !!localStorage.getItem("dreamplan-token");

//   return (
//     <div className={isAuthPage ? "" : "app-layout"}>
//       {!isAuthPage && isLoggedIn && <Sidebar />}

//       <Routes>
//         {/* Public Pages */}
//         <Route path="/login" element={<LoginPage />} />
//         <Route path="/signup" element={<SignupPage />} />

//         {/* Protected Pages */}
//         <Route element={<ProtectedRoute />}>
//           <Route path="/" element={<DashboardPage />} />
//           <Route path="/planner" element={<PlannerPage />} />
//           <Route path="/todo" element={<TodoPage />} />
//           <Route path="/events" element={<EventsPage />} />
//           <Route path="/habits" element={<HabitPage />} />
//           <Route path="/budget" element={<BudgetPage />} />
//           <Route path="/journal" element={<JournalPage />} />
//           <Route path="/quick-notes" element={<QuickNotes />} />
//           <Route path="/vision-board" element={<VisionBoardPage />} />
//           <Route path="/settings" element={<SettingsPage />} />
//           <Route path="/profile" element={<ProfilePage />} />
//         </Route>
//       </Routes>
//     </div>
//   );
// }

// export default App;
// ''''''''''''''''''''''''''''''''''''

import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

import DashboardPage from "./pages/DashboardPage";
import PlannerPage from "./pages/PlannerPage";
import TodoPage from "./pages/TodoPage";
import EventsPage from "./pages/EventsPage";
import HabitPage from "./pages/HabitPage";
import BudgetPage from "./pages/BudgetPage";
import JournalPage from "./pages/JournalPage";
import QuickNotes from "./pages/QuickNotes";
import VisionBoardPage from "./pages/VisionBoardPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";

import { prefetchData } from "./utils/prefetchData";

import "./App.css";

function App() {
  const location = useLocation();

  const isLoggedIn = !!localStorage.getItem("dreamplan-token");

  const isAuthPage = ["/login", "/signup", "/forgot-password"].includes(
    location.pathname,
  );

  useEffect(() => {
    if (isAuthPage || !isLoggedIn) {
      document.body.setAttribute("data-theme", "lavender");
    } else {
      const savedTheme = localStorage.getItem("dreamplan-theme") || "lavender";

      document.body.setAttribute("data-theme", savedTheme);
    }
  }, [location.pathname, isAuthPage, isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn) {
      prefetchData();
    }
  }, []);

  return (
    <div className={isAuthPage ? "" : "app-layout"}>
      {!isAuthPage && <Sidebar isLoggedIn={isLoggedIn} />}

      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/signup" element={<SignupPage />} />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route
          path="/"
          element={isLoggedIn ? <DashboardPage /> : <HomePage />}
        />

        <Route element={<ProtectedRoute />}>
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/todo" element={<TodoPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/habits" element={<HabitPage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/quick-notes" element={<QuickNotes />} />
          <Route path="/vision-board" element={<VisionBoardPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
