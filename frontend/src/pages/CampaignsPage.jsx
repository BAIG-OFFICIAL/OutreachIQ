import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiBriefcase, FiPlus, FiTarget, FiUsers } from 'react-icons/fi';
import api from '../api';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import Notice from '../components/common/Notice';
import PageHeader from '../components/common/PageHeader';

const INITIAL_FORM = {
  name: '',
  description: '',
  product_name: '',
  product_description: '',
  target_audience: '',
};

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = async () => {
    try {
      const response = await api.get('/saas/campaigns');
      setCampaigns(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const create = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await api.post('/saas/campaigns', form);
      setForm(INITIAL_FORM);
      setShowForm(false);
      setNotice({ type: 'success', text: 'Campaign added to this preview session.' });
      await load();
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="CAMPAIGN MANAGEMENT"
        title="Campaigns"
        description="Define what you offer and who you want to reach. Local draft suggestions use this context."
        actions={<button className="button button-primary" onClick={() => setShowForm((value) => !value)} type="button"><FiPlus /> New campaign</button>}
      />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />

      {showForm && (
        <section className="panel campaign-form-panel">
          <div className="panel-heading"><div><span className="eyebrow">CAMPAIGN BRIEF</span><h3>What are you promoting?</h3></div></div>
          <form className="lead-form-grid" onSubmit={create}>
            <label>Campaign name <span className="required">*</span><input onChange={update('name')} required value={form.name} /></label>
            <label>Product or service<input onChange={update('product_name')} value={form.product_name} /></label>
            <label className="wide-field">Description of your offer<textarea onChange={update('product_description')} placeholder="Describe the value you provide. Keep claims accurate." rows="3" value={form.product_description} /></label>
            <label className="wide-field">Target audience<textarea onChange={update('target_audience')} placeholder="Who is this campaign for?" rows="2" value={form.target_audience} /></label>
            <label className="wide-field">Internal notes<textarea onChange={update('description')} placeholder="Optional notes for your team" rows="2" value={form.description} /></label>
            <div className="wide-field form-submit-row"><button className="button button-primary" disabled={saving} type="submit">{saving ? 'Creating…' : 'Create campaign'}</button></div>
          </form>
        </section>
      )}

      {loading ? <LoadingState label="Loading campaigns…" /> : campaigns.length === 0 ? (
        <section className="panel">
          <EmptyState
            icon={FiTarget}
            title="Start with a campaign brief"
            description="Add your product, service, and target audience so local email drafts have relevant context."
            action={<button className="button button-primary" onClick={() => setShowForm(true)} type="button"><FiPlus /> Create campaign</button>}
          />
        </section>
      ) : (
        <section className="campaign-grid">
          {campaigns.map((campaign) => (
            <article className="panel campaign-card" key={campaign.id}>
              <div className="campaign-card-top">
                <span className="campaign-icon"><FiBriefcase /></span>
                <span className={`status-badge status-${campaign.status || 'draft'}`}>{campaign.status || 'draft'}</span>
              </div>
              <span className="eyebrow">CAMPAIGN BRIEF</span>
              <h3>{campaign.name}</h3>
              <p>{campaign.product_description || campaign.description || 'Add an offer description to give your email drafts more context.'}</p>
              <div className="campaign-meta">
                <span><FiUsers /> {campaign.lead_count || 0} leads</span>
                {campaign.product_name && <span><FiTarget /> {campaign.product_name}</span>}
              </div>
              {campaign.target_audience && <div className="audience-note"><strong>Audience</strong><span>{campaign.target_audience}</span></div>}
              <Link className="text-button" to="/outreach">Create email drafts <FiArrowRight /></Link>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
