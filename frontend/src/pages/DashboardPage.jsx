// import { useState, useEffect } from "react";

// import Dashboard from "../components/Dashboard";
// import WelcomeBanner from "../components/WelcomeBanner";
// import DailyProgress from "../components/DailyProgress";
// import TodaysPriorities from "../components/TodaysPriorities";
// import Calendar from "../components/Calendar";
// import UpcomingEvents from "../components/UpcomingEvents";
// import QuickNotesPreview from "../components/QuickNotesPreview";
// import DailyInspiration from "../components/DailyInspiration";

// import API from "../api/axios";
// import "./DashboardPage.css";

// function getTodayDate() {
//   const today = new Date();

//   const year = today.getFullYear();
//   const month = String(today.getMonth() + 1).padStart(2, "0");
//   const day = String(today.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// }

// function DashboardPage() {
//   const [tasks, setTasks] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     let isActive = true;
//     let lastCheckedDate = getTodayDate();

//     async function fetchTodayTasks() {
//       try {
//         const response = await API.get("/todos/");

//         const today = getTodayDate();

//         const todayTasks = response.data.filter(
//           (task) => task.due_date === today,
//         );

//         if (isActive) {
//           setTasks(todayTasks);
//         }
//       } catch (error) {
//         console.error("Unable to load dashboard tasks:", error);
//       } finally {
//         if (isActive) {
//           setLoading(false);
//         }
//       }
//     }

//     // Load today's tasks when Dashboard opens
//     fetchTodayTasks();

//     // Automatically check when the date changes
//     const interval = setInterval(() => {
//       const currentDate = getTodayDate();

//       if (currentDate !== lastCheckedDate) {
//         lastCheckedDate = currentDate;
//         fetchTodayTasks();
//       }
//     }, 60000);

//     // Refresh tasks when the user returns to the tab
//     function handleVisibilityChange() {
//       if (document.visibilityState === "visible") {
//         lastCheckedDate = getTodayDate();
//         fetchTodayTasks();
//       }
//     }

//     document.addEventListener("visibilitychange", handleVisibilityChange);

//     return () => {
//       isActive = false;
//       clearInterval(interval);

//       document.removeEventListener("visibilitychange", handleVisibilityChange);
//     };
//   }, []);

//   const completedTasks = tasks.filter((task) => task.is_completed).length;

//   return (
//     <main className="main-content dashboard-page">
//       <Dashboard />

//       <WelcomeBanner />

//       <div className="dashboard-grid">
//         <DailyProgress completed={completedTasks} total={tasks.length} />

//         <TodaysPriorities tasks={tasks} setTasks={setTasks} loading={loading} />
//       </div>

//       {/* Calendar on the left, Events + Inspiration stacked on the right */}
//       <div className="bottom-dashboard-grid">
//         <Calendar />

//         <div className="side-stack">
//           <div className="side-stack-events">
//             <UpcomingEvents />
//           </div>

//           <div className="side-stack-inspiration">
//             <DailyInspiration />
//           </div>
//         </div>
//       </div>

//       {/* Quick notes take the full width */}
//       <div className="notes-row">
//         <QuickNotesPreview />
//       </div>
//     </main>
//   );
// }

// export default DashboardPage;

import { useState, useEffect } from "react";

import Dashboard from "../components/Dashboard";
import WelcomeBanner from "../components/WelcomeBanner";
import DailyProgress from "../components/DailyProgress";
import TodaysPriorities from "../components/TodaysPriorities";
import Calendar from "../components/Calendar";
import UpcomingEvents from "../components/UpcomingEvents";
import QuickNotesPreview from "../components/QuickNotesPreview";
import DailyInspiration from "../components/DailyInspiration";

import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import "./DashboardPage.css";

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Same key as the Calendar, so both share one cached list
const fetchTodos = () => API.get("/todos/").then((response) => response.data);

function DashboardPage() {
  const {
    data: todos,
    setData: setTodos,
    loading,
    refresh,
  } = useCachedFetch("todos", fetchTodos);

  const [today, setToday] = useState(getTodayDate);

  // Keep "today" correct when the date changes or the tab is opened again
  useEffect(() => {
    const interval = setInterval(() => {
      setToday(getTodayDate());
    }, 60000);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        setToday(getTodayDate());
        refresh();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refresh]);

  const tasks = todos.filter((task) => task.due_date === today);

  // TodaysPriorities updates only today's tasks; this merges them back
  // into the full cached list.
  function setTasks(updater) {
    setTodos((previousTodos) => {
      const todayTasks = previousTodos.filter(
        (task) => task.due_date === today,
      );

      const nextTasks =
        typeof updater === "function" ? updater(todayTasks) : updater;

      const updatedById = new Map(nextTasks.map((task) => [task.id, task]));

      return previousTodos.map((task) => updatedById.get(task.id) ?? task);
    });
  }

  const completedTasks = tasks.filter((task) => task.is_completed).length;

  return (
    <main className="main-content dashboard-page">
      <Dashboard />

      <WelcomeBanner />

      <div className="dashboard-grid">
        <DailyProgress completed={completedTasks} total={tasks.length} />

        <TodaysPriorities tasks={tasks} setTasks={setTasks} loading={loading} />
      </div>

      {/* Calendar on the left, Events + Inspiration stacked on the right */}
      <div className="bottom-dashboard-grid">
        <Calendar />

        <div className="side-stack">
          <div className="side-stack-events">
            <UpcomingEvents />
          </div>

          <div className="side-stack-inspiration">
            <DailyInspiration />
          </div>
        </div>
      </div>

      {/* Quick notes take the full width */}
      <div className="notes-row">
        <QuickNotesPreview />
      </div>
    </main>
  );
}

export default DashboardPage;
