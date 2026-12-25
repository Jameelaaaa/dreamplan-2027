import axios from "axios";
import { clearCachedData } from "../hooks/useCachedFetch";

const API = axios.create({
  baseURL:
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
      ? "http://localhost:8000"
      : "https://dreamplan-2027-backend.vercel.app",

  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach login token to API requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("dreamplan-token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // FormData uploads must use multipart/form-data.
  // Let the browser/Axios add the correct boundary.
  if (config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }

  return config;
});

// Automatically log out if the token has expired or is invalid
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthRequest =
      url.includes("/auth/login") || url.includes("/auth/signup");

    if (
      error.response?.status === 401 &&
      !isAuthRequest &&
      localStorage.getItem("dreamplan-token")
    ) {
      localStorage.removeItem("dreamplan-token");
      localStorage.removeItem("dreamplan-user-id");
      localStorage.removeItem("dreamplan-name");
      clearCachedData();

      window.location.replace("/login");
    }

    return Promise.reject(error);
  },
);

export default API;
