// First, we need a common place to configure our backend URL.
const API_BASE_URL = "http://127.0.0.1:8000";

let accessToken = null;

// Shared promise to prevent multiple simultaneous refresh requests.
let refreshPromise = null;

// Store access token in memory.
export const setAccessToken = (token) => {
  accessToken = token;
};

// Get access token.
export const getAccessToken = () => {
  return accessToken;
};

// Clear access token.
export const clearAccessToken = () => {
  accessToken = null;
};

// Notify AuthContext when the session expires.
const notifyAuthExpired = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:expired"));
  }
};

// Parse JSON response safely.
const parseResponse = async (response) => {
  return response.json().catch(() => null);
};

// Refresh access token.
export const refreshSession = async () => {
  // Reuse an existing refresh request if one is running.
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await parseResponse(response);

      // Refresh token invalid or expired.
      if (!response.ok) {
        clearAccessToken();

        notifyAuthExpired();

        throw new Error(data?.detail || "Session expired. Please login again.");
      }

      // Validate expected response.
      if (!data?.access_token || !data?.user) {
        clearAccessToken();

        notifyAuthExpired();

        throw new Error("Invalid refresh response");
      }

      // Store new access token.
      setAccessToken(data.access_token);

      return data;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

// Endpoints that should never trigger automatic refresh.
const NO_REFRESH_ENDPOINTS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
]);

// Main API request function.
export const apiRequest = async (endpoint, options = {}, retry = true) => {
  const { headers: customHeaders = {}, ...fetchOptions } = options;

  const headers = {
    "Content-Type": "application/json",
    ...customHeaders,
  };

  // Attach access token.
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,

    headers,

    credentials: "include",
  });

  // Detect expired access token.
  if (response.status === 401 && retry && !NO_REFRESH_ENDPOINTS.has(endpoint)) {
    try {
      // Obtain a new access token.
      await refreshSession();

      // Retry original request exactly once.
      return apiRequest(endpoint, options, false);
    } catch (error) {
      throw error;
    }
  }

  // Parse response
  const data = await parseResponse(response);

  // If the retried request still returns 401,
  // consider the authentication session invalid.
  if (
    response.status === 401 &&
    !retry &&
    !NO_REFRESH_ENDPOINTS.has(endpoint)
  ) {
    clearAccessToken();

    notifyAuthExpired();
  }

  if (!response.ok) {
    const message =
      typeof data?.detail === "string" ? data.detail : "Something went wrong";

    throw new Error(message);
  }

  return data;
};
// credentials: "include"
// This allows the browser to send cookies with cross-origin requests and accept cookies from the backend.
// We will need this for secure refresh-token cookies if we implement that authentication strategy.
