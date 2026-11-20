'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { api } from '@/lib/api';

// ── Types ────────────────────────────────────────────────────
export type UserRole   = 'admin' | 'manager' | 'student';
export type UserStatus = 'active' | 'inactive' | 'blacklisted';

export interface AuthUser {
  id:         number;
  name:       string;
  email:      string;
  role:       UserRole;
  status:     UserStatus;
  created_at: string;
  updated_at: string;
}

interface AuthContextValue {
  user:    AuthUser | null;
  token:   string | null;
  loading: boolean;
  login:   (email: string, password: string) => Promise<AuthUser>;
  logout:  () => void;
}

// ── Context ──────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = 'lms_token';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,    setUser]    = useState<AuthUser | null>(null);
  const [token,   setToken]   = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, restore session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) {
      setLoading(false);
      return;
    }
    setToken(stored);

    api
      .get<{ user: AuthUser }>('/auth/me')
      .then((data: any) => setUser(data.user))
      .catch(() => {
        // Token invalid/expired — clear it
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    try {
      const data = await api.post<{ token: string; user: AuthUser }>('/auth/login', { email, password });
      const { token: newToken, user: newUser } = data;

      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
      setUser(newUser);

      return newUser;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'An unexpected error occurred.'
      );
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

// Convenience role guards
export const isAdmin   = (u: AuthUser | null) => u?.role === 'admin';
export const isManager = (u: AuthUser | null) => u?.role === 'manager' || u?.role === 'admin';
export const isStudent = (u: AuthUser | null) => u?.role === 'student';
