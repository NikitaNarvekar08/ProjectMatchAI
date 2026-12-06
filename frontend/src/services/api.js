
import axios from "axios";

// =========================================
// PROJECTMATCH AI - API CONFIGURATION
// =========================================

const api = axios.create({
  // Connect React frontend with FastAPI backend
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 15000,
});

// =========================================
// REQUEST INTERCEPTOR
// Automatically attach JWT token
// =========================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("projectmatch_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// =========================================
// RESPONSE INTERCEPTOR
// Handle API errors
// =========================================

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (!error.response) {
      console.error(
        "ProjectMatch AI API Connection Error:",
        error.message
      );

      console.error(
        "Make sure the FastAPI backend is running at http://127.0.0.1:8000"
      );
    } else {
      console.error(
        "API Error:",
        error.response.status,
        error.response.data
      );
    }

    return Promise.reject(error);
  }
);

export default api;
