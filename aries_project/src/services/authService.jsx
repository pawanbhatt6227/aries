// This folder communicates with our FastAPI backend.

// For example:
// authService.js

//     registerUser()
//     loginUser()
//     logoutUser()
//     getCurrentUser()

// This keeps API communication separate from UI components.
import { apiRequest, refreshSession } from "./api";

// Register user.
export const registerUser = (userData) => {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// Login user.
export const loginUser = (credentials) => {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

// Get current user profile.
export const getCurrentUser = () => {
  return apiRequest("/auth/profile", {
    method: "GET",
  });
};

// Refresh tokens.
export const refreshToken = () => {
  return refreshSession();
};

// Logout user.
export const logoutUser = () => {
  return apiRequest("/auth/logout", {
    method: "POST",
  });
};
