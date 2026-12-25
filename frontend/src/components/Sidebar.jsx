import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  CalendarDays,
  CalendarPlus,
  CheckSquare,
  Target,
  Wallet,
  BookHeart,
  NotebookPen,
  Image,
  Settings,
  LogOut,
  Flower2,
  UserRound,
  Menu,
  X,
} from "lucide-react";

import { NavLink, useNavigate, useLocation } from "react-router-dom";

import { logoutUser } from "../api/auth";
import CustomAlert from "./CustomAlert";

import "../component-styling/Sidebar.css";

// =========================
// SIDEBAR MENU ITEMS
// =========================

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/" },
  { title: "My Planner", icon: CalendarDays, path: "/planner" },
  { title: "To-Do List", icon: CheckSquare, path: "/todo" },
  { title: "Upcoming Events", icon: CalendarPlus, path: "/events" },
  { title: "Habit Tracker", icon: Target, path: "/habits" },
  { title: "Budget", icon: Wallet, path: "/budget" },
  { title: "Journal", icon: BookHeart, path: "/journal" },
  { title: "Quick Notes", icon: NotebookPen, path: "/quick-notes" },
  { title: "Vision Board", icon: Image, path: "/vision-board" },
  { title: "Settings", icon: Settings, path: "/settings" },
  { title: "Profile", icon: UserRound, path: "/profile" },
];

// =========================
// SIDEBAR COMPONENT
// =========================

function Sidebar({ isLoggedIn }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [alert, setAlert] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  // Page badalte hi mobile menu band
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Menu khula ho to: Esc se band, peeche ka page scroll na ho
  useEffect(() => {
    if (!isOpen) return;

    const desktop = window.matchMedia("(min-width: 769px)");

    function handleKey(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    function handleResize() {
      if (desktop.matches) setIsOpen(false);
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKey);
    desktop.addEventListener("change", handleResize);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKey);
      desktop.removeEventListener("change", handleResize);
    };
  }, [isOpen]);

  // =========================
  // LOGOUT
  // =========================

  function handleLogout() {
    setIsOpen(false);
    logoutUser();
    navigate("/", { replace: true });
  }

  // =========================
  // PUBLIC MENU
  // =========================

  const publicMenuItems = [
    { title: "Home", icon: Flower2, path: "/" },
    ...menuItems.filter((item) => item.path !== "/"),
  ];

  const visibleItems = isLoggedIn ? menuItems : publicMenuItems;

  // =========================
  // HANDLE MENU CLICK
  // =========================

  function handleFeatureClick(event, item) {
    setIsOpen(false);

    if (!isLoggedIn && item.path !== "/") {
      event.preventDefault();

      setAlert({
        type: "warning",
        title: "Login Required",
        message: `Please log in to access ${item.title}. Create an account or log in to explore your personal DreamPlan space.`,
      });
    }
  }

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // RENDER
  // =========================

  return (
    <>
      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setIsOpen(true)}
        aria-label="Open menu"
        aria-expanded={isOpen}
      >
        <Menu size={22} />
      </button>

      {/* DARK BACKGROUND */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />
      )}

      <aside className={isOpen ? "sidebar open" : "sidebar"}>
        <button
          type="button"
          className="sidebar-close"
          onClick={() => setIsOpen(false)}
          aria-label="Close menu"
        >
          <X size={18} />
        </button>

        {/* LOGO */}
        <div className="sidebar-logo">
          <Flower2 className="logo-flower" size={22} />
          <h2>DreamPlan</h2>
          <span className="logo-year">2027</span>
          <p>Your little happy place</p>
        </div>

        {/* MENU */}
        <nav className="sidebar-menu">
          {visibleItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.path}
                key={item.title}
                end={item.path === "/"}
                onClick={(event) => handleFeatureClick(event, item)}
                className={({ isActive }) =>
                  isActive ? "menu-link active" : "menu-link"
                }
              >
                <Icon size={18} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}

          {/* LOGOUT */}
          {isLoggedIn && (
            <button
              type="button"
              className="menu-link logout-link"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          )}
        </nav>

        {/* FOOTER */}
        <div className="sidebar-footer">
          <p>Make today a little magical.</p>
        </div>
      </aside>

      {/* LOGIN REQUIRED POPUP */}
      {alert && (
        <CustomAlert
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={closeAlert}
        />
      )}
    </>
  );
}

export default Sidebar;
