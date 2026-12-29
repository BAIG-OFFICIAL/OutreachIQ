import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = 'outreachiq-demo-auth';
const DEMO_EMAIL = 'abc@abc.com';
const DEMO_PASSWORD = 'abc@12345';
const DEMO_USER = {
  name: 'Demo User',
  email: DEMO_EMAIL,
  role: 'owner',
  organization: { name: 'OutreachIQ Demo' },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const refreshSession = useCallback(async () => {
    const savedSession = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (savedSession === 'authenticated') await api.post('/auth/login');
    setUser(savedSession === 'authenticated' ? DEMO_USER : null);
    setReady(true);
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email, password) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (normalizedEmail !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
      throw new Error('The email or password is incorrect.');
    }
    await api.post('/auth/login');
    window.localStorage.setItem(AUTH_STORAGE_KEY, 'authenticated');
    setUser(DEMO_USER);
    return DEMO_USER;
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout');
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    ready,
    login,
    logout,
    refreshSession,
  }), [user, ready, login, logout, refreshSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
