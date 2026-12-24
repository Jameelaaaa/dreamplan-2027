import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import "./index.css";
import "./scrollbar.css";

// Apply the saved theme before rendering the application
document.body.setAttribute(
  "data-theme",
  localStorage.getItem("dreamplan-theme") || "lavender",
);

// Calculate how long the loading screen has been visible
const elapsed = Date.now() - (window.dreamplanLoaderStart || Date.now());

// Ensure the loading screen stays visible for at least 2 seconds
const remaining = Math.max(
  0,
  (window.dreamplanMinimumLoaderTime || 2000) - elapsed,
);

// Render the React application after the loading screen finishes
setTimeout(() => {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>,
  );
}, remaining);
