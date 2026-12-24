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

import API from "./api/axios";
import { prefetchData } from "./utils/prefetchData";

import "./App.css";

const ALLOWED_THEMES = ["lavender", "lilac", "dark"];

function App() {
  const location = useLocation();

  const isLoggedIn = !!localStorage.getItem("dreamplan-token");

  const isAuthPage = ["/login", "/signup", "/forgot-password"].includes(
    location.pathname,
  );

  // =========================
  // APPLY IMMEDIATE THEME
  // =========================

  useEffect(() => {
    if (isAuthPage || !isLoggedIn) {
      document.body.setAttribute("data-theme", "lavender");
      return;
    }

    const savedTheme = localStorage.getItem("dreamplan-theme");

    const theme = ALLOWED_THEMES.includes(savedTheme) ? savedTheme : "lavender";

    document.body.setAttribute("data-theme", theme);
  }, [isLoggedIn, isAuthPage]);

  // =========================
  // FETCH SAVED THEME
  // =========================

  useEffect(() => {
    if (!isLoggedIn || isAuthPage) return;

    let active = true;

    const fetchSavedTheme = async () => {
      try {
        const response = await API.get("/settings/");

        if (!active || !localStorage.getItem("dreamplan-token")) {
          return;
        }

        const savedTheme = response.data?.theme;

        const theme = ALLOWED_THEMES.includes(savedTheme)
          ? savedTheme
          : "lavender";

        localStorage.setItem("dreamplan-theme", theme);

        document.body.setAttribute("data-theme", theme);
      } catch (error) {
        console.error("Unable to fetch saved theme:", error);
      }
    };

    fetchSavedTheme();

    return () => {
      active = false;
    };
  }, [isLoggedIn, isAuthPage]);

  // =========================
  // PREFETCH USER DATA
  // =========================

  useEffect(() => {
    if (isLoggedIn) {
      prefetchData();
    }
  }, [isLoggedIn]);

  // =========================
  // APP LAYOUT
  // =========================

  // Dashboard par bhi sidebar visible rahegi
  const showSidebar = isLoggedIn && !isAuthPage;

  return (
    <div className={showSidebar ? "app-layout" : ""}>
      {showSidebar && <Sidebar isLoggedIn={isLoggedIn} />}

      <Routes>
        {/* PUBLIC HOME / DASHBOARD */}

        <Route
          path="/"
          element={isLoggedIn ? <DashboardPage /> : <HomePage />}
        />

        {/* AUTHENTICATION */}

        <Route path="/login" element={<LoginPage />} />

        <Route path="/signup" element={<SignupPage />} />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* PROTECTED PAGES */}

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
