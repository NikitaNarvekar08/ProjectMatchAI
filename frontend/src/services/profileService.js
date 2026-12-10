
import api from "./api";

// Get the logged-in user's profile
export const getProfile = async () => {
  const response = await api.get("/api/auth/me");
  return response.data.user;
};

// Update the user's full name
export const updateProfile = async (fullName) => {
  const response = await api.put("/api/auth/profile", {
    full_name: fullName,
  });

  return response.data;
};

// Change the user's password
export const changePassword = async (
  currentPassword,
  newPassword
) => {
  const response = await api.put("/api/auth/change-password", {
    current_password: currentPassword,
    new_password: newPassword,
  });

  return response.data;
};
// Get the user's saved preferences
export const getPreferences = async () => {
  const response = await api.get("/api/auth/preferences");
  return response.data.preferences;
};

// Update the user's preferences
export const updatePreferences = async (preferences) => {
  const response = await api.put("/api/auth/preferences", preferences);
  return response.data;
};