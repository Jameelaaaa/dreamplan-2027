import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  LockKeyhole,
  Save,
  Pencil,
  LogOut,
  X,
  Camera,
  Trash2,
} from "lucide-react";

import API from "../api/axios";

import {
  logoutUser,
  getUserProfile,
  getCachedUserProfile,
  setCachedUserProfile,
  setCachedProfilePhoto,
} from "../api/auth";

import CustomAlert from "../components/CustomAlert";

import "../page-styling/ProfilePage.css";

// =========================
// GET PROFILE PHOTO
// =========================

function getProfilePhoto(user) {
  return user?.profile_image_url || null;
}

// =========================
// HANDLE API ERROR
// =========================

function getErrorMessage(err, fallback) {
  const detail = err.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) =>
        typeof item === "string" ? item : item?.msg || "Invalid input",
      )
      .join(", ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return fallback;
}

// =========================
// PROFILE PAGE
// =========================

function ProfilePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const cachedUser = getCachedUserProfile();

  const [profile, setProfile] = useState({
    name: cachedUser?.name || "",
    email: cachedUser?.email || "",
    profile_image_url: cachedUser?.profile_image_url || null,
  });

  const [profilePhoto, setProfilePhoto] = useState(
    () =>
      getProfilePhoto(cachedUser) ||
      localStorage.getItem("dreamplan-profile-photo") ||
      null,
  );

  const [editMode, setEditMode] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: cachedUser?.name || "",
    email: cachedUser?.email || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
  });

  const [loading, setLoading] = useState(!cachedUser);
  const [saving, setSaving] = useState(false);
  const [photoSaving, setPhotoSaving] = useState(false);

  const [alert, setAlert] = useState(null);

  // =========================
  // CUSTOM ALERT
  // =========================

  const showAlert = (type, message, title) => {
    setAlert({
      type,
      message,
      title,
    });
  };

  const closeAlert = () => {
    setAlert(null);
  };

  // =========================
  // FETCH PROFILE
  // =========================

  useEffect(() => {
    let isActive = true;

    const fetchProfile = async () => {
      try {
        const user = await getUserProfile();

        if (!isActive) return;

        setProfile(user);

        setProfileForm({
          name: user.name || "",
          email: user.email || "",
        });

        const photo = getProfilePhoto(user);

        setProfilePhoto(photo);
        setCachedProfilePhoto(photo);
        setCachedUserProfile(user);

        localStorage.setItem("dreamplan-name", user.name || "");
      } catch (err) {
        if (isActive) {
          showAlert(
            "error",
            getErrorMessage(err, "Unable to load profile."),
            "Profile Loading Failed",
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isActive = false;
    };
  }, []);

  // =========================
  // PROFILE FORM CHANGE
  // =========================

  const handleProfileChange = (e) => {
    setProfileForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // =========================
  // UPDATE PROFILE
  // =========================

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    setSaving(true);
    closeAlert();

    try {
      const response = await API.put("/auth/me", {
        ...profileForm,
      });

      const updatedUser = {
        ...profile,
        ...response.data,
      };

      setProfile(updatedUser);
      setCachedUserProfile(updatedUser);

      setProfileForm({
        name: response.data.name,
        email: response.data.email,
      });

      localStorage.setItem("dreamplan-name", response.data.name);

      setEditMode(false);

      showAlert(
        "success",
        "Your profile has been updated successfully.",
        "Profile Updated",
      );
    } catch (err) {
      showAlert(
        "error",
        getErrorMessage(err, "Unable to update profile."),
        "Update Failed",
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // UPLOAD PROFILE PHOTO
  // =========================

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    closeAlert();

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showAlert("error", "Please upload a valid image.", "Invalid Image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showAlert(
        "error",
        "Image size must be less than 5 MB.",
        "Image Too Large",
      );
      e.target.value = "";
      return;
    }

    const formData = new FormData();

    formData.append("file", file);

    try {
      setPhotoSaving(true);

      const response = await API.put("/auth/profile-photo", formData);

      const updatedUser = {
        ...profile,
        ...response.data,
      };

      setProfile(updatedUser);
      setCachedUserProfile(updatedUser);

      const photo = getProfilePhoto(updatedUser);

      setProfilePhoto(photo);
      setCachedProfilePhoto(photo);

      showAlert(
        "success",
        "Your profile photo has been updated successfully.",
        "Photo Updated",
      );
    } catch (err) {
      showAlert(
        "error",
        getErrorMessage(err, "Unable to upload profile photo."),
        "Upload Failed",
      );
    } finally {
      setPhotoSaving(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // =========================
  // REMOVE PROFILE PHOTO
  // =========================

  const handleRemovePhoto = () => {
    showAlert(
      "confirm",
      "Are you sure you want to remove your profile photo?",
      "Remove Profile Photo?",
    );

    setAlert((previous) => ({
      ...previous,
      onConfirm: confirmRemovePhoto,
    }));
  };

  const confirmRemovePhoto = async () => {
    closeAlert();
    setPhotoSaving(true);

    try {
      const response = await API.delete("/auth/profile-photo");

      const updatedUser = {
        ...profile,
        ...response.data,
      };

      setProfile(updatedUser);
      setCachedUserProfile(updatedUser);

      setProfilePhoto(null);
      setCachedProfilePhoto(null);

      showAlert(
        "success",
        "Your profile photo has been removed successfully.",
        "Photo Removed",
      );
    } catch (err) {
      showAlert(
        "error",
        getErrorMessage(err, "Unable to remove profile photo."),
        "Remove Failed",
      );
    } finally {
      setPhotoSaving(false);
    }
  };

  // =========================
  // CHANGE PASSWORD
  // =========================

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setSaving(true);
    closeAlert();

    try {
      const response = await API.put("/auth/change-password", passwordForm);

      setPasswordForm({
        current_password: "",
        new_password: "",
      });

      showAlert(
        "success",
        response.data.message || "Password changed successfully.",
        "Password Updated",
      );
    } catch (err) {
      showAlert(
        "error",
        getErrorMessage(err, "Unable to change password."),
        "Password Change Failed",
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    logoutUser();
    navigate("/", { replace: true });
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="main-content">
        <div className="profile-page">
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        </div>

        {alert && (
          <CustomAlert
            type={alert.type}
            title={alert.title}
            message={alert.message}
            onClose={closeAlert}
          />
        )}
      </div>
    );
  }

  // =========================
  // JSX
  // =========================

  return (
    <div className="main-content">
      <div className="profile-page">
        {/* PAGE HEADER */}

        <div className="profile-page-header">
          <div>
            <h1>My Profile</h1>
            <p>Manage your personal information and account settings.</p>
          </div>
        </div>

        {/* PROFILE DETAILS */}

        <section className="profile-card">
          <div className="profile-card-heading">
            <div className="profile-photo-section">
              <div className="profile-avatar">
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt="Profile"
                    className="profile-avatar-image"
                  />
                ) : (
                  <UserRound size={42} />
                )}
              </div>

              <div className="profile-photo-actions">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  hidden
                />

                <button
                  type="button"
                  className="profile-photo-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={photoSaving}
                >
                  <Camera size={16} />

                  {photoSaving
                    ? "Please wait..."
                    : profilePhoto
                      ? "Change Photo"
                      : "Upload Photo"}
                </button>

                {profilePhoto && (
                  <button
                    type="button"
                    className="profile-photo-remove-btn"
                    onClick={handleRemovePhoto}
                    disabled={photoSaving}
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* PERSONAL INFORMATION */}

          <div className="profile-section-title">
            <div>
              <h3>Personal Information</h3>
              <p>View and update your account details.</p>
            </div>

            {!editMode && (
              <button
                className="profile-edit-btn"
                type="button"
                onClick={() => {
                  setProfileForm({
                    name: profile.name || "",
                    email: profile.email || "",
                  });

                  setEditMode(true);
                  closeAlert();
                }}
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {editMode ? (
            <form onSubmit={handleProfileUpdate}>
              <label>Full Name</label>

              <input
                type="text"
                name="name"
                value={profileForm.name}
                onChange={handleProfileChange}
                minLength={2}
                maxLength={100}
                required
              />

              <label>Email Address</label>

              <input
                type="email"
                name="email"
                value={profileForm.email}
                onChange={handleProfileChange}
                required
              />

              <div className="profile-form-actions">
                <button type="submit" disabled={saving}>
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={() => setEditMode(false)}
                >
                  <X size={16} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-information">
              <div className="profile-info-item">
                <UserRound size={19} />

                <div>
                  <span>Full Name</span>
                  <strong>{profile.name}</strong>
                </div>
              </div>

              <div className="profile-info-item">
                <Mail size={19} />

                <div>
                  <span>Email Address</span>
                  <strong>{profile.email}</strong>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* CHANGE PASSWORD */}

        <section className="profile-card">
          <div className="profile-section-title">
            <div>
              <h3>Change Password</h3>
              <p>Keep your account secure with a strong password.</p>
            </div>

            <LockKeyhole size={25} />
          </div>

          <form onSubmit={handlePasswordChange}>
            <label>Current Password</label>

            <input
              type="password"
              value={passwordForm.current_password}
              onChange={(e) =>
                setPasswordForm((previous) => ({
                  ...previous,
                  current_password: e.target.value,
                }))
              }
              required
            />

            <label>New Password</label>

            <input
              type="password"
              value={passwordForm.new_password}
              onChange={(e) =>
                setPasswordForm((previous) => ({
                  ...previous,
                  new_password: e.target.value,
                }))
              }
              minLength={8}
              required
            />

            <button
              type="submit"
              className="profile-password-btn"
              disabled={saving}
            >
              <LockKeyhole size={16} />
              {saving ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>

        {/* LOGOUT */}

        <section className="profile-logout-card">
          <div>
            <h3>Logout</h3>
            <p>Sign out of your DreamPlan account.</p>
          </div>

          <button type="button" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </section>
      </div>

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
    </div>
  );
}

export default ProfilePage;
