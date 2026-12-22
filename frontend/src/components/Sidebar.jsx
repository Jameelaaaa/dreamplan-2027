// import {
//   LayoutDashboard,
//   CalendarDays,
//   CalendarPlus,
//   CheckSquare,
//   Target,
//   Wallet,
//   BookHeart,
//   NotebookPen,
//   Image,
//   Settings,
//   LogOut,
//   Flower2,
// } from "lucide-react";

// import { NavLink, useNavigate } from "react-router-dom";
// import "./Sidebar.css";

// const menuItems = [
//   { title: "Dashboard", icon: LayoutDashboard, path: "/" },
//   { title: "My Planner", icon: CalendarDays, path: "/planner" },
//   { title: "To-Do List", icon: CheckSquare, path: "/todo" },
//   { title: "Upcoming Events", icon: CalendarPlus, path: "/events" },
//   { title: "Habit Tracker", icon: Target, path: "/habits" },
//   { title: "Budget", icon: Wallet, path: "/budget" },
//   { title: "Journal", icon: BookHeart, path: "/journal" },
//   { title: "Quick Notes", icon: NotebookPen, path: "/quick-notes" },
//   { title: "Vision Board", icon: Image, path: "/vision-board" },
//   { title: "Settings", icon: Settings, path: "/settings" },
// ];

// function Sidebar() {
//   const navigate = useNavigate();

//   // =========================
//   // LOGOUT
//   // Clears the saved login data and sends the user to the login page.
//   // NOTE: change the key names below if your app stores the token
//   // under a different name.
//   // =========================

//   function handleLogout() {
//     localStorage.removeItem("token");
//     localStorage.removeItem("access_token");
//     localStorage.removeItem("dreamplan-name");

//     navigate("/login", { replace: true });
//   }

//   return (
//     <aside className="sidebar">
//       <div className="sidebar-logo">
//         <Flower2 className="logo-flower" size={22} />

//         <h2>DreamPlan</h2>

//         <span className="logo-year">2027</span>

//         <p>Your little happy place</p>
//       </div>

//       <nav className="sidebar-menu">
//         {menuItems.map((item) => {
//           const Icon = item.icon;

//           return (
//             <NavLink
//               to={item.path}
//               key={item.title}
//               end={item.path === "/"}
//               className={({ isActive }) =>
//                 isActive ? "menu-link active" : "menu-link"
//               }
//             >
//               <Icon size={18} />
//               <span>{item.title}</span>
//             </NavLink>
//           );
//         })}

//         {/* LOGOUT (below Settings) */}
//         <button
//           type="button"
//           className="menu-link logout-link"
//           onClick={handleLogout}
//         >
//           <LogOut size={18} />
//           <span>Logout</span>
//         </button>
//       </nav>

//       <div className="sidebar-footer">
//         <p>Make today a little magical.</p>
//       </div>
//     </aside>
//   );
// }

// export default Sidebar;
//'''''''''''''''''''''''''''''

// import {
//   LayoutDashboard,
//   CalendarDays,
//   CalendarPlus,
//   CheckSquare,
//   Target,
//   Wallet,
//   BookHeart,
//   NotebookPen,
//   Image,
//   Settings,
//   LogOut,
//   Flower2,
// } from "lucide-react";

// import { NavLink, useNavigate } from "react-router-dom";
// import { logoutUser } from "../api/auth";
// import "./Sidebar.css";

// const menuItems = [
//   { title: "Dashboard", icon: LayoutDashboard, path: "/" },
//   { title: "My Planner", icon: CalendarDays, path: "/planner" },
//   { title: "To-Do List", icon: CheckSquare, path: "/todo" },
//   { title: "Upcoming Events", icon: CalendarPlus, path: "/events" },
//   { title: "Habit Tracker", icon: Target, path: "/habits" },
//   { title: "Budget", icon: Wallet, path: "/budget" },
//   { title: "Journal", icon: BookHeart, path: "/journal" },
//   { title: "Quick Notes", icon: NotebookPen, path: "/quick-notes" },
//   { title: "Vision Board", icon: Image, path: "/vision-board" },
//   { title: "Settings", icon: Settings, path: "/settings" },
// ];

// function Sidebar() {
//   const navigate = useNavigate();

//   // =========================
//   // LOGOUT
//   // =========================

//   function handleLogout() {
//     // Token, user details, profile aur page cache sab saaf karta hai
//     logoutUser();

//     navigate("/login", { replace: true });
//   }

//   return (
//     <aside className="sidebar">
//       <div className="sidebar-logo">
//         <Flower2 className="logo-flower" size={22} />

//         <h2>DreamPlan</h2>

//         <span className="logo-year">2027</span>

//         <p>Your little happy place</p>
//       </div>

//       <nav className="sidebar-menu">
//         {menuItems.map((item) => {
//           const Icon = item.icon;

//           return (
//             <NavLink
//               to={item.path}
//               key={item.title}
//               end={item.path === "/"}
//               className={({ isActive }) =>
//                 isActive ? "menu-link active" : "menu-link"
//               }
//             >
//               <Icon size={18} />
//               <span>{item.title}</span>
//             </NavLink>
//           );
//         })}

//         {/* LOGOUT (below Settings) */}
//         <button
//           type="button"
//           className="menu-link logout-link"
//           onClick={handleLogout}
//         >
//           <LogOut size={18} />
//           <span>Logout</span>
//         </button>
//       </nav>

//       <div className="sidebar-footer">
//         <p>Make today a little magical.</p>
//       </div>
//     </aside>
//   );
// }

// export default Sidebar;

//''''''''''''''''''''''''

import { useState } from "react";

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
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

import { logoutUser } from "../api/auth";
import CustomAlert from "./CustomAlert";

import "./Sidebar.css";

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

  const [alert, setAlert] = useState(null);

  // =========================
  // LOGOUT
  // =========================

  function handleLogout() {
    logoutUser();
    navigate("/login", { replace: true });
  }

  // =========================
  // PUBLIC MENU
  // =========================

  const publicMenuItems = [
    {
      title: "Home",
      icon: Flower2,
      path: "/",
    },
    ...menuItems.filter((item) => item.path !== "/"),
  ];

  const visibleItems = isLoggedIn ? menuItems : publicMenuItems;

  // =========================
  // HANDLE MENU CLICK
  // =========================

  function handleFeatureClick(event, item) {
    if (!isLoggedIn && item.path !== "/") {
      event.preventDefault();

      setAlert({
        type: "warning",
        title: "Login Required",
        message: `Please log in to access ${item.title}. Create an account or log in to explore your personal DreamPlan space.`,
      });
    }
  }

  // =========================
  // CLOSE ALERT
  // =========================

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // RENDER
  // =========================

  return (
    <>
      <aside className="sidebar">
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
