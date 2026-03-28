"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

interface AuthContextType {
  token: string | null;
  role: string | null;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  role: null,
  initialized: false,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("cos_token");
    const r = localStorage.getItem("cos_role");
    if (t) {
      setToken(t);
      setRole(r);
    }
    setInitialized(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
    const res = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error((err as { message?: string }).message ?? "Login failed");
    }
    const data = await res.json();
    localStorage.setItem("cos_token", data.token);
    localStorage.setItem("cos_role", data.role ?? "ADMIN");
    setToken(data.token);
    setRole(data.role ?? "ADMIN");
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("cos_token");
    localStorage.removeItem("cos_role");
    setToken(null);
    setRole(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, role, initialized, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
