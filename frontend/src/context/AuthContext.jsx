import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

function messageFrom(error) {
  return error?.response?.data?.error || error?.message || 'Unable to open the preview.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [connectionError, setConnectionError] = useState('');

  const refreshSession = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/session');
      setUser(data.authenticated ? data.user : null);
      setConnectionError('');
    } catch (error) {
      setUser(null);
      setConnectionError(messageFrom(error));
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async () => {
    try {
      const { data } = await api.post('/auth/login');
      setUser(data.user);
      setConnectionError('');
      return data.user;
    } catch (error) {
      throw new Error(messageFrom(error));
    }
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout');
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    ready,
    connectionError,
    login,
    logout,
    refreshSession,
  }), [user, ready, connectionError, login, logout, refreshSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
