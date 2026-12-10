
import { useEffect, useState } from "react";
import {
  UserRound,
  Save,
  LoaderCircle,
  CheckCircle,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  getProfile,
  updateProfile,
  changePassword,
} from "../services/profileService";

import "./Settings.css";

function Settings() {
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getProfile();
        setProfile(data);
        setFullName(data.full_name || "");
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (fullName.trim().length < 2) {
      setError("Full name must contain at least 2 characters.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateProfile(fullName.trim());

      setProfile(response.user);
      setFullName(response.user.full_name || "");
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError("New password must be different from current password.");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await changePassword(
        currentPassword,
        newPassword
      );

      setPasswordMessage(
        response.message || "Password changed successfully!"
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        err.response?.data?.detail || "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-loading">
        <LoaderCircle className="spin" size={22} />
        <span>Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and personal information.</p>
        </div>
      </div>

      {/* My Profile */}
      <section className="settings-card">
        <div className="settings-card-header">
          <div className="settings-icon">
            <UserRound size={21} />
          </div>

          <div>
            <h2>My Profile</h2>
            <p>Update your personal account information.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="profile-form">
          <div className="profile-avatar">
            {fullName.trim()
              ? fullName.trim().charAt(0).toUpperCase()
              : profile?.email?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-field">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              maxLength={60}
            />
          </div>

          <div className="profile-field">
            <label htmlFor="profileEmail">Email Address</label>
            <input
              id="profileEmail"
              type="email"
              value={profile?.email || ""}
              disabled
            />
            <small>
              Your registered email address cannot be changed here.
            </small>
          </div>

          {message && (
            <div className="settings-success">
              <CheckCircle size={17} />
              {message}
            </div>
          )}

          {error && <div className="settings-error">{error}</div>}

          <div className="profile-actions">
            <button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <LoaderCircle size={17} className="spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Account Security */}
      <section className="settings-card security-card">
        <div className="settings-card-header">
          <div className="settings-icon security-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2>Account Security</h2>
            <p>Keep your account secure by updating your password.</p>
          </div>
        </div>

        <form
          className="profile-form"
          onSubmit={handleChangePassword}
        >
          <div className="profile-field">
            <label htmlFor="currentPassword">Current Password</label>

            <div className="password-input-wrapper">
              <LockKeyhole size={17} />

              <input
                id="currentPassword"
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowCurrentPassword(!showCurrentPassword)
                }
                aria-label="Toggle current password visibility"
              >
                {showCurrentPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div className="profile-field">
            <label htmlFor="newPassword">New Password</label>

            <div className="password-input-wrapper">
              <LockKeyhole size={17} />

              <input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowNewPassword(!showNewPassword)}
                aria-label="Toggle new password visibility"
              >
                {showNewPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            <small>Use at least 8 characters.</small>
          </div>

          <div className="profile-field">
            <label htmlFor="confirmPassword">Confirm New Password</label>

            <div className="password-input-wrapper">
              <LockKeyhole size={17} />

              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {passwordMessage && (
            <div className="settings-success">
              <CheckCircle size={17} />
              {passwordMessage}
            </div>
          )}

          {passwordError && (
            <div className="settings-error">{passwordError}</div>
          )}

          <div className="profile-actions">
            <button type="submit" disabled={changingPassword}>
              {changingPassword ? (
                <>
                  <LoaderCircle size={17} className="spin" />
                  Updating...
                </>
              ) : (
                <>
                  <ShieldCheck size={17} />
                  Change Password
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default Settings;
