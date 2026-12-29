import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingState from '../common/LoadingState';

export function RequireAuth() {
  const { user, ready } = useAuth();
  if (!ready) return <LoadingState label="Connecting to OutreachIQ…" />;
  return user ? <Outlet /> : <Navigate replace to="/login" />;
}

export function PublicOnly() {
  const { user, ready } = useAuth();
  if (!ready) return <LoadingState label="Connecting to OutreachIQ…" />;
  return user ? <Navigate replace to="/dashboard" /> : <Outlet />;
}
