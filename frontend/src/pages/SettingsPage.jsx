import { useEffect, useRef, useState } from "react";

import {
  Settings,
  Palette,
  CalendarDays,
  Save,
  RotateCcw,
  Check,
  ChevronRight,
} from "lucide-react";

import API from "../api/axios";
import { useCachedFetch } from "../hooks/useCachedFetch";
import CustomAlert from "../components/CustomAlert";

import "../page-styling/SettingsPage.css";

// =========================
// DEFAULT SETTINGS
// =========================

const defaultSettings = {
  theme: "lavender",
  date_format: "DD/MM/YYYY",
  week_start: "Monday",
  calendar_view: "Monthly",
};

const allowedThemes = ["lavender", "lilac", "dark"];

function getValidTheme(theme) {
  return allowedThemes.includes(theme) ? theme : "lavender";
}

// =========================
// DROPDOWN OPTIONS
// =========================

const DATE_FORMATS = [
  "DD/MM/YYYY",
  "MM/DD/YYYY",
  "YYYY-MM-DD",
  "DD - MM - YYYY",
  "MM - DD - YYYY",
];

const WEEK_STARTS = ["Monday", "Sunday"];

const CALENDAR_VIEWS = ["Monthly", "Weekly"];

// =========================
// CUSTOM DROPDOWN
// =========================

function SettingsDropdown({ id, label, value, options, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div className="settings-dropdown" ref={wrapperRef}>
      <button
        type="button"
        id={id}
        className={`settings-dropdown-trigger ${open ? "active" : ""}`}
        onClick={() => setOpen((previous) => !previous)}
        aria-label={`${label}: ${value}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
      >
        <span>{value}</span>
        <ChevronRight size={16} className="settings-dropdown-chevron" />
      </button>

      {open && !disabled && (
        <div
          className="settings-dropdown-options"
          role="listbox"
          aria-label={label}
        >
          {options.map((option) => (
            <button
              type="button"
              key={option}
              role="option"
              aria-selected={value === option}
              className={`settings-dropdown-option ${
                value === option ? "selected" : ""
              }`}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              <span className="settings-dropdown-dot" />
              <span>{option}</span>
              {value === option && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsPage() {
  // =========================
  // INITIAL SETTINGS
  // =========================

  const initialSettings = {
    ...defaultSettings,
    theme: getValidTheme(localStorage.getItem("dreamplan-theme")),
  };

  // =========================
  // FETCH SAVED SETTINGS
  // =========================

  const fetchSettings = async () => {
    const response = await API.get("/settings/");

    return {
      ...defaultSettings,
      ...response.data,
    };
  };

  const {
    data: cachedSettings,
    setData: setCachedSettings,
    loading,
    error: loadError,
  } = useCachedFetch("settings", fetchSettings, initialSettings);

  // =========================
  // LOCAL EDITABLE SETTINGS
  // =========================

  const [settings, setSettings] = useState(initialSettings);

  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  // Track unsaved changes
  const isDirty = useRef(false);

  // Store previously saved theme
  const savedThemeRef = useRef(initialSettings.theme);

  // =========================
  // LOAD SAVED SETTINGS
  // =========================

  useEffect(() => {
    if (!cachedSettings || isDirty.current) return;

    const savedSettings = {
      ...defaultSettings,
      ...cachedSettings,
    };

    savedSettings.theme = getValidTheme(savedSettings.theme);

    setSettings(savedSettings);

    savedThemeRef.current = savedSettings.theme;

    document.body.setAttribute("data-theme", savedSettings.theme);
  }, [cachedSettings]);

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
  // UPDATE SETTINGS
  // THEME CHANGES IMMEDIATELY
  // =========================

  function updateSetting(key, value) {
    isDirty.current = true;

    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    // Immediately apply selected theme
    if (key === "theme") {
      document.body.setAttribute("data-theme", value);
    }
  }

  // =========================
  // SAVE SETTINGS
  // =========================

  async function saveSettings() {
    if (saving) return;

    try {
      setSaving(true);

      const response = await API.put("/settings/", settings);

      const savedSettings = {
        ...defaultSettings,
        ...response.data,
      };

      savedSettings.theme = getValidTheme(savedSettings.theme);

      // Update editable settings
      setSettings(savedSettings);

      // Update saved settings cache
      setCachedSettings(savedSettings);

      // Update saved theme reference
      savedThemeRef.current = savedSettings.theme;

      // Clear unsaved changes
      isDirty.current = false;

      // Save theme locally
      localStorage.setItem("dreamplan-theme", savedSettings.theme);

      // Apply saved theme
      document.body.setAttribute("data-theme", savedSettings.theme);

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

    if (saving) return;

    try {
      setSaving(true);

      const response = await API.put("/settings/", defaultSettings);

      const resetData = {
        ...defaultSettings,
        ...response.data,
      };

      resetData.theme = getValidTheme(resetData.theme);

      // Update editable settings
      setSettings(resetData);

      // Update saved settings cache
      setCachedSettings(resetData);

      // Update saved theme reference
      savedThemeRef.current = resetData.theme;

      // Clear unsaved changes
      isDirty.current = false;

      // Save default theme locally
      localStorage.setItem("dreamplan-theme", resetData.theme);

      // Apply default theme
      document.body.setAttribute("data-theme", resetData.theme);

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
  // RESTORE SAVED THEME ON UNMOUNT
  // =========================

  useEffect(() => {
    return () => {
      if (isDirty.current) {
        document.body.setAttribute("data-theme", savedThemeRef.current);
      }
    };
  }, []);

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
            confirmText="Yes, Reset"
          />
        )}
      </main>
    );
  }

  // =========================
  // MAIN JSX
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
          {/* LAVENDER DREAM */}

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

          {/* SOFT LILAC */}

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

          {/* DEEP LAVENDER */}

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

            <SettingsDropdown
              id="dateFormat"
              label="Date Format"
              value={settings.date_format}
              options={DATE_FORMATS}
              onChange={(value) => updateSetting("date_format", value)}
              disabled={saving}
            />
          </div>

          {/* WEEK START */}

          <div className="preference-field">
            <label htmlFor="weekStart">Week Starts On</label>

            <SettingsDropdown
              id="weekStart"
              label="Week Starts On"
              value={settings.week_start}
              options={WEEK_STARTS}
              onChange={(value) => updateSetting("week_start", value)}
              disabled={saving}
            />
          </div>

          {/* CALENDAR VIEW */}

          <div className="preference-field">
            <label htmlFor="calendarView">Default Calendar View</label>

            <SettingsDropdown
              id="calendarView"
              label="Default Calendar View"
              value={settings.calendar_view}
              options={CALENDAR_VIEWS}
              onChange={(value) => updateSetting("calendar_view", value)}
              disabled={saving}
            />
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
          confirmText="Yes, Reset"
        />
      )}
    </main>
  );
}

export default SettingsPage;
