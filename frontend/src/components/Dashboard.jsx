// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";

// import { Bell, UserRound, CheckSquare, CalendarDays, X } from "lucide-react";

// import API from "../api/axios";

// import {
//   getUserProfile,
//   getCachedUserProfile,
//   getCachedProfilePhoto,
// } from "../api/auth";

// import {
//   getNotificationCache,
//   saveNotificationCache,
// } from "../utils/notificationSync";

// import "./Dashboard.css";

// // =========================
// // GET TODAY'S DATE
// // =========================

// function getToday() {
//   const today = new Date();

//   return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
//     2,
//     "0",
//   )}-${String(today.getDate()).padStart(2, "0")}`;
// }

// // =========================
// // FORMAT DATE
// // =========================

// function formatDate(dateString) {
//   if (!dateString) return "";

//   const date = new Date(`${dateString.slice(0, 10)}T00:00:00`);

//   if (Number.isNaN(date.getTime())) return "";

//   return date.toLocaleDateString("en-IN", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   });
// }

// // =========================
// // GET PROFILE PHOTO
// // =========================

// function getProfilePhoto(user) {
//   return user?.profile_image_url || null;
// }

// // =========================
// // DASHBOARD COMPONENT
// // =========================

// function Dashboard() {
//   const navigate = useNavigate();

//   const cachedUser = getCachedUserProfile();

//   const [userName, setUserName] = useState(
//     () =>
//       cachedUser?.name || localStorage.getItem("dreamplan-name") || "Dreamer",
//   );

//   const [profilePhoto, setProfilePhoto] = useState(() => {
//     return getCachedProfilePhoto() || getProfilePhoto(cachedUser);
//   });

//   const [showNotifications, setShowNotifications] = useState(false);

//   // LOAD CACHED NOTIFICATIONS IMMEDIATELY
//   const [tasks, setTasks] = useState(() => getNotificationCache().tasks);

//   const [events, setEvents] = useState(() => getNotificationCache().events);

//   const [error, setError] = useState("");

//   const today = getToday();

//   const formattedDate = new Date().toLocaleDateString("en-IN", {
//     weekday: "long",
//     day: "numeric",
//     month: "long",
//     year: "numeric",
//   });

//   // =========================
//   // FETCH PROFILE DETAILS
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     const fetchProfile = async () => {
//       try {
//         const user = await getUserProfile();

//         if (!isActive) return;

//         setUserName(user.name || "Dreamer");

//         localStorage.setItem("dreamplan-name", user.name || "Dreamer");

//         setProfilePhoto(getProfilePhoto(user));
//       } catch (err) {
//         console.error("Unable to load profile:", err);
//       }
//     };

//     fetchProfile();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // =========================
//   // NOTIFICATION SYNCHRONIZATION
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     // LISTEN FOR TASK AND EVENT CHANGES
//     function handleNotificationUpdate(event) {
//       if (!isActive) return;

//       const updated = event.detail;

//       if (Array.isArray(updated.tasks)) {
//         setTasks(updated.tasks);
//       }

//       if (Array.isArray(updated.events)) {
//         setEvents(updated.events);
//       }
//     }

//     window.addEventListener(
//       "dreamplan-notifications-updated",
//       handleNotificationUpdate,
//     );

//     // =========================
//     // SILENT BACKGROUND REFRESH
//     // =========================

//     async function fetchNotifications() {
//       try {
//         const results = await Promise.allSettled([
//           API.get("/todos/"),
//           API.get("/events/upcoming"),
//         ]);

//         if (!isActive) return;

//         const updatedData = {};

//         // UPDATE TASKS IF API REQUEST SUCCEEDS
//         if (results[0].status === "fulfilled") {
//           updatedData.tasks = Array.isArray(results[0].value.data)
//             ? results[0].value.data
//             : [];
//         } else {
//           console.error("Unable to fetch tasks:", results[0].reason);
//         }

//         // UPDATE EVENTS IF API REQUEST SUCCEEDS
//         if (results[1].status === "fulfilled") {
//           updatedData.events = Array.isArray(results[1].value.data)
//             ? results[1].value.data
//             : [];
//         } else {
//           console.error("Unable to fetch events:", results[1].reason);
//         }

//         // BOTH REQUESTS FAILED
//         if (results.every((result) => result.status === "rejected")) {
//           setError("Unable to update notifications.");
//           return;
//         }

//         setError("");

//         // SAVE LATEST DATA AND NOTIFY DASHBOARD
//         saveNotificationCache(updatedData);
//       } catch (err) {
//         console.error("Notification error:", err);

//         if (isActive) {
//           setError("Unable to update notifications.");
//         }
//       }
//     }

//     // FETCH LATEST DATA WITHOUT SHOWING LOADING
//     fetchNotifications();

//     return () => {
//       isActive = false;

//       window.removeEventListener(
//         "dreamplan-notifications-updated",
//         handleNotificationUpdate,
//       );
//     };
//   }, []);

//   // =========================
//   // TODAY'S PENDING TASKS
//   // =========================

//   const pendingTasks = tasks.filter(
//     (task) => !task.is_completed && task.due_date?.slice(0, 10) === today,
//   );

//   // =========================
//   // UPCOMING EVENTS
//   // REMOVE PAST EVENTS
//   // =========================

//   const upcomingEvents = events.filter(
//     (event) => event.event_date?.slice(0, 10) >= today,
//   );

//   // =========================
//   // NOTIFICATION COUNT
//   // =========================

//   const notificationCount = pendingTasks.length + upcomingEvents.length;

//   // =========================
//   // OPEN / CLOSE NOTIFICATIONS
//   // =========================

//   const handleNotifications = () => {
//     setShowNotifications((previous) => !previous);
//   };

//   // =========================
//   // PROFILE NAVIGATION
//   // =========================

//   const handleProfile = () => {
//     setShowNotifications(false);
//     navigate("/profile");
//   };

//   // =========================
//   // JSX
//   // =========================

//   return (
//     <div className="dashboard">
//       <header className="dashboard-header">
//         {/* WELCOME SECTION */}

//         <div className="welcome-text">
//           <span className="welcome-label">A LITTLE HELLO!</span>

//           <h1>Welcome back, {userName}!</h1>

//           <p>Let's make today beautiful and productive.</p>

//           <span className="welcome-date">{formattedDate}</span>
//         </div>

//         <div className="header-actions">
//           {/* NOTIFICATIONS */}

//           <div className="notification-wrapper">
//             <button
//               className="header-icon notification-button"
//               type="button"
//               onClick={handleNotifications}
//               aria-label="Notifications"
//               aria-expanded={showNotifications}
//             >
//               <Bell size={19} />

//               {notificationCount > 0 && (
//                 <span className="notification-badge">
//                   {notificationCount > 9 ? "9+" : notificationCount}
//                 </span>
//               )}
//             </button>

//             {showNotifications && (
//               <div className="notification-dropdown">
//                 {/* NOTIFICATION HEADER */}

//                 <div className="notification-header">
//                   <div>
//                     <h3>Notifications</h3>
//                     <p>Your daily updates</p>
//                   </div>

//                   <button
//                     type="button"
//                     className="notification-close"
//                     onClick={() => setShowNotifications(false)}
//                     aria-label="Close notifications"
//                   >
//                     <X size={17} />
//                   </button>
//                 </div>

//                 {/* NOTIFICATION CONTENT */}

//                 <div className="notification-list">
//                   {/* OPTIONAL ERROR */}

//                   {error && <p className="notification-no-item">{error}</p>}

//                   {/* TODAY'S PENDING TASKS */}

//                   <div className="notification-section-title">
//                     <CheckSquare size={16} />

//                     <span>Today's Pending Tasks</span>

//                     <span className="notification-count">
//                       {pendingTasks.length}
//                     </span>
//                   </div>

//                   {pendingTasks.length === 0 ? (
//                     <p className="notification-no-item">
//                       No pending tasks for today.
//                     </p>
//                   ) : (
//                     pendingTasks.map((task) => (
//                       <div
//                         className="notification-item"
//                         key={`task-${task.id}`}
//                       >
//                         <div className="notification-item-icon">
//                           <CheckSquare size={17} />
//                         </div>

//                         <div>
//                           <h4>{task.title}</h4>
//                           <p>Task pending for today</p>
//                         </div>
//                       </div>
//                     ))
//                   )}

//                   {/* UPCOMING EVENTS */}

//                   <div className="notification-section-title">
//                     <CalendarDays size={16} />

//                     <span>Upcoming Events</span>

//                     <span className="notification-count">
//                       {upcomingEvents.length}
//                     </span>
//                   </div>

//                   {upcomingEvents.length === 0 ? (
//                     <p className="notification-no-item">No upcoming events.</p>
//                   ) : (
//                     upcomingEvents.slice(0, 5).map((event) => (
//                       <div
//                         className="notification-item"
//                         key={`event-${event.id}`}
//                       >
//                         <div className="notification-item-icon">
//                           <CalendarDays size={17} />
//                         </div>

//                         <div>
//                           <h4>{event.title}</h4>
//                           <p>{formatDate(event.event_date)}</p>
//                         </div>
//                       </div>
//                     ))
//                   )}
//                 </div>

//                 {/* NOTIFICATION FOOTER */}

//                 <div className="notification-footer">
//                   DreamPlan · Your daily updates
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* PROFILE PHOTO BUTTON */}

//           <button
//             className="profile-circle"
//             type="button"
//             onClick={handleProfile}
//             aria-label="Open Profile"
//             title="My Profile"
//           >
//             {profilePhoto ? (
//               <img
//                 src={profilePhoto}
//                 alt="My Profile"
//                 className="dashboard-profile-photo"
//               />
//             ) : (
//               <UserRound size={21} />
//             )}
//           </button>
//         </div>
//       </header>
//     </div>
//   );
// }

// export default Dashboard;

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Bell, UserRound, CheckSquare, CalendarDays, X } from "lucide-react";

import API from "../api/axios";

import {
  getUserProfile,
  getCachedUserProfile,
  getCachedProfilePhoto,
} from "../api/auth";

import {
  getNotificationCache,
  saveNotificationCache,
} from "../utils/notificationSync";

import "./Dashboard.css";

// Today's date as YYYY-MM-DD
function getToday() {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(today.getDate()).padStart(2, "0")}`;
}

// Example: 22 Dec 2026
function formatDate(dateString) {
  if (!dateString) return "";

  const date = new Date(`${dateString.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Dashboard() {
  const navigate = useNavigate();
  const notificationRef = useRef(null);

  const cachedUser = getCachedUserProfile();

  const [userName, setUserName] = useState(
    () =>
      cachedUser?.name || localStorage.getItem("dreamplan-name") || "Dreamer",
  );

  const [profilePhoto, setProfilePhoto] = useState(
    () => getCachedProfilePhoto() || cachedUser?.profile_image_url || null,
  );

  const [showNotifications, setShowNotifications] = useState(false);

  // Show saved notifications right away
  const [tasks, setTasks] = useState(() => getNotificationCache().tasks);
  const [events, setEvents] = useState(() => getNotificationCache().events);

  const [error, setError] = useState("");

  const today = getToday();

  const formattedDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Load the user's name and photo
  useEffect(() => {
    let isActive = true;

    const fetchProfile = async () => {
      try {
        const user = await getUserProfile();

        if (!isActive) return;

        setUserName(user.name || "Dreamer");
        localStorage.setItem("dreamplan-name", user.name || "Dreamer");
        setProfilePhoto(user.profile_image_url || null);
      } catch (err) {
        console.error("Unable to load profile:", err);
      }
    };

    fetchProfile();

    return () => {
      isActive = false;
    };
  }, []);

  // Keep notifications up to date
  useEffect(() => {
    let isActive = true;

    // Runs when tasks or events change anywhere in the app
    function handleNotificationUpdate(event) {
      const updated = event.detail;

      if (Array.isArray(updated.tasks)) setTasks(updated.tasks);
      if (Array.isArray(updated.events)) setEvents(updated.events);
    }

    window.addEventListener(
      "dreamplan-notifications-updated",
      handleNotificationUpdate,
    );

    // Fetch the latest data quietly, without a loader
    async function fetchNotifications() {
      try {
        const [taskResult, eventResult] = await Promise.allSettled([
          API.get("/todos/"),
          API.get("/events/upcoming"),
        ]);

        if (!isActive) return;

        const updatedData = {};

        if (taskResult.status === "fulfilled") {
          updatedData.tasks = Array.isArray(taskResult.value.data)
            ? taskResult.value.data
            : [];
        } else {
          console.error("Unable to fetch tasks:", taskResult.reason);
        }

        if (eventResult.status === "fulfilled") {
          updatedData.events = Array.isArray(eventResult.value.data)
            ? eventResult.value.data
            : [];
        } else {
          console.error("Unable to fetch events:", eventResult.reason);
        }

        // Show an error only if both requests failed
        if (!updatedData.tasks && !updatedData.events) {
          setError("Unable to update notifications.");
          return;
        }

        setError("");
        saveNotificationCache(updatedData);
      } catch (err) {
        console.error("Notification error:", err);

        if (isActive) setError("Unable to update notifications.");
      }
    }

    fetchNotifications();

    return () => {
      isActive = false;

      window.removeEventListener(
        "dreamplan-notifications-updated",
        handleNotificationUpdate,
      );
    };
  }, []);

  // Close the dropdown on an outside click or the Escape key
  useEffect(() => {
    if (!showNotifications) return;

    function handleOutsideClick(event) {
      if (!notificationRef.current?.contains(event.target)) {
        setShowNotifications(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setShowNotifications(false);
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showNotifications]);

  // Today's unfinished tasks
  const pendingTasks = tasks.filter(
    (task) => !task.is_completed && task.due_date?.slice(0, 10) === today,
  );

  // Past events are left out
  const upcomingEvents = events.filter(
    (event) => event.event_date?.slice(0, 10) >= today,
  );

  const notificationCount = pendingTasks.length + upcomingEvents.length;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="welcome-text">
          <span className="welcome-label">A LITTLE HELLO!</span>

          <h1>Welcome back, {userName}!</h1>

          <p>Let’s make today beautiful and productive.</p>

          <span className="welcome-date">{formattedDate}</span>
        </div>

        <div className="header-actions">
          <div className="notification-wrapper" ref={notificationRef}>
            <button
              className="header-icon notification-button"
              type="button"
              onClick={() => setShowNotifications((previous) => !previous)}
              aria-label="Notifications"
              aria-expanded={showNotifications}
            >
              <Bell size={19} />

              {notificationCount > 0 && (
                <span className="notification-badge">
                  {notificationCount > 9 ? "9+" : notificationCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <div>
                    <h3>Notifications</h3>
                    <p>Your daily updates</p>
                  </div>

                  <button
                    type="button"
                    className="notification-close"
                    onClick={() => setShowNotifications(false)}
                    aria-label="Close notifications"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="notification-list">
                  {error && <p className="notification-no-item">{error}</p>}

                  <div className="notification-section-title">
                    <CheckSquare size={16} />
                    <span>Today’s Pending Tasks</span>
                    <span className="notification-count">
                      {pendingTasks.length}
                    </span>
                  </div>

                  {pendingTasks.length === 0 ? (
                    <p className="notification-no-item">
                      No pending tasks for today.
                    </p>
                  ) : (
                    pendingTasks.map((task) => (
                      <div
                        className="notification-item"
                        key={`task-${task.id}`}
                      >
                        <div className="notification-item-icon">
                          <CheckSquare size={17} />
                        </div>

                        <div>
                          <h4>{task.title}</h4>
                          <p>Task pending for today</p>
                        </div>
                      </div>
                    ))
                  )}

                  <div className="notification-section-title">
                    <CalendarDays size={16} />
                    <span>Upcoming Events</span>
                    <span className="notification-count">
                      {upcomingEvents.length}
                    </span>
                  </div>

                  {upcomingEvents.length === 0 ? (
                    <p className="notification-no-item">No upcoming events.</p>
                  ) : (
                    upcomingEvents.slice(0, 5).map((event) => (
                      <div
                        className="notification-item"
                        key={`event-${event.id}`}
                      >
                        <div className="notification-item-icon">
                          <CalendarDays size={17} />
                        </div>

                        <div>
                          <h4>{event.title}</h4>
                          <p>{formatDate(event.event_date)}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="notification-footer">
                  DreamPlan · Your daily updates
                </div>
              </div>
            )}
          </div>

          <button
            className="profile-circle"
            type="button"
            onClick={() => navigate("/profile")}
            aria-label="Open Profile"
            title="My Profile"
          >
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt="My Profile"
                className="dashboard-profile-photo"
              />
            ) : (
              <UserRound size={21} />
            )}
          </button>
        </div>
      </header>
    </div>
  );
}

export default Dashboard;
