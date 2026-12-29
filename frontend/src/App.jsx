import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { PublicOnly, RequireAuth } from './components/layout/RouteGuards';
import { AuthProvider } from './context/AuthContext';
import AnalyticsPage from './pages/AnalyticsPage';
import AuthPage from './pages/AuthPage';
import CampaignsPage from './pages/CampaignsPage';
import DashboardPage from './pages/DashboardPage';
import FollowUpsPage from './pages/FollowUpsPage';
import LandingPage from './pages/LandingPage';
import LeadsPage from './pages/LeadsPage';
import OutreachPage from './pages/OutreachPage';
import RepliesPage from './pages/RepliesPage';
import SettingsPage from './pages/SettingsPage';
import SignupPage from './pages/SignupPage';
import TemplatesPage from './pages/TemplatesPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<LandingPage />} path="/" />
          <Route element={<PublicOnly />}>
            <Route element={<AuthPage />} path="/login" />
            <Route element={<SignupPage />} path="/signup" />
          </Route>
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route element={<DashboardPage />} path="/dashboard" />
              <Route element={<LeadsPage />} path="/leads" />
              <Route element={<CampaignsPage />} path="/campaigns" />
              <Route element={<OutreachPage />} path="/outreach" />
              <Route element={<FollowUpsPage />} path="/follow-ups" />
              <Route element={<RepliesPage />} path="/replies" />
              <Route element={<AnalyticsPage />} path="/analytics" />
              <Route element={<TemplatesPage />} path="/templates" />
              <Route element={<SettingsPage />} path="/settings" />
            </Route>
          </Route>
          <Route element={<Navigate replace to="/" />} path="*" />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
