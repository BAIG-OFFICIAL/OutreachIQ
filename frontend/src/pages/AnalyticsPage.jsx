import { useEffect, useState } from 'react';
import { FiBarChart2, FiMail, FiMessageCircle, FiUsers } from 'react-icons/fi';
import api from '../api';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import Notice from '../components/common/Notice';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';

function rate(value, base) {
  if (!base) return '0%';
  return `${Math.round((Number(value || 0) / Number(base)) * 100)}%`;
}

export default function AnalyticsPage() {
  const [data, setData] = useState({ overview: {}, campaigns: [] });
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    api.get('/saas/analytics')
      .then((response) => setData(response.data || { overview: {}, campaigns: [] }))
      .catch((error) => setNotice({ type: 'error', text: error.response?.data?.error || error.message }))
      .finally(() => setLoading(false));
  }, []);

  const stats = data.overview || {};

  return (
    <>
      <PageHeader eyebrow="PERFORMANCE" title="Analytics" description="Organization-scoped pipeline and email engagement metrics." />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      {loading ? <LoadingState label="Calculating organization analytics…" /> : (
        <>
          <section className="stats-grid">
            <StatCard title="Leads" value={stats.total_leads} note="In this workspace" icon={FiUsers} tone="violet" />
            <StatCard title="Contacted" value={stats.contacted} note="Outreach sent" icon={FiMail} tone="blue" />
            <StatCard title="Replies" value={stats.replies} note={`${rate(stats.replies, stats.contacted)} reply rate`} icon={FiMessageCircle} tone="green" />
            <StatCard title="Customers" value={stats.customers} note={`${stats.interested || 0} marked interested`} icon={FiBarChart2} tone="amber" />
          </section>
          <section className="panel">
            <div className="panel-heading"><div><span className="eyebrow">CAMPAIGN PERFORMANCE</span><h3>Campaigns</h3></div></div>
            {data.campaigns?.length ? (
              <div className="analytics-table-wrap">
                <table className="leads-table analytics-table">
                  <thead><tr><th>Campaign</th><th>Leads</th><th>Contacted</th><th>Open rate</th><th>Replies</th><th>Reply rate</th><th>Bounced</th></tr></thead>
                  <tbody>
                    {data.campaigns.map((campaign) => (
                      <tr key={campaign.id}>
                        <td><strong className="company-name">{campaign.name}</strong></td>
                        <td>{campaign.leads || 0}</td>
                        <td>{campaign.contacted || 0}</td>
                        <td>{rate(campaign.opened, campaign.contacted)}</td>
                        <td>{campaign.replies || 0}</td>
                        <td>{rate(campaign.replies, campaign.contacted)}</td>
                        <td>{campaign.bounced || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState icon={FiBarChart2} title="Campaign metrics will appear here" description="Create a campaign and attach leads to see its performance." />}
          </section>
          <div className="analytics-disclaimer">Metrics reflect data currently recorded by the application. Opens require pixel loading; bounce counts are available only when a lead is marked bounced. Provider webhooks for delivery and bounce events are not configured.</div>
        </>
      )}
    </>
  );
}
