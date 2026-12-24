import API from "../api/axios";
import { setCachedData, getCacheVersion } from "../hooks/useCachedFetch";
import { saveNotificationCache } from "../utils/notificationSync";
import { getHabits, getHabitLogs } from "../api/habits";
import { getVisions } from "../api/vision";
import { getQuickNotes } from "../api/quickNotes";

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

// =========================
// VISION DATA
// =========================

async function fetchVisions() {
  const response = await getVisions();

  const savedVisions = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : [];

  return savedVisions.map((vision) => ({
    id: vision.id,
    title: vision.title,
    description: vision.description || "",
    imageUrl: vision.image_url || null,
    imageData: vision.image_data || null,
    imageContentType: vision.image_content_type || null,
    createdAt: vision.created_at || vision.createdAt || null,
  }));
}

// =========================
// HABITS WITH STREAKS
// =========================

async function fetchHabitsWithStreaks() {
  const habits = await getHabits();

  const streakResults = await Promise.all(
    habits.map(async (habit) => {
      try {
        const response = await API.get(`/habits/${habit.id}/streak`);

        return [
          habit.id,
          response.data?.current_streak ?? response.data?.streak ?? 0,
        ];
      } catch {
        return [habit.id, 0];
      }
    }),
  );

  return {
    habits,
    streaks: Object.fromEntries(streakResults),
  };
}

// =========================
// PREFETCH ALL DATA
// =========================

export async function prefetchData() {
  const today = getTodayDate();
  const currentMonth = today.slice(0, 7);
  const monthStart = `${currentMonth}-01`;

  // Request settings and events once, and use each response twice
  const settingsRequest = API.get("/settings/");
  const eventsRequest = API.get("/events/");

  // Avoid a browser warning if a request fails before its task runs
  settingsRequest.catch(() => {});
  eventsRequest.catch(() => {});

  const getList = async (url) => {
    const response = await API.get(url);

    return Array.isArray(response.data) ? response.data : [];
  };

  const getEvents = async () => {
    const response = await eventsRequest;

    return Array.isArray(response.data) ? response.data : [];
  };

  const tasks = [
    // TODO PAGE
    {
      key: "todos",
      fetcher: () => getList("/todos/"),
    },

    // SETTINGS PAGE (the saved theme is applied here too)
    {
      key: "settings",
      fetcher: async () => {
        const response = await settingsRequest;
        const theme = response.data?.theme || "lavender";

        document.body.setAttribute("data-theme", theme);
        localStorage.setItem("dreamplan-theme", theme);

        return {
          ...(response.data || {}),
          theme,
          date_format: response.data?.date_format || "DD/MM/YYYY",
          week_start: response.data?.week_start || "Monday",
          calendar_view: response.data?.calendar_view || "Monthly",
        };
      },
    },

    // BUDGET PAGE
    {
      key: `budget-limit-${monthStart}`,
      fetcher: async () => {
        try {
          const response = await API.get(`/budget/monthly/${monthStart}`);

          // The Budget page expects only the amount, as text
          return String(response.data?.budget_limit ?? "");
        } catch (error) {
          if (error.response?.status === 404) {
            return "";
          }

          throw error;
        }
      },
    },
    {
      key: `budget-transactions-${monthStart}`,
      fetcher: async () => {
        const response = await API.get("/budget/transactions", {
          params: { month: monthStart },
        });

        return response.data;
      },
    },

    // EVENTS PAGE
    {
      key: "events",
      fetcher: async () => {
        const events = await getEvents();

        saveNotificationCache({ events });

        return events;
      },
    },
    {
      key: "events-upcoming",
      fetcher: async () => {
        const events = await getEvents();

        return events
          .filter((event) => event.event_date?.slice(0, 10) >= today)
          .sort((a, b) => a.event_date.localeCompare(b.event_date));
      },
    },

    // HABIT PAGE
    {
      key: "habits",
      fetcher: fetchHabitsWithStreaks,
    },
    {
      key: `habit-logs-${today}`,
      fetcher: () => getHabitLogs(today),
    },
    {
      key: `habit-monthly-${currentMonth}`,
      fetcher: async () => {
        const [year, month] = currentMonth.split("-").map(Number);

        const response = await API.get("/habits/monthly-history", {
          params: { year, month },
        });

        return response.data;
      },
    },

    // JOURNAL PAGE
    {
      key: "journal",
      fetcher: () => getList("/journal/"),
    },

    // PLANNER PAGE
    {
      key: "planner-plans",
      fetcher: () => getList("/planner/"),
    },
    {
      key: "planner-settings",
      fetcher: async () => {
        const response = await settingsRequest;

        return {
          dateFormat: response.data?.date_format || "DD/MM/YYYY",
          weekStart: response.data?.week_start || "Monday",
          calendarView: response.data?.calendar_view || "Monthly",
        };
      },
    },

    // VISION BOARD PAGE
    {
      key: "visions",
      fetcher: fetchVisions,
    },

    // QUICK NOTES PAGE
    {
      key: "quick-notes",
      fetcher: async () => {
        const response = await getQuickNotes();

        return Array.isArray(response.data) ? response.data : [];
      },
    },
  ];

  // =========================
  // RUN ALL PREFETCH TASKS
  // =========================

  const results = await Promise.allSettled(
    tasks.map(async ({ key, fetcher }) => {
      const version = getCacheVersion(key);
      const data = await fetcher();

      // Do not overwrite changes made while this was loading
      if (version === getCacheVersion(key)) {
        setCachedData(key, data);
      }

      return data;
    }),
  );

  // Log the tasks that failed
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`Prefetch failed for ${tasks[index].key}:`, result.reason);
    }
  });

  return results;
}
