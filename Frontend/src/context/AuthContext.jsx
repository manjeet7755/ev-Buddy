import { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    const token = localStorage.getItem("evbuddy_token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await authService.getCurrentUser();
      setUser(data?.data || data?.user || null);
    } catch {
      localStorage.removeItem("evbuddy_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (credentials) => {
    const { data } = await authService.login(credentials);
    const token = data?.data?.token || data?.token;
    const loggedInUser = data?.data?.user || data?.user;
    if (token) localStorage.setItem("evbuddy_token", token);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload) => {
    const { data } = await authService.register(payload);
    const token = data?.data?.token || data?.token;
    const newUser = data?.data?.user || data?.user;
    if (token) localStorage.setItem("evbuddy_token", token);
    if (newUser) setUser(newUser);
    return data;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if backend is unreachable
    } finally {
      localStorage.removeItem("evbuddy_token");
      setUser(null);
    }
  };

  const hasRole = (role) => Array.isArray(user?.roles) && user.roles.includes(role);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isProvider: hasRole("provider"),
        isAdmin: hasRole("admin"),
        login,
        register,
        logout,
        refreshUser: fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}