import { createContext, useContext, useEffect, useState } from "react";

import {
  loginUser,
  registerUser,
  refreshToken,
  logoutUser,
} from "../services/authService";

import { setAccessToken, clearAccessToken } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Listen for expired authentication sessions
  useEffect(() => {
    const handleAuthExpired = () => {
      clearAccessToken();

      setUser(null);

      setLoading(false);
    };

    window.addEventListener("auth:expired", handleAuthExpired);

    return () => {
      window.removeEventListener("auth:expired", handleAuthExpired);
    };
  }, []);

  // Restore authentication after browser refresh.
  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      try {
        const tokenResponse = await refreshToken();

        if (cancelled) return;

        setAccessToken(tokenResponse.access_token);

        setUser(tokenResponse.user);
      } catch (error) {
        if (cancelled) return;

        clearAccessToken();

        setUser(null);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  // Login.
  const login = async (credentials) => {
    const response = await loginUser(credentials);

    if (!response.user || !response.user.role) {
      throw new Error("User information or role missing");
    }

    setAccessToken(response.access_token);

    setUser(response.user);

    return response.user;
  };

  // Register.
  const register = async (userData) => {
    return await registerUser(userData);
  };

  // Logout.
  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();

      setUser(null);
    }
  };

  const value = {
    user,

    loading,

    isAuthenticated: Boolean(user),

    login,

    register,

    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
