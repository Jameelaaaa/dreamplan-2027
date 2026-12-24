import { useCallback, useEffect, useRef, useState } from "react";

const cache = new Map();
const listeners = new Map();

const STORAGE_PREFIX = "dreamplan_cache_";

// Every change to a key gets a new version. A request that started
// before the change holds old data, so its result is ignored.
const versions = new Map();
let session = 0; // changes on logout

export function getCacheVersion(key) {
  return `${session}:${versions.get(key) || 0}`;
}

function getStoredData(key) {
  try {
    const stored = sessionStorage.getItem(STORAGE_PREFIX + key);

    if (stored === null) return { found: false, value: undefined };

    return { found: true, value: JSON.parse(stored) };
  } catch {
    return { found: false, value: undefined };
  }
}

// Look in memory first, then in session storage
function getCachedData(key) {
  if (cache.has(key)) return { found: true, value: cache.get(key) };

  const stored = getStoredData(key);

  if (stored.found) cache.set(key, stored.value);

  return stored;
}

function saveToStorage(key, value) {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (error) {
    console.error("Unable to save cache:", error);
  }
}

// Tell every component that uses this key
function emit(key) {
  listeners.get(key)?.forEach((update) => update(cache.get(key)));
}

export function setCachedData(key, valueOrUpdater) {
  const previous = getCachedData(key).value;

  const next =
    typeof valueOrUpdater === "function"
      ? valueOrUpdater(previous)
      : valueOrUpdater;

  versions.set(key, (versions.get(key) || 0) + 1);
  cache.set(key, next);
  saveToStorage(key, next);
  emit(key);
}

export function clearCachedData() {
  const keys = new Set([...cache.keys(), ...listeners.keys()]);

  session += 1;
  cache.clear();

  try {
    Object.keys(sessionStorage).forEach((storageKey) => {
      if (storageKey.startsWith(STORAGE_PREFIX)) {
        sessionStorage.removeItem(storageKey);
      }
    });
  } catch (error) {
    console.error("Unable to clear stored cache:", error);
  }

  keys.forEach((key) => {
    listeners.get(key)?.forEach((update) => update(undefined));
  });
}

export function useCachedFetch(key, fetcher, initialData = []) {
  const fetcherRef = useRef(fetcher);
  const initialRef = useRef(initialData);
  const activeRequestRef = useRef(0);

  fetcherRef.current = fetcher;

  const [data, setLocalData] = useState(() => {
    const cached = getCachedData(key);

    return cached.found ? cached.value : initialData;
  });

  const [loading, setLoading] = useState(() => !getCachedData(key).found);

  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const requestId = ++activeRequestRef.current;
    const version = getCacheVersion(key);

    try {
      const result = await fetcherRef.current();

      // Ignore older requests
      if (requestId !== activeRequestRef.current) return;

      // Ignore the result if the data changed while we were waiting
      if (version === getCacheVersion(key)) {
        setCachedData(key, result);
      }

      setError("");
    } catch (err) {
      if (requestId !== activeRequestRef.current) return;

      // Show an error only when there is no saved data
      if (!getCachedData(key).found) {
        setError(err.response?.data?.detail || "Unable to load data.");
      }
    } finally {
      if (requestId === activeRequestRef.current) setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    let mounted = true;

    if (!listeners.has(key)) listeners.set(key, new Set());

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

    const cached = getCachedData(key);

    setLocalData(cached.found ? cached.value : initialRef.current);
    setLoading(!cached.found);
    setError("");

    // Get the latest data in the background
    refresh();

    return () => {
      mounted = false;
      activeRequestRef.current++;

      listeners.get(key)?.delete(update);

      if (listeners.get(key)?.size === 0) listeners.delete(key);
    };
  }, [key, refresh]);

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

  return { data, setData, loading, error, refresh };
}
