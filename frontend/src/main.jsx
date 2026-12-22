import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import "./index.css";
import "./scrollbar.css";

// Saved theme ko app render hone se pehle lagayein
document.body.setAttribute(
  "data-theme",
  localStorage.getItem("dreamplan-theme") || "lavender",
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
