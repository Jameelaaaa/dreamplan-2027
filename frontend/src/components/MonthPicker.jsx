import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import "../component-styling/MonthPicker.css";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getCurrentMonthValue() {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
}

function formatLabel(value) {
  const [year, month] = value.split("-").map(Number);

  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

/**
 * MonthPicker
 *   value     "YYYY-MM"
 *   onChange  called with the new "YYYY-MM"
 */
function MonthPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => Number(value.split("-")[0]));

  const wrapperRef = useRef(null);

  const [selectedYear, selectedMonth] = value.split("-").map(Number);
  const [currentYear, currentMonth] = getCurrentMonthValue()
    .split("-")
    .map(Number);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function togglePicker() {
    if (!open) {
      // Always open on the year of the selected month
      setViewYear(selectedYear);
    }

    setOpen((previous) => !previous);
  }

  function selectMonth(monthIndex) {
    onChange(`${viewYear}-${String(monthIndex + 1).padStart(2, "0")}`);
    setOpen(false);
  }

  function selectThisMonth() {
    onChange(getCurrentMonthValue());
    setOpen(false);
  }

  return (
    <div className="month-picker" ref={wrapperRef}>
      <button
        type="button"
        className="month-picker-trigger"
        onClick={togglePicker}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span>{formatLabel(value)}</span>

        <CalendarDays size={18} />
      </button>

      {open && (
        <div
          className="month-picker-popup"
          role="dialog"
          aria-label="Pick a month"
        >
          {/* YEAR NAVIGATION */}

          <div className="month-picker-header">
            <button
              type="button"
              onClick={() => setViewYear((year) => year - 1)}
              aria-label="Previous year"
            >
              <ChevronLeft size={17} />
            </button>

            <strong>{viewYear}</strong>

            <button
              type="button"
              onClick={() => setViewYear((year) => year + 1)}
              aria-label="Next year"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          {/* MONTH GRID */}

          <div className="month-picker-grid">
            {MONTHS.map((name, index) => {
              const isSelected =
                viewYear === selectedYear && index + 1 === selectedMonth;

              const isCurrent =
                viewYear === currentYear && index + 1 === currentMonth;

              return (
                <button
                  type="button"
                  key={name}
                  className={`month-picker-month ${
                    isSelected ? "selected" : ""
                  } ${isCurrent ? "current" : ""}`}
                  onClick={() => selectMonth(index)}
                >
                  {name}
                </button>
              );
            })}
          </div>

          {/* FOOTER */}

          <div className="month-picker-footer">
            <button type="button" onClick={selectThisMonth}>
              This Month
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MonthPicker;
