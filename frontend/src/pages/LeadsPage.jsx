import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiPlus, FiSearch, FiUploadCloud, FiUsers } from 'react-icons/fi';
import api from '../api';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import Notice from '../components/common/Notice';
import PageHeader from '../components/common/PageHeader';
import LeadTable from '../components/leads/LeadTable';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  company: '',
  job_title: '',
  industry: '',
  location: '',
  website: '',
  notes: '',
  campaign_id: '',
};

export default function LeadsPage() {
  const [searchParams] = useSearchParams();
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(searchParams.get('add') === '1');
  const [file, setFile] = useState(null);
  const [importCampaignId, setImportCampaignId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = async () => {
    try {
      const [leadResponse, campaignResponse] = await Promise.all([
        api.get('/saas/leads'),
        api.get('/saas/campaigns'),
      ]);
      setLeads(Array.isArray(leadResponse.data) ? leadResponse.data : []);
      setCampaigns(Array.isArray(campaignResponse.data) ? campaignResponse.data : []);
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return leads.filter((lead) => !needle || [
      lead.name, lead.email, lead.company, lead.industry, lead.location, lead.status,
    ].some((value) => String(value || '').toLowerCase().includes(needle)));
  }, [leads, search]);

  const setField = (key) => (event) => {
    setForm((previous) => ({ ...previous, [key]: event.target.value }));
  };

  const createLead = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await api.post('/saas/leads', form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      setNotice({ type: 'success', text: 'Lead added to this preview session.' });
      await load();
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setSaving(false);
    }
  };

  const importFile = async (event) => {
    event.preventDefault();
    if (!file) {
      setNotice({ type: 'error', text: 'Choose a CSV file first.' });
      return;
    }
    const data = new FormData();
    data.append('file', file);
    if (importCampaignId) data.append('campaign_id', importCampaignId);
    setImporting(true);
    setNotice(null);
    try {
      const response = await api.post('/saas/leads/import', data);
      setNotice({ type: 'success', text: response.data.message });
      setFile(null);
      setImportCampaignId('');
      event.target.reset();
      await load();
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setImporting(false);
    }
  };

  const updateStatus = async (lead, status) => {
    setNotice(null);
    try {
      await api.put(`/saas/leads/${lead.id}/status`, { status });
      setLeads((previous) => previous.map((item) => item.id === lead.id ? { ...item, status } : item));
      setNotice({ type: 'success', text: `${lead.name}'s status was updated.` });
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="PIPELINE MANAGEMENT"
        title="Leads"
        description="Organize prospects and keep useful context attached to every contact."
        actions={<button className="button button-primary" onClick={() => setShowForm((value) => !value)} type="button"><FiPlus /> Add lead</button>}
      />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />

      {showForm && (
        <section className="panel lead-form-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">NEW CONTACT</span><h3>Add a lead</h3></div>
            <button className="text-button" onClick={() => setShowForm(false)} type="button">Close</button>
          </div>
          <form className="lead-form-grid" onSubmit={createLead}>
            <label>Full name <span className="required">*</span><input onChange={setField('name')} required value={form.name} /></label>
            <label>Email address<input onChange={setField('email')} type="email" value={form.email} /></label>
            <label>Company<input onChange={setField('company')} value={form.company} /></label>
            <label>Job title<input onChange={setField('job_title')} value={form.job_title} /></label>
            <label>Industry<input onChange={setField('industry')} value={form.industry} /></label>
            <label>Location<input onChange={setField('location')} value={form.location} /></label>
            <label>Website<input onChange={setField('website')} type="url" value={form.website} /></label>
            <label>Phone<input onChange={setField('phone')} type="tel" value={form.phone} /></label>
            <label className="wide-field">Campaign
              <select onChange={setField('campaign_id')} value={form.campaign_id}>
                <option value="">No campaign</option>
                {campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.name}</option>)}
              </select>
            </label>
            <label className="wide-field">Notes<textarea onChange={setField('notes')} rows="3" value={form.notes} /></label>
            <div className="wide-field form-submit-row">
              <button className="button button-primary" disabled={saving} type="submit">{saving ? 'Saving…' : 'Save lead'}</button>
            </div>
          </form>
        </section>
      )}

      <section className="panel import-panel">
        <div className="import-copy">
          <span className="import-icon"><FiUploadCloud /></span>
          <div><strong>Import a lead list</strong><span>CSV files up to 5 MB are validated and read in your browser. Supports name, email, company, job title, industry, location, website, phone, and notes.</span></div>
        </div>
        <form className="import-actions" onSubmit={importFile}>
          <select aria-label="Assign imported leads to campaign" onChange={(event) => setImportCampaignId(event.target.value)} value={importCampaignId}>
            <option value="">No campaign</option>
            {campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.name}</option>)}
          </select>
          <label className="file-picker">
            <input accept=".csv" onChange={(event) => setFile(event.target.files?.[0] || null)} type="file" />
            <span>{file?.name || 'Choose file'}</span>
          </label>
          <button className="button button-primary" disabled={importing} type="submit">
            <FiUploadCloud /> {importing ? 'Importing…' : 'Import'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-heading leads-heading">
          <div><span className="eyebrow">PREVIEW DATA</span><h3>All leads <span className="heading-count">{leads.length}</span></h3></div>
          <label className="search-field">
            <FiSearch aria-hidden="true" />
            <input aria-label="Search leads" onChange={(event) => setSearch(event.target.value)} placeholder="Search name, company, industry…" value={search} />
          </label>
        </div>
        {loading ? <LoadingState label="Loading organization leads…" /> : filtered.length ? (
          <LeadTable leads={filtered} onStatusChange={updateStatus} />
        ) : (
          <EmptyState
            icon={FiUsers}
            title={search ? 'No matching leads' : 'Your lead list is ready'}
            description={search ? 'Try another search term.' : 'Add a contact or import your first CSV list.'}
            action={!search && <button className="button button-outline" onClick={() => setShowForm(true)} type="button"><FiPlus /> Add first lead</button>}
          />
        )}
      </section>
    </>
  );
}
