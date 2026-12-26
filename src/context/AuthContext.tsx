import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';

interface AuthContextValue {
  isAuthenticated: boolean;
  user: any | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: any; token?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => apiService.isAuthenticated());
  const [user, setUser] = useState<any | null>(() => (apiService.isAuthenticated() ? apiService.getCurrentUser() : null));

  const syncAuthState = useCallback(() => {
    const authed = apiService.isAuthenticated();
    setIsAuthenticated(authed);
    setUser(authed ? apiService.getCurrentUser() : null);
  }, []);

  useEffect(() => {
    window.addEventListener('storage', syncAuthState);
    window.addEventListener('ventrix-auth-change', syncAuthState);
    return () => {
      window.removeEventListener('storage', syncAuthState);
      window.removeEventListener('ventrix-auth-change', syncAuthState);
    };
  }, [syncAuthState]);

  // Silently confirm stored JWT against backend when available (without logging out on cold-start/offline)
  useEffect(() => {
    if (!apiService.isAuthenticated()) return;
    let active = true;
    apiService.verifySession().then((status) => {
      if (!active) return;
      if (status === 'unauthorized') {
        setIsAuthenticated(false);
        setUser(null);
      } else if (status === 'valid') {
        setUser(apiService.getCurrentUser());
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiService.login(email, password);
    if (res.success) {
      setIsAuthenticated(true);
      setUser(res.user ?? apiService.getCurrentUser());
    }
    return res;
  }, []);

  const logout = useCallback(() => {
    apiService.logout();
    setIsAuthenticated(false);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
