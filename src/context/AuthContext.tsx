import React, { createContext, useContext, useState, useCallback } from 'react';
import { authAPI } from '../services/api';
import AuthStorage from '../utils/AuthStorage';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  department: string;
  employeeId: string;
  [key: string]: any;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ─── Normalise raw API user → typed User ─────────────────────────────────────
function toUser(raw: any): User {
  return {
    id:         raw.id,
    email:      raw.email       ?? '',
    firstName:  raw.first_name  ?? raw.firstName  ?? '',
    lastName:   raw.last_name   ?? raw.lastName   ?? '',
    role:       raw.role        ?? 'employee',
    department: raw.department_name ?? raw.department ?? '',
    employeeId: raw.employee_id ?? raw.employeeId ?? '',
  };
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  // Lazy-init from localStorage — runs once, synchronously, before first render.
  // This means ProtectedRoute always sees the correct auth state on page refresh.
  const [token, setToken] = useState<string | null>(() => AuthStorage.getToken());
  const [user,  setUser]  = useState<User | null>(() => AuthStorage.get()?.user ?? null);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    // authAPI.login uses axios — response body is in response.data
    const { data } = await authAPI.login(email, password);

    // Backend returns { token, user } at the top level
    const newToken: string = data.token;
    const newUser:  User   = toUser(data.user);

    if (!newToken) throw new Error('No token received from server');

    // 1. Write to localStorage FIRST — so ProtectedRoute sees it immediately
    AuthStorage.set(newToken, newUser);

    // 2. Update React state
    setToken(newToken);
    setUser(newUser);

    return newUser;
  }, []);

  const logout = useCallback(() => {
    AuthStorage.clear();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: !!token && !!user,
      login,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

export default AuthContext;