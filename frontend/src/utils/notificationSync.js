// const CACHE_KEY = "dreamplan-notification-cache";

// export function getNotificationCache() {
//   try {
//     const saved = localStorage.getItem(CACHE_KEY);

//     return saved
//       ? JSON.parse(saved)
//       : {
//           tasks: [],
//           events: [],
//         };
//   } catch (error) {
//     console.error("Notification cache error:", error);

//     return {
//       tasks: [],
//       events: [],
//     };
//   }
// }

// export function saveNotificationCache(updatedData) {
//   try {
//     const previous = getNotificationCache();

//     const updated = {
//       ...previous,
//       ...updatedData,
//     };

//     localStorage.setItem(CACHE_KEY, JSON.stringify(updated));

//     window.dispatchEvent(
//       new CustomEvent("dreamplan-notifications-updated", {
//         detail: updated,
//       }),
//     );
//   } catch (error) {
//     console.error("Unable to save notification cache:", error);
//   }
// }

// export function clearNotificationCache() {
//   localStorage.removeItem(CACHE_KEY);

//   window.dispatchEvent(
//     new CustomEvent("dreamplan-notifications-updated", {
//       detail: {
//         tasks: [],
//         events: [],
//       },
//     }),
//   );
// }

const USER_ID_KEY = "dreamplan-user-id";

const CACHE_PREFIX = "dreamplan-notification-cache-";

// =========================
// GET CURRENT USER CACHE KEY
// =========================

function getCurrentUserCacheKey() {
  const userId = localStorage.getItem(USER_ID_KEY);

  if (!userId) return null;

  return `${CACHE_PREFIX}${userId}`;
}

// =========================
// EMPTY NOTIFICATION DATA
// =========================

function getEmptyNotificationCache() {
  return {
    tasks: [],
    events: [],
  };
}

// =========================
// GET NOTIFICATION CACHE
// =========================

export function getNotificationCache() {
  try {
    const cacheKey = getCurrentUserCacheKey();

    if (!cacheKey) {
      return getEmptyNotificationCache();
    }

    const saved = localStorage.getItem(cacheKey);

    return saved ? JSON.parse(saved) : getEmptyNotificationCache();
  } catch (error) {
    console.error("Notification cache error:", error);

    return getEmptyNotificationCache();
  }
}

// =========================
// SAVE NOTIFICATION CACHE
// =========================

export function saveNotificationCache(updatedData) {
  try {
    const cacheKey = getCurrentUserCacheKey();

    if (!cacheKey) return;

    const previous = getNotificationCache();

    const updated = {
      ...previous,
      ...updatedData,
    };

    localStorage.setItem(cacheKey, JSON.stringify(updated));

    window.dispatchEvent(
      new CustomEvent("dreamplan-notifications-updated", {
        detail: updated,
      }),
    );
  } catch (error) {
    console.error("Unable to save notification cache:", error);
  }
}

// =========================
// CLEAR NOTIFICATION CACHE
// =========================

export function clearNotificationCache() {
  const cacheKey = getCurrentUserCacheKey();

  if (cacheKey) {
    localStorage.removeItem(cacheKey);
  }

  window.dispatchEvent(
    new CustomEvent("dreamplan-notifications-updated", {
      detail: getEmptyNotificationCache(),
    }),
  );
}
