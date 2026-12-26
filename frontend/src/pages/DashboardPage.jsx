import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiBarChart2, FiMail, FiPlus, FiSend, FiUsers } from 'react-icons/fi';
import api from '../api';
import PageHeader from '../components/common/PageHeader';
import Notice from '../components/common/Notice';
import LoadingState from '../components/common/LoadingState';
import StatCard from '../components/common/StatCard';
import LeadTable from '../components/leads/LeadTable';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/saas/dashboard'), api.get('/saas/leads')])
      .then(([statsResponse, leadsResponse]) => {
        if (!active) return;
        setStats(statsResponse.data || {});
        setLeads(Array.isArray(leadsResponse.data) ? leadsResponse.data : []);
      })
      .catch((error) => {
        if (active) setNotice({ type: 'error', text: error.response?.data?.error || error.message });
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="WORKSPACE OVERVIEW"
        title={`Welcome, ${user?.name?.split(' ')[0] || 'there'}.`}
        description="A clear view of leads, campaigns, and draft activity in this preview session."
        actions={<Link className="button button-primary" to="/leads?add=1"><FiPlus /> Add a lead</Link>}
      />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      {loading ? <LoadingState label="Loading your organization overview…" /> : (
        <>
          <section className="welcome-panel">
            <div className="welcome-copy">
              <span className="eyebrow">YOUR ORGANIZATION · {user?.organization?.name}</span>
              <h2>Make every message<br />feel personal.</h2>
              <p>Build your pipeline, create campaigns, and review email drafts before sending.</p>
              <div className="welcome-actions">
                <Link className="button button-light" to="/outreach"><FiMail /> Open email studio</Link>
                <Link className="button button-ghost-light" to="/campaigns">View campaigns <FiArrowRight /></Link>
              </div>
            </div>
            <div className="welcome-visual" aria-hidden="true">
              <div className="visual-orbit orbit-one" />
              <div className="visual-orbit orbit-two" />
              <div className="visual-core"><FiBarChart2 /></div>
              <span className="visual-dot dot-one" /><span className="visual-dot dot-two" />
            </div>
          </section>
          <section className="stats-grid">
            <StatCard title="Total leads" value={stats.total} note="In this workspace" icon={FiUsers} tone="violet" />
            <StatCard title="Contacted" value={stats.outreach_sent} note={`${stats.opened || 0} emails opened`} icon={FiSend} tone="blue" />
            <StatCard title="Replies" value={stats.replied} note={`${stats.interested || 0} interested`} icon={FiMail} tone="green" />
            <StatCard title="Customers" value={stats.customers} note={`${stats.drafts || 0} email drafts`} icon={FiBarChart2} tone="amber" />
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div><span className="eyebrow">LATEST ACTIVITY</span><h3>Recent leads</h3></div>
              <Link className="text-button" to="/leads">View all <FiArrowRight /></Link>
            </div>
            <LeadTable compact leads={leads.slice(0, 6)} />
          </section>
        </>
      )}
    </>
  );
}
