import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiClock, FiMail, FiRefreshCw } from 'react-icons/fi';
import api from '../api';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import Notice from '../components/common/Notice';
import PageHeader from '../components/common/PageHeader';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

export default function FollowUpsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get('/saas/followups');
      setLeads(Array.isArray(data) ? data : []);
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <PageHeader
        eyebrow="RELATIONSHIP MANAGEMENT"
        title="Follow-ups"
        description="Review leads that have not replied and prepare a relevant next message."
        actions={<button className="button button-outline" onClick={load} type="button"><FiRefreshCw /> Refresh</button>}
      />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <section className="panel">
        <div className="panel-heading">
          <div><span className="eyebrow">NEEDS ATTENTION</span><h3>Follow-up queue <span className="heading-count">{leads.length}</span></h3></div>
          <span className="followup-policy"><FiClock /> Replies are excluded</span>
        </div>
        {loading ? <LoadingState label="Checking your follow-up queue…" /> : leads.length ? (
          <div className="followup-list">
            {leads.map((lead) => (
              <article className="followup-row" key={lead.id}>
                <span className="avatar">{(lead.name || '?').charAt(0).toUpperCase()}</span>
                <div className="followup-contact">
                  <strong>{lead.name || 'Unnamed lead'}</strong>
                  <span>{lead.company || lead.email || 'No company details'}</span>
                </div>
                <div className="followup-date"><small>Last contacted</small><span>{formatDate(lead.last_outreach_at)}</span></div>
                <Link
                  className="button button-outline"
                  to={`/outreach?leadId=${lead.id}&instruction=${encodeURIComponent('Write a polite follow-up that briefly references the previous outreach, adds helpful context, and makes it easy to decline.')}`}
                >
                  <FiMail /> Draft follow-up <FiArrowRight />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FiClock}
            title="Your follow-up queue is clear"
            description="Leads with a sent email and no reply after two days will appear here."
          />
        )}
      </section>
      <div className="automation-note">
        <FiClock />
        <span><strong>Human-reviewed follow-ups.</strong> The current workspace queues suggested follow-ups for review; automatic scheduled sending is disabled until a tenant-safe scheduler and consent settings are configured.</span>
      </div>
    </>
  );
}
