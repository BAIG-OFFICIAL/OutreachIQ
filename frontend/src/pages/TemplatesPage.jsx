import { useEffect, useState } from 'react';
import { FiFileText, FiPlus, FiTrash2 } from 'react-icons/fi';
import api from '../api';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import Notice from '../components/common/Notice';
import PageHeader from '../components/common/PageHeader';

const EMPTY_FORM = { name: '', subject: '', body: '' };

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get('/saas/templates');
      setTemplates(Array.isArray(data) ? data : []);
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await api.post('/saas/templates', form);
      setForm(EMPTY_FORM);
      setNotice({ type: 'success', text: 'Template added to this preview session.' });
      await load();
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (template) => {
    if (!window.confirm(`Delete the template “${template.name}”?`)) return;
    try {
      await api.delete(`/saas/templates/${template.id}`);
      setTemplates((current) => current.filter((item) => item.id !== template.id));
      setNotice({ type: 'success', text: 'Template removed from this preview session.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.error || error.message });
    }
  };

  return (
    <>
      <PageHeader eyebrow="REUSABLE CONTENT" title="Email templates" description="Preview the template workflow and personalize messages with simple placeholders." />
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <div className="template-page-grid">
        <section className="panel">
          <div className="panel-heading"><div><span className="eyebrow">NEW TEMPLATE</span><h3>Create a template</h3></div></div>
          <form className="stacked-form" onSubmit={save}>
            <label>Template name<input onChange={(event) => setForm({ ...form, name: event.target.value })} required value={form.name} /></label>
            <label>Subject line<input onChange={(event) => setForm({ ...form, subject: event.target.value })} required value={form.subject} /></label>
            <label>Email body<textarea onChange={(event) => setForm({ ...form, body: event.target.value })} required rows="8" value={form.body} /></label>
            <div className="template-help">Personalization fields: <code>{'{{name}}'}</code>, <code>{'{{company}}'}</code>, <code>{'{{location}}'}</code></div>
            <button className="button button-primary" disabled={saving} type="submit"><FiPlus /> {saving ? 'Saving…' : 'Save template'}</button>
          </form>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR LIBRARY</span><h3>Saved templates</h3></div></div>
          {loading ? <LoadingState label="Loading templates…" /> : templates.length ? (
            <div className="template-list">
              {templates.map((template) => (
                <article className="template-card" key={template.id}>
                  <div className="template-card-icon"><FiFileText /></div>
                  <div className="template-card-copy">
                    <strong>{template.name}</strong>
                    <span>{template.subject}</span>
                    <p>{template.body}</p>
                  </div>
                  <button aria-label={`Delete ${template.name}`} className="icon-action danger-action" onClick={() => remove(template)} title="Delete template" type="button"><FiTrash2 /></button>
                </article>
              ))}
            </div>
          ) : <EmptyState icon={FiFileText} title="No templates yet" description="Create a reusable message for your organization." />}
        </section>
      </div>
    </>
  );
}
