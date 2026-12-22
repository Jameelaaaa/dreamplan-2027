// import { useCallback, useEffect, useRef, useState } from "react";

// // =========================
// // In-memory cache shared by the whole app.
// // It lives as long as the browser tab is open, so moving between
// // pages shows the last data instantly (no loader), while fresh data
// // is fetched silently in the background.
// // =========================

// const cache = new Map(); // key -> data
// const listeners = new Map(); // key -> Set of update functions

// function emit(key) {
//   const subscribers = listeners.get(key);

//   if (!subscribers) return;

//   subscribers.forEach((update) => update(cache.get(key)));
// }

// // Update the cache from anywhere (all components using this key update too)
// export function setCachedData(key, valueOrUpdater) {
//   const previous = cache.get(key);

//   const next =
//     typeof valueOrUpdater === "function"
//       ? valueOrUpdater(previous)
//       : valueOrUpdater;

//   cache.set(key, next);
//   emit(key);
// }

// // Call on logout / login so the next user never sees old data
// export function clearCachedData() {
//   cache.clear();
// }

// /**
//  * useCachedFetch(key, fetcher, initialData)
//  *
//  * key         unique name for this data, e.g. "todos"
//  * fetcher     async function that RETURNS the data (not the axios response)
//  * initialData what to show before anything has loaded
//  *
//  * returns { data, setData, loading, error, refresh }
//  *   loading  true ONLY the very first time (when nothing is cached yet)
//  */
// export function useCachedFetch(key, fetcher, initialData = []) {
//   const fetcherRef = useRef(fetcher);
//   const initialRef = useRef(initialData);
//   const isActiveRef = useRef(true);

//   fetcherRef.current = fetcher;

//   const [data, setLocalData] = useState(() =>
//     cache.has(key) ? cache.get(key) : initialData,
//   );

//   const [loading, setLoading] = useState(() => !cache.has(key));
//   const [error, setError] = useState("");

//   const refresh = useCallback(async () => {
//     try {
//       const result = await fetcherRef.current();

//       // Always save to the cache, even if this component already unmounted
//       setCachedData(key, result);

//       if (isActiveRef.current) {
//         setError("");
//       }
//     } catch (err) {
//       // Keep showing cached data if we have it; only show an error when empty
//       if (isActiveRef.current && !cache.has(key)) {
//         setError(err.response?.data?.detail || "Unable to load data.");
//       }
//     } finally {
//       if (isActiveRef.current) {
//         setLoading(false);
//       }
//     }
//   }, [key]);

//   useEffect(() => {
//     isActiveRef.current = true;

//     // Stay in sync with every other component using the same key
//     if (!listeners.has(key)) {
//       listeners.set(key, new Set());
//     }

//     const update = (value) => setLocalData(value);

//     listeners.get(key).add(update);

//     // Key changed (for example a different month): switch to that key's
//     // cached data, or show the loader and reset if nothing is cached yet
//     if (cache.has(key)) {
//       setLocalData(cache.get(key));
//       setLoading(false);
//     } else {
//       setLocalData(initialRef.current);
//       setLoading(true);
//     }

//     setError("");

//     // Silent background refresh (shows cached data meanwhile)
//     refresh();

//     return () => {
//       isActiveRef.current = false;
//       listeners.get(key)?.delete(update);
//     };
//   }, [key, refresh]);

//   const setData = useCallback(
//     (valueOrUpdater) => {
//       setCachedData(key, (previous) => {
//         const current = previous === undefined ? initialRef.current : previous;

//         return typeof valueOrUpdater === "function"
//           ? valueOrUpdater(current)
//           : valueOrUpdater;
//       });
//     },
//     [key],
//   );

//   return { data, setData, loading, error, refresh };
// }

import { useCallback, useEffect, useRef, useState } from "react";

// =========================
// CACHE SETTINGS
// =========================

const cache = new Map();
const listeners = new Map();

const STORAGE_PREFIX = "dreamplan_cache_";

// =========================
// READ DATA FROM SESSION STORAGE
// =========================

function getStoredData(key) {
  try {
    const stored = sessionStorage.getItem(STORAGE_PREFIX + key);

    if (stored === null) {
      return {
        found: false,
        value: undefined,
      };
    }

    return {
      found: true,
      value: JSON.parse(stored),
    };
  } catch (error) {
    return {
      found: false,
      value: undefined,
    };
  }
}

// =========================
// GET DATA FROM CACHE
// =========================

function getCachedData(key) {
  if (cache.has(key)) {
    return {
      found: true,
      value: cache.get(key),
    };
  }

  const stored = getStoredData(key);

  if (stored.found) {
    cache.set(key, stored.value);
  }

  return stored;
}

// =========================
// SAVE DATA TO SESSION STORAGE
// =========================

function saveToStorage(key, value) {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (error) {
    console.error("Unable to save cache:", error);
  }
}

// =========================
// NOTIFY COMPONENTS
// =========================

function emit(key) {
  const subscribers = listeners.get(key);

  if (!subscribers) return;

  subscribers.forEach((update) => {
    update(cache.get(key));
  });
}

// =========================
// UPDATE CACHE
// =========================

export function setCachedData(key, valueOrUpdater) {
  const cached = getCachedData(key);
  const previous = cached.value;

  const next =
    typeof valueOrUpdater === "function"
      ? valueOrUpdater(previous)
      : valueOrUpdater;

  cache.set(key, next);

  saveToStorage(key, next);

  emit(key);
}

// =========================
// CLEAR ALL CACHED DATA
// =========================

export function clearCachedData() {
  const keys = new Set([...cache.keys(), ...listeners.keys()]);

  cache.clear();

  // Remove saved data from session storage
  try {
    Object.keys(sessionStorage).forEach((storageKey) => {
      if (storageKey.startsWith(STORAGE_PREFIX)) {
        sessionStorage.removeItem(storageKey);
      }
    });
  } catch (error) {
    console.error("Unable to clear stored cache:", error);
  }

  // Notify all subscribed components
  keys.forEach((key) => {
    const subscribers = listeners.get(key);

    if (subscribers) {
      subscribers.forEach((update) => update(undefined));
    }
  });
}

// =========================
// CUSTOM HOOK
// =========================

export function useCachedFetch(key, fetcher, initialData = []) {
  const fetcherRef = useRef(fetcher);
  const initialRef = useRef(initialData);
  const activeRequestRef = useRef(0);

  fetcherRef.current = fetcher;

  // Get existing data from memory or session storage
  const [data, setLocalData] = useState(() => {
    const cached = getCachedData(key);

    return cached.found ? cached.value : initialData;
  });

  const [loading, setLoading] = useState(() => {
    return !getCachedData(key).found;
  });

  const [error, setError] = useState("");

  // =========================
  // REFRESH DATA
  // =========================

  const refresh = useCallback(async () => {
    const requestId = ++activeRequestRef.current;

    try {
      const result = await fetcherRef.current();

      // Ignore older requests
      if (requestId !== activeRequestRef.current) return;

      // Update memory and session storage
      setCachedData(key, result);

      setError("");
    } catch (err) {
      if (requestId !== activeRequestRef.current) return;

      const cached = getCachedData(key);

      // Show error only when no cached data exists
      if (!cached.found) {
        setError(err.response?.data?.detail || "Unable to load data.");
      }
    } finally {
      if (requestId === activeRequestRef.current) {
        setLoading(false);
      }
    }
  }, [key]);

  // =========================
  // SUBSCRIBE TO CACHE
  // =========================

  useEffect(() => {
    let mounted = true;

    if (!listeners.has(key)) {
      listeners.set(key, new Set());
    }

    const update = (value) => {
      if (!mounted) return;

      if (value === undefined) {
        setLocalData(initialRef.current);
        setLoading(true);
        setError("");
      } else {
        setLocalData(value);
        setLoading(false);
      }
    };

    listeners.get(key).add(update);

    // Check memory cache and session storage
    const cached = getCachedData(key);

    if (cached.found) {
      setLocalData(cached.value);
      setLoading(false);
    } else {
      setLocalData(initialRef.current);
      setLoading(true);
    }

    setError("");

    // Fetch latest data in background
    refresh();

    return () => {
      mounted = false;

      activeRequestRef.current++;

      listeners.get(key)?.delete(update);

      if (listeners.get(key)?.size === 0) {
        listeners.delete(key);
      }
    };
  }, [key, refresh]);

  // =========================
  // UPDATE DATA
  // =========================

  const setData = useCallback(
    (valueOrUpdater) => {
      setCachedData(key, (previous) => {
        const current = previous === undefined ? initialRef.current : previous;

        return typeof valueOrUpdater === "function"
          ? valueOrUpdater(current)
          : valueOrUpdater;
      });
    },
    [key],
  );

  // =========================
  // RETURN VALUES
  // =========================

  return {
    data,
    setData,
    loading,
    error,
    refresh,
  };
}
