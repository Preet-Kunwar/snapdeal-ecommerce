import { createContext, useCallback, useEffect, useState } from "react";
import authService from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("access_token"))
  );

  const persistAuth = (access, refresh, userData) => {
    if (access) localStorage.setItem("access_token", access);
    if (refresh) localStorage.setItem("refresh_token", refresh);
    if (userData) localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData || null);
  };

  const clearAuth = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setLoading(false);
      return null;
    }
    try {
      const profileData = await authService.getProfile();
      localStorage.setItem("user", JSON.stringify(profileData));
      setUser(profileData);
      return profileData;
    } catch {
      clearAuth();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearAuth]);

  useEffect(() => {
    if (localStorage.getItem("access_token")) {
      refreshProfile();
    } else {
      setLoading(false);
    }
  }, [refreshProfile]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    persistAuth(data.access, data.refresh, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    persistAuth(data.access, data.refresh, data.user);
    return data.user;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refresh_token");
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch {
      // Clear local session even if token was already expired/blacklisted
    } finally {
      clearAuth();
    }
  };

  const isAuthenticated = Boolean(user);
  const isAdmin = Boolean(
    user && (user.role === "ADMIN" || user.profile?.role === "ADMIN")
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdmin,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
