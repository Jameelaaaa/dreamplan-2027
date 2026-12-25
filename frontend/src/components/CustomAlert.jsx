import { CheckCircle2, AlertCircle, AlertTriangle, X } from "lucide-react";

import "../component-styling/CustomAlert.css";

function CustomAlert({
  type = "success",
  title,
  message,
  onClose,
  onConfirm,
  onCancel,
  confirmText = "Yes, Delete",
  cancelText = "Cancel",
  closeOnOverlay = true,
}) {
  const isConfirm = type === "confirm";

  const icons = {
    success: <CheckCircle2 size={31} strokeWidth={1.8} />,
    error: <AlertCircle size={31} strokeWidth={1.8} />,
    warning: <AlertTriangle size={31} strokeWidth={1.8} />,
    confirm: <AlertTriangle size={31} strokeWidth={1.8} />,
  };

  const defaultHeadings = {
    success: "Successfully Done!",
    error: "Something Went Wrong",
    warning: "Please Check",
    confirm: "Are You Sure?",
  };

  const heading = title || defaultHeadings[type] || "Notification";

  function handleOverlayClick() {
    if (closeOnOverlay && onClose) {
      onClose();
    }
  }

  return (
    <div className="custom-alert-overlay" onClick={handleOverlayClick}>
      <div
        className={`custom-alert-box custom-alert-${type}`}
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="custom-alert-heading"
        aria-describedby="custom-alert-message"
      >
        {/* CLOSE BUTTON */}

        <button
          type="button"
          className="custom-alert-close"
          onClick={onClose}
          aria-label="Close alert"
        >
          <X size={18} />
        </button>

        {/* ICON */}

        <div className="custom-alert-icon">{icons[type] || icons.success}</div>

        {/* HEADING */}

        <h3 id="custom-alert-heading">{heading}</h3>

        {/* MESSAGE */}

        <p id="custom-alert-message">{message}</p>

        {/* ACTION BUTTONS */}

        <div className="custom-alert-actions">
          {isConfirm ? (
            <>
              <button
                type="button"
                className="custom-alert-cancel"
                onClick={onCancel || onClose}
              >
                {cancelText}
              </button>

              <button
                type="button"
                className="custom-alert-confirm"
                onClick={onConfirm}
              >
                {confirmText}
              </button>
            </>
          ) : (
            <button type="button" className="custom-alert-ok" onClick={onClose}>
              Okay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomAlert;
