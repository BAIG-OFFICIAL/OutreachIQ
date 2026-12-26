import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiActivity,
  FiArrowRight,
  FiBarChart2,
  FiMail,
  FiMessageCircle,
  FiPlus,
  FiSend,
  FiTarget,
  FiUsers,
} from 'react-icons/fi';
import api from '../api';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import Notice from '../components/common/Notice';
import LoadingState from '../components/common/LoadingState';
import StatCard from '../components/common/StatCard';
import LeadTable from '../components/leads/LeadTable';
import { useAuth } from '../context/AuthContext';

function CampaignPerformance({ campaigns }) {
  return (
    <section className="panel dashboard-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">CAMPAIGN PERFORMANCE</span>
          <h3>Outreach by campaign</h3>
        </div>
        <Link className="text-button" to="/analytics">Analytics <FiArrowRight /></Link>
      </div>
      {campaigns.length ? (
        <div className="campaign-performance-list">
          {campaigns.slice(0, 5).map((campaign) => {
            const leads = Number(campaign.leads) || 0;
            const contacted = Number(campaign.contacted) || 0;
            const replies = Number(campaign.replies) || 0;
            const contactedRate = leads ? Math.min((contacted / leads) * 100, 100) : 0;
            const replyRate = contacted ? Math.round((replies / contacted) * 100) : 0;

            return (
              <article className="campaign-performance-row" key={campaign.id}>
                <div className="campaign-performance-copy">
                  <strong>{campaign.name}</strong>
                  <span>{contacted} of {leads} leads contacted</span>
                </div>
                <div
                  aria-label={`${contacted} of ${leads} leads contacted`}
                  className="campaign-performance-track"
                  role="img"
                >
                  <span style={{ width: `${contactedRate}%` }} />
                </div>
                <div className="campaign-performance-meta">
                  <span>{replies} {replies === 1 ? 'reply' : 'replies'}</span>
                  <span>{replyRate}% reply rate</span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={FiTarget}
          title="Campaign results will appear here"
          description="Create a campaign and attach leads to compare recorded outreach and replies."
          action={<Link className="button button-outline" to="/campaigns"><FiPlus /> Create campaign</Link>}
        />
      )}
      <p className="data-footnote">Based on data currently recorded in this preview workspace.</p>
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [campaignPerformance, setCampaignPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/saas/dashboard'),
      api.get('/saas/leads'),
      api.get('/saas/campaigns'),
      api.get('/saas/analytics'),
    ])
      .then(([statsResponse, leadsResponse, campaignsResponse, analyticsResponse]) => {
        if (!active) return;
        setStats(statsResponse.data || {});
        setLeads(Array.isArray(leadsResponse.data) ? leadsResponse.data : []);
        setCampaigns(Array.isArray(campaignsResponse.data) ? campaignsResponse.data : []);
        setCampaignPerformance(Array.isArray(analyticsResponse.data?.campaigns)
          ? analyticsResponse.data.campaigns
          : []);
      })
      .catch((error) => {
        if (active) setNotice({ type: 'error', text: error.response?.data?.error || error.message });
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const activeCampaigns = campaigns.filter((campaign) => (
    ['active', 'running', 'sending'].includes(String(campaign.status || '').toLowerCase())
  )).length;
  const replyRate = stats.outreach_sent
    ? `${Math.round((Number(stats.replied || 0) / Number(stats.outreach_sent)) * 100)}%`
    : '0%';

  return (
    <>
      <PageHeader
        eyebrow="WORKSPACE OVERVIEW"
        title={`Good to see you, ${user?.name?.split(' ')[0] || 'there'}.`}
        description="A clear view of your outreach activity, based on data in this preview workspace."
        actions={(
          <>
            <Link className="button button-outline" to="/campaigns"><FiTarget /> Campaigns</Link>
            <Link className="button button-primary" to="/leads?add=1"><FiPlus /> Add a lead</Link>
          </>
        )}
      />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      {loading ? <LoadingState label="Loading your organization overview…" /> : (
        <>
          <section className="dashboard-welcome">
            <div className="dashboard-welcome-copy">
              <span className="eyebrow"><FiActivity /> WORKSPACE SNAPSHOT</span>
              <h2>Make every conversation count.</h2>
              <p>Manage your leads, shape thoughtful campaigns, and review every draft before it goes out.</p>
            </div>
            <div className="dashboard-quick-actions">
              <Link to="/outreach"><FiMail /><span>Open email studio</span><FiArrowRight /></Link>
              <Link to="/leads?add=1"><FiUsers /><span>Add a lead</span><FiArrowRight /></Link>
              <Link to="/campaigns"><FiTarget /><span>View campaigns</span><FiArrowRight /></Link>
            </div>
          </section>
          <section className="stats-grid">
            <StatCard title="Total leads" value={stats.total} note="In this workspace" icon={FiUsers} tone="violet" />
            <StatCard title="Emails sent" value="—" note="Email delivery is not connected" icon={FiSend} tone="blue" />
            <StatCard title="Replies received" value={stats.replied} note="Recorded in this workspace" icon={FiMessageCircle} tone="green" />
            <StatCard title="Reply rate" value={replyRate} note={`${stats.replied || 0} / ${stats.outreach_sent || 0} contacted leads`} icon={FiMail} tone="green" />
            <StatCard title="Active campaigns" value={activeCampaigns} note="Currently running" icon={FiBarChart2} tone="amber" />
          </section>
          <div className="dashboard-content-grid">
            <CampaignPerformance campaigns={campaignPerformance} />
            <section className="panel dashboard-panel dashboard-leads">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">LATEST CONTACTS</span>
                  <h3>Recently added leads</h3>
                </div>
                <Link className="text-button" to="/leads">View all <FiArrowRight /></Link>
              </div>
              <LeadTable compact leads={leads.slice(0, 5)} />
            </section>
          </div>
        </>
      )}
    </>
  );
}
