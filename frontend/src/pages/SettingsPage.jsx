import { useEffect, useState } from 'react';
import { FiDatabase, FiLock, FiMail, FiShield } from 'react-icons/fi';
import api from '../api';
import LoadingState from '../components/common/LoadingState';
import Notice from '../components/common/Notice';
import PageHeader from '../components/common/PageHeader';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    api.get('/saas/settings')
      .then((response) => setSettings(response.data))
      .catch((error) => setNotice({ type: 'error', text: error.response?.data?.error || error.message }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader eyebrow="WORKSPACE" title="Workspace settings" description="View your workspace and account details." />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      {loading ? <LoadingState label="Loading workspace settings…" /> : settings && (
        <div className="settings-layout">
          <section className="panel settings-panel">
            <div className="panel-heading"><div><span className="eyebrow">ACCOUNT</span><h3>Workspace profile</h3></div><span className="panel-icon"><FiShield /></span></div>
            <div className="setting-row"><div className="setting-icon"><FiDatabase /></div><div className="setting-copy"><strong>Organization</strong><span>Workspace organization</span></div><b className="setting-value">{settings.organization?.name || user?.organization?.name || '—'}</b></div>
            <div className="setting-row"><div className="setting-icon green"><FiLock /></div><div className="setting-copy"><strong>Account name</strong><span>{settings.user?.role || user?.role || 'Member'}</span></div><b className="setting-value">{settings.user?.name || user?.name || '—'}</b></div>
            <div className="setting-row"><div className="setting-icon blue"><FiMail /></div><div className="setting-copy"><strong>Email address</strong><span>Account email</span></div><b className="setting-value">{settings.user?.email || user?.email || '—'}</b></div>
          </section>
        </div>
      )}
    </>
  );
}
