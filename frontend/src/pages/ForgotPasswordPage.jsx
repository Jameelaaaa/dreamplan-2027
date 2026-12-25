
import "../page-styling/ForgotPasswordPage.css";

import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Flower2,
  Heart,
  Leaf,
  Sparkles,
  Eye,
  EyeOff,
  ArrowLeft,
  Mail,
  ShieldCheck,
  LockKeyhole,
} from "lucide-react";

import {
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../api/auth";

import CustomAlert from "../components/CustomAlert";

function ForgotPasswordPage() {
  const navigate = useNavigate();

  // =========================
  // FORM STATES
  // =========================

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const otpInputRefs = useRef([]);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // =========================
  // UI STATES
  // =========================

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [alert, setAlert] = useState(null);

  // =========================
  // ALERT HANDLER
  // =========================

  const showAlert = (type, title, message, onClose = null) => {
    setAlert({
      type,
      title,
      message,
      onClose,
    });
  };

  const closeAlert = () => {
    const callback = alert?.onClose;

    setAlert(null);

    if (callback) {
      callback();
    }
  };

  // =========================
  // GET ERROR MESSAGE
  // =========================

  const getErrorMessage = (error, fallback) => {
    return error.response?.data?.detail || error.message || fallback;
  };

  // =========================
  // OTP BOX HANDLERS
  // =========================

  const handleOTPChange = (value, index) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    const otpArray = otp.split("");

    otpArray[index] = digit;

    const updatedOTP = otpArray.join("").slice(0, 6);

    setOtp(updatedOTP);

    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOTPKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      e.preventDefault();

      const otpArray = otp.split("");

      if (otpArray[index]) {
        otpArray[index] = "";
        setOtp(otpArray.join(""));
      } else if (index > 0) {
        otpArray[index - 1] = "";
        setOtp(otpArray.join(""));
        otpInputRefs.current[index - 1]?.focus();
      }
    }

    if (e.key === "ArrowLeft" && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOTPPaste = (e, index) => {
    e.preventDefault();

    const pastedOTP = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedOTP) return;

    const otpArray = otp.split("");

    pastedOTP.split("").forEach((digit, i) => {
      if (index + i < 6) {
        otpArray[index + i] = digit;
      }
    });

    const updatedOTP = otpArray.join("").slice(0, 6);

    setOtp(updatedOTP);

    const nextIndex = Math.min(index + pastedOTP.length, 5);

    otpInputRefs.current[nextIndex]?.focus();
  };

  // =========================
  // STEP 1: SEND OTP
  // =========================

  const handleSendOTP = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      showAlert(
        "warning",
        "Email Required",
        "Please enter your registered email address."
      );

      return;
    }

    try {
      setLoading(true);

      await forgotPassword(email.trim());

      setOtp("");
      setStep(2);

      showAlert(
        "success",
        "Check Your Email",
        "If your email is registered, a verification code has been sent. Please check your inbox."
      );
    } catch (error) {
      showAlert(
        "error",
        "Unable to Send OTP",
        getErrorMessage(error, "Something went wrong. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // STEP 2: VERIFY OTP
  // =========================

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      showAlert(
        "warning",
        "Invalid OTP",
        "Please enter the complete 6-digit verification code."
      );

      return;
    }

    try {
      setLoading(true);

      await verifyOTP(email.trim(), otp);

      setStep(3);

      showAlert(
        "success",
        "OTP Verified",
        "Your email has been verified. You can now create a new password."
      );
    } catch (error) {
      showAlert(
        "error",
        "Verification Failed",
        getErrorMessage(error, "Incorrect or expired OTP. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // STEP 3: RESET PASSWORD
  // =========================

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      showAlert(
        "warning",
        "Weak Password",
        "Your password must contain at least 8 characters."
      );

      return;
    }

    if (newPassword !== confirmPassword) {
      showAlert(
        "warning",
        "Password Mismatch",
        "New Password and Confirm Password do not match."
      );

      return;
    }

    try {
      setLoading(true);

      await resetPassword(email.trim(), otp, newPassword);

      showAlert(
        "success",
        "Password Updated",
        "Your password has been reset successfully. Please login with your new password.",
        () => navigate("/login")
      );
    } catch (error) {
      showAlert(
        "error",
        "Password Reset Failed",
        getErrorMessage(error, "Unable to reset password. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // RESEND OTP
  // =========================

  const handleResendOTP = async () => {
    try {
      setLoading(true);

      await forgotPassword(email.trim());

      setOtp("");

      showAlert(
        "success",
        "OTP Sent",
        "If your email is registered, a new verification code has been sent."
      );
    } catch (error) {
      showAlert(
        "error",
        "Unable to Resend OTP",
        getErrorMessage(error, "Please try again later.")
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // CHANGE EMAIL
  // =========================

  const handleChangeEmail = () => {
    setOtp("");
    setStep(1);
  };

  // =========================
  // PAGE UI
  // =========================

  return (
    <main className="forgot-password-page">

      {/* DECORATIVE ELEMENTS */}

      <div className="forgot-decoration decoration-one">
        <Flower2 />
      </div>

      <div className="forgot-decoration decoration-two">
        <Heart />
      </div>

      <div className="forgot-decoration decoration-three">
        <Leaf />
      </div>

      <div className="forgot-decoration decoration-four">
        <Sparkles />
      </div>

      {/* MAIN CARD */}

      <div className="forgot-password-card">

        {/* LOGO */}

        <div className="forgot-logo">
          <div className="forgot-logo-icon">
            <Flower2 size={28} />
          </div>

          <h1>DreamPlan</h1>

          <p>Make every day a little more beautiful</p>
        </div>

        {/* PROGRESS STEPS */}

        <div className="forgot-progress">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className={`forgot-progress-step ${
                step >= item ? "active" : ""
              }`}
            >
              <div className="forgot-progress-circle">
                {item === 1 && <Mail size={17} />}

                {item === 2 && <ShieldCheck size={17} />}

                {item === 3 && <LockKeyhole size={17} />}
              </div>

              <span>
                {item === 1 && "Email"}
                {item === 2 && "Verify"}
                {item === 3 && "Password"}
              </span>
            </div>
          ))}
        </div>

        {/* STEP 1: EMAIL */}

        {step === 1 && (
          <div className="forgot-form-content">

            <div className="forgot-heading-icon">
              <Mail size={25} />
            </div>

            <h2>Forgot Password?</h2>

            <p className="forgot-description">
              Don't worry! Enter your registered email address and we'll send
              you a verification code.
            </p>

            <form onSubmit={handleSendOTP}>

              <div className="forgot-form-group">
                <label htmlFor="forgot-email">
                  Email Address
                </label>

                <div className="forgot-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="forgot-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="forgot-submit-button"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Verification Code"}
              </button>

            </form>
          </div>
        )}

        {/* STEP 2: OTP */}

        {step === 2 && (
          <div className="forgot-form-content">

            <div className="forgot-heading-icon">
              <ShieldCheck size={25} />
            </div>

            <h2>Verify Your Email</h2>

            <p className="forgot-description">
              We've sent a 6-digit verification code to
              <strong> {email}</strong>. Enter the code below.
            </p>

            <form onSubmit={handleVerifyOTP}>

              <div className="forgot-form-group">

                <label>Verification Code</label>

                {/* SIX OTP BOXES */}

                <div className="forgot-otp-container">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <input
                      key={index}
                      ref={(element) => {
                        otpInputRefs.current[index] = element;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={1}
                      value={otp[index] || ""}
                      onChange={(e) =>
                        handleOTPChange(e.target.value, index)
                      }
                      onKeyDown={(e) =>
                        handleOTPKeyDown(e, index)
                      }
                      onPaste={(e) =>
                        handleOTPPaste(e, index)
                      }
                      className="forgot-otp-box"
                      aria-label={`OTP digit ${index + 1}`}
                    />
                  ))}
                </div>

              </div>

              <button
                type="submit"
                className="forgot-submit-button"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>

            </form>

            <div className="forgot-resend-section">
              <span>Didn't receive the code?</span>

              <button
                type="button"
                onClick={handleResendOTP}
                disabled={loading}
              >
                Resend OTP
              </button>
            </div>

            <button
              type="button"
              className="forgot-back-button"
              onClick={handleChangeEmail}
            >
              <ArrowLeft size={16} />
              Change Email
            </button>

          </div>
        )}

        {/* STEP 3: NEW PASSWORD */}

        {step === 3 && (
          <div className="forgot-form-content">

            <div className="forgot-heading-icon">
              <LockKeyhole size={25} />
            </div>

            <h2>Create New Password</h2>

            <p className="forgot-description">
              Your email is verified. Create a strong new password for your
              DreamPlan account.
            </p>

            <form onSubmit={handleResetPassword}>

              {/* NEW PASSWORD */}

              <div className="forgot-form-group">
                <label htmlFor="new-password">
                  New Password
                </label>

                <div className="forgot-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    maxLength={128}
                    required
                  />

                  <button
                    type="button"
                    className="forgot-eye-button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}

              <div className="forgot-form-group">
                <label htmlFor="confirm-password">
                  Confirm Password
                </label>

                <div className="forgot-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={8}
                    maxLength={128}
                    required
                  />

                  <button
                    type="button"
                    className="forgot-eye-button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <p className="forgot-password-hint">
                Password must contain at least 8 characters.
              </p>

              <button
                type="submit"
                className="forgot-submit-button"
                disabled={loading}
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>

            </form>
          </div>
        )}

        {/* BACK TO LOGIN */}

        <div className="forgot-login-link">
          <Link to="/login">
            <ArrowLeft size={16} />
            Back to Login
          </Link>
        </div>

        {/* FOOTER */}

        <div className="forgot-footer">
          Made with love <Heart size={13} /> for your beautiful days
        </div>

      </div>

      {/* CUSTOM ALERT */}

      {alert && (
        <CustomAlert
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={closeAlert}
        />
      )}

    </main>
  );
}

export default ForgotPasswordPage;
