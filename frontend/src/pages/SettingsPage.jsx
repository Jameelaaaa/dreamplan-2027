// import { useState, useEffect } from "react";

// import {
//   Settings,
//   Palette,
//   CalendarDays,
//   Save,
//   RotateCcw,
//   Check,
// } from "lucide-react";

// import API from "../api/axios";
// import "./SettingsPage.css";

// const defaultSettings = {
//   theme: "lavender",
//   date_format: "DD/MM/YYYY",
//   week_start: "Monday",
//   calendar_view: "Monthly",
// };

// function SettingsPage() {
//   const [settings, setSettings] = useState(defaultSettings);

//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);

//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");

//   // =========================
//   // LOAD SETTINGS FROM BACKEND
//   // =========================

//   useEffect(() => {
//     let isActive = true;

//     async function loadSettings() {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await API.get("/settings/");

//         if (!isActive) return;

//         setSettings({
//           ...defaultSettings,
//           ...response.data,
//         });

//         localStorage.setItem("dreamplan-theme", response.data.theme);

//         document.body.setAttribute("data-theme", response.data.theme);
//       } catch (err) {
//         if (isActive) {
//           setError(
//             err.response?.data?.detail || "Unable to load your settings.",
//           );
//         }
//       } finally {
//         if (isActive) {
//           setLoading(false);
//         }
//       }
//     }

//     loadSettings();

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   // =========================
//   // APPLY THEME
//   // =========================

//   useEffect(() => {
//     document.body.setAttribute("data-theme", settings.theme);

//     localStorage.setItem("dreamplan-theme", settings.theme);
//   }, [settings.theme]);

//   // =========================
//   // UPDATE INDIVIDUAL SETTINGS
//   // =========================

//   function updateSetting(key, value) {
//     setSettings((previous) => ({
//       ...previous,
//       [key]: value,
//     }));

//     setMessage("");
//     setError("");
//   }

//   // =========================
//   // SAVE SETTINGS TO BACKEND
//   // =========================

//   async function saveSettings() {
//     try {
//       setSaving(true);
//       setError("");
//       setMessage("");

//       const response = await API.put("/settings/", settings);

//       setSettings(response.data);

//       localStorage.setItem("dreamplan-theme", response.data.theme);

//       document.body.setAttribute("data-theme", response.data.theme);

//       setMessage("Your settings have been saved successfully!");
//     } catch (err) {
//       setError(err.response?.data?.detail || "Unable to save your settings.");
//     } finally {
//       setSaving(false);
//     }
//   }

//   // =========================
//   // RESET SETTINGS IN BACKEND
//   // =========================

//   async function resetSettings() {
//     try {
//       setSaving(true);
//       setError("");
//       setMessage("");

//       const response = await API.put("/settings/", defaultSettings);

//       setSettings(response.data);

//       localStorage.setItem("dreamplan-theme", response.data.theme);

//       document.body.setAttribute("data-theme", response.data.theme);

//       setMessage("Settings restored to default!");
//     } catch (err) {
//       setError(err.response?.data?.detail || "Unable to reset your settings.");
//     } finally {
//       setSaving(false);
//     }
//   }

//   // =========================
//   // JSX
//   // =========================

//   return (
//     <main className="main-content settings-page">
//       {/* PAGE HEADING */}

//       <div className="settings-title">
//         <span className="card-subtitle">MAKE IT YOUR OWN</span>

//         <h1 className="settings-main-heading">
//           <Settings size={26} />
//           Settings
//         </h1>

//         <p>Personalise your DreamPlan experience.</p>
//       </div>

//       {/* LOADING */}

//       {loading ? (
//         <div className="page-loader-wrapper">
//           <span className="page-loader"></span>
//         </div>
//       ) : (
//         <>
//           {/* APPEARANCE */}

//           <section className="settings-card">
//             <div className="settings-card-heading">
//               <Palette size={21} />

//               <div>
//                 <h3>Appearance</h3>
//                 <p>Choose your favourite colour theme.</p>
//               </div>
//             </div>

//             <div className="theme-options">
//               <button
//                 type="button"
//                 className={`theme-option lavender ${
//                   settings.theme === "lavender" ? "selected" : ""
//                 }`}
//                 onClick={() => updateSetting("theme", "lavender")}
//                 disabled={saving}
//               >
//                 <span className="theme-preview lavender-preview"></span>

//                 <span>
//                   <strong>Lavender Dream</strong>
//                   <small>Soft lavender shades</small>
//                 </span>

//                 {settings.theme === "lavender" && <Check size={18} />}
//               </button>

//               <button
//                 type="button"
//                 className={`theme-option lilac ${
//                   settings.theme === "lilac" ? "selected" : ""
//                 }`}
//                 onClick={() => updateSetting("theme", "lilac")}
//                 disabled={saving}
//               >
//                 <span className="theme-preview lilac-preview"></span>

//                 <span>
//                   <strong>Soft Lilac</strong>
//                   <small>Light lilac shades</small>
//                 </span>

//                 {settings.theme === "lilac" && <Check size={18} />}
//               </button>

//               <button
//                 type="button"
//                 className={`theme-option dark ${
//                   settings.theme === "dark" ? "selected" : ""
//                 }`}
//                 onClick={() => updateSetting("theme", "dark")}
//                 disabled={saving}
//               >
//                 <span className="theme-preview dark-preview"></span>

//                 <span>
//                   <strong>Deep Lavender</strong>
//                   <small>Deeper purple shades</small>
//                 </span>

//                 {settings.theme === "dark" && <Check size={18} />}
//               </button>
//             </div>
//           </section>

//           {/* GENERAL PREFERENCES */}

//           <section className="settings-card">
//             <div className="settings-card-heading">
//               <CalendarDays size={21} />

//               <div>
//                 <h3>General Preferences</h3>
//                 <p>Choose how your planner displays dates and calendars.</p>
//               </div>
//             </div>

//             <div className="preferences-grid">
//               {/* DATE FORMAT */}

//               <div className="preference-field">
//                 <label htmlFor="dateFormat">Date Format</label>

//                 <select
//                   id="dateFormat"
//                   value={settings.date_format}
//                   onChange={(e) => updateSetting("date_format", e.target.value)}
//                   disabled={saving}
//                 >
//                   <option value="DD/MM/YYYY">DD/MM/YYYY</option>

//                   <option value="MM/DD/YYYY">MM/DD/YYYY</option>

//                   <option value="YYYY-MM-DD">YYYY-MM-DD</option>

//                   <option value="DD - MM - YYYY">DD - MM - YYYY</option>
//                 </select>
//               </div>

//               {/* WEEK START */}

//               <div className="preference-field">
//                 <label htmlFor="weekStart">Week Starts On</label>

//                 <select
//                   id="weekStart"
//                   value={settings.week_start}
//                   onChange={(e) => updateSetting("week_start", e.target.value)}
//                   disabled={saving}
//                 >
//                   <option value="Monday">Monday</option>
//                   <option value="Sunday">Sunday</option>
//                 </select>
//               </div>

//               {/* CALENDAR VIEW */}

//               <div className="preference-field">
//                 <label htmlFor="calendarView">Default Calendar View</label>

//                 <select
//                   id="calendarView"
//                   value={settings.calendar_view}
//                   onChange={(e) =>
//                     updateSetting("calendar_view", e.target.value)
//                   }
//                   disabled={saving}
//                 >
//                   <option value="Monthly">Monthly</option>
//                   <option value="Weekly">Weekly</option>
//                 </select>
//               </div>
//             </div>
//           </section>

//           {/* ACTION BUTTONS */}

//           <div className="settings-actions">
//             <button
//               type="button"
//               className="settings-save-button"
//               onClick={saveSettings}
//               disabled={saving}
//             >
//               <Save size={17} />
//               {saving ? "Saving..." : "Save Settings"}
//             </button>

//             <button
//               type="button"
//               className="settings-reset-button"
//               onClick={resetSettings}
//               disabled={saving}
//             >
//               <RotateCcw size={16} />
//               Reset to Default
//             </button>
//           </div>
//         </>
//       )}

//       {/* ERROR */}

//       {error && <p className="auth-error">{error}</p>}

//       {/* SUCCESS MESSAGE */}

//       {message && (
//         <p className="settings-message">
//           <Check size={16} />
//           {message}
//         </p>
//       )}
//     </main>
//   );
// }

// export default SettingsPage;

import { useEffect, useState } from "react";

import {
  Settings,
  Palette,
  CalendarDays,
  Save,
  RotateCcw,
  Check,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import CustomAlert from "../components/CustomAlert";

import "./SettingsPage.css";

const defaultSettings = {
  theme: "lavender",
  date_format: "DD/MM/YYYY",
  week_start: "Monday",
  calendar_view: "Monthly",
};

function SettingsPage() {
  // =========================
  // INITIAL SETTINGS
  // =========================

  const initialSettings = {
    ...defaultSettings,
    theme: localStorage.getItem("dreamplan-theme") || defaultSettings.theme,
  };

  // =========================
  // FETCH SETTINGS WITH CACHE
  // =========================

  const fetchSettings = async () => {
    const response = await API.get("/settings/");

    return {
      ...defaultSettings,
      ...response.data,
    };
  };

  const {
    data: settings,
    setData: setSettings,
    loading,
    error: loadError,
  } = useCachedFetch("settings", fetchSettings, initialSettings);

  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  // =========================
  // CUSTOM ALERT
  // =========================

  function showAlert(type, message, titleText, extra = {}) {
    setAlert({
      type,
      title: titleText,
      message,
      ...extra,
    });
  }

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // APPLY THEME
  // =========================

  useEffect(() => {
    if (!settings?.theme) return;

    document.body.setAttribute("data-theme", settings.theme);

    localStorage.setItem("dreamplan-theme", settings.theme);
  }, [settings?.theme]);

  // =========================
  // UPDATE INDIVIDUAL SETTINGS
  // =========================

  function updateSetting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  // =========================
  // SAVE SETTINGS
  // =========================

  async function saveSettings() {
    try {
      setSaving(true);

      const response = await API.put("/settings/", settings);

      setSettings({
        ...defaultSettings,
        ...response.data,
      });

      showAlert(
        "success",
        "Your settings have been saved successfully!",
        "Settings Saved",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to save your settings.",
        "Save Failed",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // RESET SETTINGS
  // =========================

  function resetSettings() {
    setAlert({
      type: "confirm",
      title: "Reset Settings?",
      message:
        "Are you sure you want to restore all settings to their default values?",
      onConfirm: confirmResetSettings,
    });
  }

  async function confirmResetSettings() {
    closeAlert();

    try {
      setSaving(true);

      const response = await API.put("/settings/", defaultSettings);

      setSettings({
        ...defaultSettings,
        ...response.data,
      });

      showAlert(
        "success",
        "Your settings have been restored to their default values!",
        "Settings Reset",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to reset your settings.",
        "Reset Failed",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <main className="main-content settings-page">
        <div className="settings-title">
          <span className="card-subtitle">MAKE IT YOUR OWN</span>

          <h1 className="settings-main-heading">
            <Settings size={26} />
            Settings
          </h1>

          <p>Personalise your DreamPlan experience.</p>
        </div>

        <div className="page-loader-wrapper">
          <span className="page-loader"></span>
        </div>

        {loadError && <p className="auth-error">{loadError}</p>}

        {alert && (
          <CustomAlert
            type={alert.type}
            title={alert.title}
            message={alert.message}
            onClose={closeAlert}
            onCancel={closeAlert}
            onConfirm={alert.onConfirm}
          />
        )}
      </main>
    );
  }

  // =========================
  // JSX
  // =========================

  return (
    <main className="main-content settings-page">
      {/* PAGE HEADING */}

      <div className="settings-title">
        <span className="card-subtitle">MAKE IT YOUR OWN</span>

        <h1 className="settings-main-heading">
          <Settings size={26} />
          Settings
        </h1>

        <p>Personalise your DreamPlan experience.</p>
      </div>

      {/* APPEARANCE */}

      <section className="settings-card">
        <div className="settings-card-heading">
          <Palette size={21} />

          <div>
            <h3>Appearance</h3>
            <p>Choose your favourite colour theme.</p>
          </div>
        </div>

        <div className="theme-options">
          <button
            type="button"
            className={`theme-option lavender ${
              settings.theme === "lavender" ? "selected" : ""
            }`}
            onClick={() => updateSetting("theme", "lavender")}
            disabled={saving}
          >
            <span className="theme-preview lavender-preview"></span>

            <span>
              <strong>Lavender Dream</strong>
              <small>Soft lavender shades</small>
            </span>

            {settings.theme === "lavender" && <Check size={18} />}
          </button>

          <button
            type="button"
            className={`theme-option lilac ${
              settings.theme === "lilac" ? "selected" : ""
            }`}
            onClick={() => updateSetting("theme", "lilac")}
            disabled={saving}
          >
            <span className="theme-preview lilac-preview"></span>

            <span>
              <strong>Soft Lilac</strong>
              <small>Light lilac shades</small>
            </span>

            {settings.theme === "lilac" && <Check size={18} />}
          </button>

          <button
            type="button"
            className={`theme-option dark ${
              settings.theme === "dark" ? "selected" : ""
            }`}
            onClick={() => updateSetting("theme", "dark")}
            disabled={saving}
          >
            <span className="theme-preview dark-preview"></span>

            <span>
              <strong>Deep Lavender</strong>
              <small>Deeper purple shades</small>
            </span>

            {settings.theme === "dark" && <Check size={18} />}
          </button>
        </div>
      </section>

      {/* GENERAL PREFERENCES */}

      <section className="settings-card">
        <div className="settings-card-heading">
          <CalendarDays size={21} />

          <div>
            <h3>General Preferences</h3>
            <p>Choose how your planner displays dates and calendars.</p>
          </div>
        </div>

        <div className="preferences-grid">
          {/* DATE FORMAT */}

          <div className="preference-field">
            <label htmlFor="dateFormat">Date Format</label>

            <select
              id="dateFormat"
              value={settings.date_format}
              onChange={(e) => updateSetting("date_format", e.target.value)}
              disabled={saving}
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              <option value="DD - MM - YYYY">DD - MM - YYYY</option>
            </select>
          </div>

          {/* WEEK START */}

          <div className="preference-field">
            <label htmlFor="weekStart">Week Starts On</label>

            <select
              id="weekStart"
              value={settings.week_start}
              onChange={(e) => updateSetting("week_start", e.target.value)}
              disabled={saving}
            >
              <option value="Monday">Monday</option>
              <option value="Sunday">Sunday</option>
            </select>
          </div>

          {/* CALENDAR VIEW */}

          <div className="preference-field">
            <label htmlFor="calendarView">Default Calendar View</label>

            <select
              id="calendarView"
              value={settings.calendar_view}
              onChange={(e) => updateSetting("calendar_view", e.target.value)}
              disabled={saving}
            >
              <option value="Monthly">Monthly</option>
              <option value="Weekly">Weekly</option>
            </select>
          </div>
        </div>
      </section>

      {/* ACTION BUTTONS */}

      <div className="settings-actions">
        <button
          type="button"
          className="settings-save-button"
          onClick={saveSettings}
          disabled={saving}
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Settings"}
        </button>

        <button
          type="button"
          className="settings-reset-button"
          onClick={resetSettings}
          disabled={saving}
        >
          <RotateCcw size={16} />
          Reset to Default
        </button>
      </div>

      {/* LOADING ERROR */}

      {loadError && <p className="auth-error">{loadError}</p>}

      {/* CUSTOM ALERT */}

      {alert && (
        <CustomAlert
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={closeAlert}
          onCancel={closeAlert}
          onConfirm={alert.onConfirm}
        />
      )}
    </main>
  );
}

export default SettingsPage;
