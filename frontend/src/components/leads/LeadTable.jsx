import { Link } from 'react-router-dom';
import { FiMail, FiSend, FiUsers } from 'react-icons/fi';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function LeadTable({ leads, onStatusChange, compact = false }) {
  if (!leads.length) {
    return (
      <EmptyState
        icon={FiUsers}
        title="No leads found"
        description="Add a lead manually or import your CSV list."
      />
    );
  }

  return (
    <div className="table-scroll">
      <table className="leads-table">
        <thead>
          <tr>
            <th>Contact</th>
            <th>Company</th>
            <th>Campaign</th>
            <th>Status</th>
            {!compact && <th>Added</th>}
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id}>
              <td>
                <div className="lead-person">
                  <span className="avatar">{(lead.name || '?').trim().charAt(0).toUpperCase()}</span>
                  <span className="lead-details">
                    <strong>{lead.name || 'Unnamed lead'}</strong>
                    <span>{lead.email || lead.phone || 'No contact details'}</span>
                  </span>
                </div>
              </td>
              <td>
                <span className="company-name">{lead.company || '—'}</span>
                <span className="company-location">{[lead.job_title, lead.industry, lead.location].filter(Boolean).join(' · ')}</span>
              </td>
              <td className="date-cell">{lead.campaign_name || '—'}</td>
              <td>
                {onStatusChange ? (
                  <select
                    aria-label={`Set status for ${lead.name}`}
                    className="status-select"
                    onChange={(event) => onStatusChange(lead, event.target.value)}
                    value={lead.status || 'new'}
                  >
                    {[
                      ['new', 'New'],
                      ['contacted', 'Contacted'],
                      ['interested', 'Interested'],
                      ['not_interested', 'Not interested'],
                      ['follow_up_required', 'Follow-up required'],
                      ['customer', 'Customer'],
                      ['analyzed', 'Analyzed'],
                    ].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                ) : <StatusBadge status={lead.status} />}
              </td>
              {!compact && <td className="date-cell">{formatDate(lead.created_at)}</td>}
              <td>
                <Link
                  aria-label={`Create an email for ${lead.name || 'lead'}`}
                  className="icon-action send-action"
                  title={lead.email ? 'Open email studio' : 'Add an email address before emailing'}
                  onClick={(event) => { if (!lead.email) event.preventDefault(); }}
                  to={`/outreach?leadId=${lead.id}`}
                >
                  {lead.email ? <FiSend /> : <FiMail />}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
