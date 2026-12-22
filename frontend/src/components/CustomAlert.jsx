import { CheckCircle2, AlertCircle, AlertTriangle, X } from "lucide-react";

import "./CustomAlert.css";

function CustomAlert({
  type = "success",
  title,
  message,
  onClose,
  onConfirm,
  onCancel,
}) {
  const isConfirm = type === "confirm";

  const icons = {
    success: <CheckCircle2 size={30} />,
    error: <AlertCircle size={30} />,
    warning: <AlertTriangle size={30} />,
    confirm: <AlertTriangle size={30} />,
  };

  const heading =
    title ||
    {
      success: "Successfully Done!",
      error: "Something Went Wrong",
      warning: "Please Check",
      confirm: "Are You Sure?",
    }[type] ||
    "Notification";

  return (
    <div className="custom-alert-overlay" onClick={onClose}>
      <div
        className={`custom-alert-box custom-alert-${type}`}
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
      >
        <button
          className="custom-alert-close"
          onClick={onClose}
          aria-label="Close alert"
        >
          <X size={18} />
        </button>

        <div className="custom-alert-icon">{icons[type] || icons.success}</div>

        <h3>{heading}</h3>

        <p>{message}</p>

        <div className="custom-alert-actions">
          {isConfirm ? (
            <>
              <button className="custom-alert-cancel" onClick={onCancel}>
                Cancel
              </button>

              <button className="custom-alert-confirm" onClick={onConfirm}>
                Yes, Delete
              </button>
            </>
          ) : (
            <button className="custom-alert-ok" onClick={onClose}>
              Okay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomAlert;
