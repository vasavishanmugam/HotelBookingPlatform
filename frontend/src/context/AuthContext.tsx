import { createContext, useContext, useState, type ReactNode } from "react";
import axiosClient from "../api/axiosClient";
import type { AuthResponse, AuthUser, LoginRequest, RegisterRequest } from "../types/auth";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  updateUserName: (newName: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function parseJwt(token: string): AuthUser | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const email =
      payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] ||
      payload.email ||
      "User";
    const name =
      payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ||
      payload.unique_name ||
      payload.name ||
      email.split("@")[0];
    const role =
      payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
      payload.role ||
      "Guest";
    return { name, email, role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("token");
    return saved ? parseJwt(saved) : null;
  });

  const login = async (data: LoginRequest) => {
    const res = await axiosClient.post<AuthResponse>("/auth/login", data);
    const jwt = res.data.token;
    localStorage.setItem("token", jwt);
    setToken(jwt);
    setUser(parseJwt(jwt));
  };

  const register = async (data: RegisterRequest) => {
    await axiosClient.post("/auth/register", data);
  };

  const logout = async () => {
    try {
      await axiosClient.post("/auth/logout"); // Revokes JWT in Redis!
    } catch {
      // Ignore if token already expired
    } finally {
      localStorage.removeItem("token");
      setToken(null);
      setUser(null);
    }
  };

  const updateUserName = (newName: string) => {
    setUser((prev) => (prev ? { ...prev, name: newName}: prev));
  }

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, register, logout, updateUserName }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}