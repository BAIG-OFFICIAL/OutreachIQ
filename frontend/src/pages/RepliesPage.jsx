import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMessageCircle, FiSend, FiUser } from 'react-icons/fi';
import api from '../api';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import Notice from '../components/common/Notice';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';

function formatDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString();
}

export default function RepliesPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    api.get('/saas/replies')
      .then(({ data }) => setLeads(Array.isArray(data) ? data : []))
      .catch((error) => setNotice({ type: 'error', text: error.response?.data?.error || error.message }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader eyebrow="INBOUND CONVERSATIONS" title="Replies" description="Keep incoming responses visible and decide on the next step for each lead." />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <section className="panel">
        <div className="panel-heading"><div><span className="eyebrow">REPLIED LEADS</span><h3>Recent replies <span className="heading-count">{leads.length}</span></h3></div></div>
        {loading ? <LoadingState label="Loading replies…" /> : leads.length ? (
          <div className="reply-list">
            {leads.map((lead) => (
              <article className="reply-card" key={lead.id}>
                <div className="reply-card-heading">
                  <span className="reply-avatar"><FiUser /></span>
                  <div className="reply-contact"><strong>{lead.name || 'Lead'}</strong><span>{lead.company || lead.email}</span></div>
                  <time>{formatDate(lead.replied_at)}</time>
                </div>
                <div className="reply-content">
                  <strong>{lead.reply_subject || 'Reply received'}</strong>
                  <p>{lead.reply_body || 'No message content was stored.'}</p>
                </div>
                <div className="reply-card-actions">
                  <StatusBadge status={lead.status} />
                  <Link className="button button-outline" to={`/outreach?leadId=${lead.id}&instruction=${encodeURIComponent(`Draft a thoughtful response to this reply: ${lead.reply_body || ''}`)}`}>
                    <FiSend /> Prepare a response
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon={FiMessageCircle} title="No replies yet" description="Replies matched to your organization’s leads will appear here." />
        )}
      </section>
    </>
  );
}
