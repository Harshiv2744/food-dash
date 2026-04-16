import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User, UserRole } from "@/types";
import { authApi } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone: string, role: UserRole) => Promise<void>;
  logout: () => void;
  loading: boolean;
  updateAuth: (token: string, user: User, refreshToken?: string) => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const clearAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    // sessionStorage is cleared when the tab/browser is closed but survives refreshes.
    // So if "alive" is not set, this is a fresh open — clear auth. Otherwise restore it.
    const isAlive = sessionStorage.getItem("alive");

    if (!isAlive) {
      // Fresh open (tab opened or browser started) — log out
      const refreshToken = localStorage.getItem("refreshToken");
      clearAuth();
      if (refreshToken) {
        authApi.logout(refreshToken).catch(() => {});
      }
    } else {
      // Page refresh — restore saved session
      const savedToken = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    }

    sessionStorage.setItem("alive", "1");
    setLoading(false);

    // Listen for forced logout triggered by failed token refresh
    const handleForceLogout = () => {
      clearAuth();
      toast({ title: "Session expired", description: "Please log in again.", variant: "destructive" });
    };
    window.addEventListener("auth:logout", handleForceLogout);
    return () => window.removeEventListener("auth:logout", handleForceLogout);
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await authApi.login({ email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      toast({ title: "Welcome back!", description: `Logged in as ${data.user.name}` });
    } catch (e: any) {
      toast({ title: "Login failed", description: e.message, variant: "destructive" });
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, phone: string, role: UserRole) => {
    setLoading(true);
    try {
      const data = await authApi.register({ name, email, password, phone, role });
      localStorage.setItem("token", data.token);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      toast({ title: "Account created!", description: `Welcome, ${data.user.name}` });
    } catch (e: any) {
      toast({ title: "Registration failed", description: e.message, variant: "destructive" });
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    clearAuth();
    toast({ title: "Logged out" });
    if (refreshToken) {
      try { await authApi.logout(refreshToken); } catch { /* best-effort */ }
    }
  };

  const updateAuth = (newToken: string, newUser: User, newRefreshToken?: string) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    if (newRefreshToken) localStorage.setItem("refreshToken", newRefreshToken);
    setToken(newToken);
    setUser(newUser);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, register, logout, loading, updateAuth }}>
      {children}
    </AuthContext.Provider>
  );
};
