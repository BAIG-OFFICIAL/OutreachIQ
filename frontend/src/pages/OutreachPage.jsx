import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiCheck, FiCheckCircle, FiEdit3, FiLoader, FiMail, FiSend, FiZap } from 'react-icons/fi';
import api from '../api';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import Notice from '../components/common/Notice';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';

export default function OutreachPage() {
  const [searchParams] = useSearchParams();
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [leadId, setLeadId] = useState(searchParams.get('leadId') || '');
  const [campaignId, setCampaignId] = useState('');
  const [instruction, setInstruction] = useState(searchParams.get('instruction') || '');
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState(null);

  const selectedLead = useMemo(
    () => leads.find((lead) => String(lead.id) === String(leadId)),
    [leads, leadId],
  );

  const load = async () => {
    try {
      const [leadResponse, campaignResponse, templateResponse, draftResponse] = await Promise.all([
        api.get('/saas/leads'),
        api.get('/saas/campaigns'),
        api.get('/saas/templates'),
        api.get('/saas/drafts'),
      ]);
      setLeads(Array.isArray(leadResponse.data) ? leadResponse.data : []);
      setCampaigns(Array.isArray(campaignResponse.data) ? campaignResponse.data : []);
      setTemplates(Array.isArray(templateResponse.data) ? templateResponse.data : []);
      setDrafts(Array.isArray(draftResponse.data) ? draftResponse.data : []);
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const generate = async () => {
    if (!leadId) {
      setNotice({ type: 'error', text: 'Choose a lead before generating a draft.' });
      return;
    }
    if (!campaignId) {
      setNotice({ type: 'error', text: 'Choose a campaign so the email can use your offer and audience details.' });
      return;
    }
    setWorking(true);
    setNotice(null);
    try {
      const { data } = await api.post(`/saas/leads/${leadId}/drafts`, {
        campaign_id: campaignId,
        instruction,
      });
      const generated = { ...data, lead_id: Number(leadId), campaign_id: Number(campaignId), status: 'draft' };
      setDraft(generated);
      setDrafts((previous) => [generated, ...previous]);
      setNotice({ type: 'success', text: 'Preview draft created. Review and edit it before approval.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.details || error.response?.data?.error || error.message });
    } finally {
      setWorking(false);
    }
  };

  const useTemplate = async (template) => {
    if (!selectedLead) {
      setNotice({ type: 'error', text: 'Choose a lead before using a template.' });
      return;
    }
    const replacements = {
      '{{name}}': selectedLead.name || 'there',
      '{{company}}': selectedLead.company || 'your company',
      '{{location}}': selectedLead.location || '',
    };
    const fill = (text) => Object.entries(replacements).reduce(
      (value, [key, replacement]) => value.replaceAll(key, replacement),
      text || '',
    );
    setWorking(true);
    setNotice(null);
    try {
      const payload = {
        lead_id: selectedLead.id,
        campaign_id: campaignId || null,
        subject: fill(template.subject),
        body: fill(template.body),
      };
      const { data } = await api.post('/saas/drafts', payload);
      const created = {
        ...payload,
        id: data.id,
        lead_name: selectedLead.name,
        lead_email: selectedLead.email,
        status: 'draft',
      };
      setDraft(created);
      setDrafts((previous) => [created, ...previous]);
      setNotice({ type: 'success', text: 'Template copied into a new editable draft.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setWorking(false);
    }
  };

  const selectDraft = (item) => {
    setDraft(item);
    setLeadId(String(item.lead_id));
    setCampaignId(item.campaign_id ? String(item.campaign_id) : '');
  };

  const saveDraft = async () => {
    if (!draft || !selectedLead) {
      setNotice({ type: 'error', text: 'Choose a lead and draft before saving.' });
      return;
    }
    setWorking(true);
    setNotice(null);
    try {
      if (draft.id) {
        await api.put(`/saas/drafts/${draft.id}`, { subject: draft.subject, body: draft.body });
      } else {
        const { data } = await api.post('/saas/drafts', {
          lead_id: selectedLead.id,
          campaign_id: campaignId || null,
          subject: draft.subject,
          body: draft.body,
        });
        setDraft((previous) => ({ ...previous, id: data.id }));
      }
      setDraft((previous) => ({ ...previous, status: 'draft' }));
      setNotice({ type: 'success', text: 'Draft updated for this preview session.' });
      await load();
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setWorking(false);
    }
  };

  const approveDraft = async () => {
    if (!draft?.id) {
      await saveDraft();
      if (!draft?.id) return;
    }
    setWorking(true);
    setNotice(null);
    try {
      await api.put(`/saas/drafts/${draft.id}`, { subject: draft.subject, body: draft.body });
      await api.post(`/saas/drafts/${draft.id}/approve`);
      setDraft((previous) => ({ ...previous, status: 'approved' }));
      setNotice({ type: 'success', text: 'Draft approved in this preview. Email sending is not connected yet.' });
      await load();
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setWorking(false);
    }
  };

  const sendDraft = async () => {
    if (!draft?.id || draft.status !== 'approved') return;
    if (!window.confirm('This frontend-only demo cannot send email. Continue to verify that sending is unavailable?')) return;
    setWorking(true);
    setNotice(null);
    try {
      const { data } = await api.post(`/saas/drafts/${draft.id}/send`);
      setNotice({
        type: data.dry_run ? 'error' : 'success',
        text: data.message || 'Email sending is unavailable in this demo.',
      });
      if (data.sent) setDraft((previous) => ({ ...previous, status: 'sent' }));
      await load();
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.details || error.response?.data?.error || error.message });
    } finally {
      setWorking(false);
    }
  };

  if (loading) return <LoadingState label="Loading email studio…" />;

  return (
    <>
      <PageHeader
        eyebrow="PERSONALIZED OUTREACH"
        title="Email studio"
        description="Preview the email workflow. Backend integration, AI drafting, and email delivery are still in progress."
      />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <div className="studio-layout">
        <section className="panel studio-compose">
          <div className="panel-heading">
            <div><span className="eyebrow">COMPOSER</span><h3>Build a personalized email</h3></div>
            <span className="draft-step"><FiEdit3 /> Review before sending</span>
          </div>
          <div className="studio-select-grid">
            <label>Lead
              <select onChange={(event) => setLeadId(event.target.value)} value={leadId}>
                <option value="">Select a lead</option>
                {leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.name} {lead.company ? `· ${lead.company}` : ''}</option>)}
              </select>
            </label>
            <label>Campaign brief
              <select onChange={(event) => setCampaignId(event.target.value)} value={campaignId}>
                <option value="">Select a campaign</option>
                {campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.name}</option>)}
              </select>
            </label>
          </div>
          {selectedLead && (
            <div className="recipient-card">
              <span className="recipient-avatar">{selectedLead.name?.charAt(0)?.toUpperCase() || '?'}</span>
              <div><strong>{selectedLead.name}</strong><span>{selectedLead.email || 'No email address'}{selectedLead.company ? ` · ${selectedLead.company}` : ''}</span></div>
              <StatusBadge status={selectedLead.status} />
            </div>
          )}
          <label className="instruction-field">Draft instructions <span>Optional</span>
            <textarea
              onChange={(event) => setInstruction(event.target.value)}
              placeholder="Optional notes to include in the locally generated draft."
              rows="2"
              value={instruction}
            />
          </label>
          <div className="studio-actions">
            <button className="button button-primary" disabled={working} onClick={generate} type="button">
              {working ? <FiLoader className="spin" /> : <FiZap />}
              Create preview draft
            </button>
            {templates.length > 0 && (
              <select
                aria-label="Use saved template"
                className="template-picker"
                disabled={working}
                onChange={(event) => {
                  const template = templates.find((item) => String(item.id) === event.target.value);
                  if (template) useTemplate(template);
                  event.target.value = '';
                }}
                defaultValue=""
              >
                <option value="">Start from a template…</option>
                {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
              </select>
            )}
          </div>

          <div className="email-editor">
            <div className="editor-topline"><span>EMAIL PREVIEW & EDITOR</span>{draft && <StatusBadge status={draft.status} />}</div>
            {draft ? (
              <>
                <label>Subject
                  <input
                    disabled={draft.status === 'sent'}
                    onChange={(event) => setDraft((previous) => ({ ...previous, subject: event.target.value }))}
                    value={draft.subject || ''}
                  />
                </label>
                <label>Message
                  <textarea
                    className="email-body-editor"
                    disabled={draft.status === 'sent'}
                    onChange={(event) => setDraft((previous) => ({ ...previous, body: event.target.value }))}
                    rows="11"
                    value={draft.body || ''}
                  />
                </label>
                <div className="editor-actions">
                  <button className="button button-outline" disabled={working || draft.status === 'sent'} onClick={saveDraft} type="button"><FiCheck /> Save edits</button>
                  {draft.status === 'draft' && <button className="button button-primary" disabled={working} onClick={approveDraft} type="button"><FiCheckCircle /> Approve</button>}
                  {draft.status === 'approved' && <button className="button button-primary" disabled={working} onClick={sendDraft} type="button"><FiSend /> Test send (not sent)</button>}
                </div>
              </>
            ) : (
              <EmptyState
                icon={FiMail}
                title="Your email appears here"
                description="Choose a lead and campaign, then create a local draft or start from a saved template."
              />
            )}
          </div>
        </section>

        <aside className="panel draft-queue">
          <div className="panel-heading"><div><span className="eyebrow">WORK QUEUE</span><h3>Recent drafts <span className="heading-count">{drafts.length}</span></h3></div></div>
          {drafts.length ? (
            <div className="draft-list">
              {drafts.map((item) => (
                <button className={`draft-list-item ${draft?.id === item.id ? 'selected' : ''}`} key={item.id} onClick={() => selectDraft(item)} type="button">
                  <span className="draft-list-icon"><FiMail /></span>
                  <span className="draft-list-copy">
                    <strong>{item.lead_name || 'Lead'}</strong>
                    <span>{item.subject || 'No subject'}</span>
                    <small>{item.campaign_name || 'No campaign'}</small>
                  </span>
                  <StatusBadge status={item.status} />
                </button>
              ))}
            </div>
          ) : (
            <EmptyState icon={FiMail} title="No drafts yet" description="Created and saved emails will appear here." />
          )}
        </aside>
      </div>
    </>
  );
}
