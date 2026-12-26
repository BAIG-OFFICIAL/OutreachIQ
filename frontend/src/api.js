// Temporary in-memory adapter for the local frontend preview.
const MAX_CSV_FILE_SIZE = 5 * 1024 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_PROFILE = {
  name: 'Demo User',
  email: 'preview@outreachiq.local',
  role: 'owner',
  organization: { name: 'OutreachIQ Demo' },
};

const workspace = {
  profile: null,
  authenticated: false,
  leads: [],
  campaigns: [],
  templates: [],
  drafts: [],
};

function response(data) {
  return { data };
}

function nextId(items) {
  return items.reduce((largest, item) => Math.max(largest, Number(item.id) || 0), 0) + 1;
}

function hasInvalidControlCharacters(text) {
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    if ((code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127) return true;
  }
  return false;
}

function csvRows(text) {
  if (hasInvalidControlCharacters(text)) {
    throw new Error('The selected file is not a valid text CSV.');
  }

  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;
  let quoteClosed = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (quoted) {
        quoted = false;
        quoteClosed = true;
      } else if (!value) {
        quoted = true;
      } else {
        throw new Error('The CSV contains a quote in an invalid position.');
      }
    } else if (character === ',' && !quoted) {
      row.push(value.trim());
      value = '';
      quoteClosed = false;
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(value.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      value = '';
      quoteClosed = false;
    } else {
      if (!quoted && quoteClosed && !/\s/.test(character)) {
        throw new Error('The CSV contains text after a quoted field.');
      }
      value += character;
    }
  }

  if (quoted) throw new Error('The CSV contains an unclosed quoted field.');
  row.push(value.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function parseLeadCsv(text, campaignId) {
  const [headerRow, ...dataRows] = csvRows(text);
  if (!headerRow) throw new Error('The CSV file is empty.');

  const aliases = {
    full_name: 'name',
    first_name: 'name',
    jobtitle: 'job_title',
    title: 'job_title',
  };
  const headers = headerRow.map((header) => {
    const normalized = header.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    return aliases[normalized] || normalized;
  });
  if (headers.some((header) => !header) || new Set(headers).size !== headers.length) {
    throw new Error('The CSV must have unique, non-empty column names.');
  }
  if (!headers.includes('name')) throw new Error('The CSV must include a name or full_name column.');

  return dataRows.map((values) => {
    if (values.length > headers.length) {
      throw new Error('A CSV row contains more fields than the header.');
    }

    const lead = Object.fromEntries(headers.map((header, index) => [header, values[index] || '']));
    if (!lead.name) throw new Error('Every CSV row must include a name.');
    if (lead.email && !EMAIL_PATTERN.test(lead.email)) {
      throw new Error(`The email address "${lead.email}" is not valid.`);
    }
    return { ...lead, campaign_id: campaignId || null, status: 'new' };
  });
}

function normalizedEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function validateLead(lead, existingLeads) {
  if (typeof lead.name !== 'string' || !lead.name.trim()) {
    throw new Error('A lead name is required.');
  }

  const email = normalizedEmail(lead.email);
  if (email && !EMAIL_PATTERN.test(email)) {
    throw new Error('Enter a valid email address.');
  }
  if (email && existingLeads.some((item) => normalizedEmail(item.email) === email)) {
    throw new Error('A lead with this email address already exists.');
  }
}

function makeDraft(workspace, lead, campaign, instruction = '') {
  const firstName = lead.name?.trim().split(/\s+/)[0] || 'there';
  const offer = campaign?.product_name || campaign?.name || 'our services';
  const context = campaign?.product_description || campaign?.description || '';
  return {
    id: nextId(workspace.drafts),
    lead_id: lead.id,
    lead_name: lead.name,
    lead_email: lead.email,
    campaign_id: campaign?.id || null,
    campaign_name: campaign?.name || '',
    subject: `A quick note about ${offer}`,
    body: `Hi ${firstName},\n\n${context ? `${context}\n\n` : ''}I thought this might be relevant to ${lead.company || 'your team'}. Would you be open to a brief conversation?\n\n${instruction ? `${instruction}\n\n` : ''}Best,\n${workspace.profile?.name || 'Your name'}`,
    status: 'draft',
    created_at: new Date().toISOString(),
  };
}

function getCampaigns(workspace) {
  return workspace.campaigns.map((campaign) => ({
    ...campaign,
    lead_count: workspace.leads.filter((lead) => String(lead.campaign_id) === String(campaign.id)).length,
  }));
}

function getDashboard(workspace) {
  const statusCount = (status) => workspace.leads.filter((lead) => lead.status === status).length;
  return {
    total: workspace.leads.length,
    outreach_sent: workspace.leads.filter((lead) => ['contacted', 'replied', 'interested', 'customer'].includes(lead.status)).length,
    opened: statusCount('opened'),
    replied: statusCount('replied'),
    interested: statusCount('interested'),
    customers: statusCount('customer'),
    drafts: workspace.drafts.length,
  };
}

function getAnalytics(workspace) {
  const dashboard = getDashboard(workspace);
  return {
    overview: {
      total_leads: dashboard.total,
      contacted: dashboard.outreach_sent,
      replies: dashboard.replied,
      customers: dashboard.customers,
      interested: dashboard.interested,
    },
    campaigns: getCampaigns(workspace).map((campaign) => {
      const leads = workspace.leads.filter((lead) => String(lead.campaign_id) === String(campaign.id));
      const contacted = leads.filter((lead) => ['contacted', 'opened', 'replied', 'interested', 'customer'].includes(lead.status)).length;
      return {
        id: campaign.id,
        name: campaign.name,
        leads: leads.length,
        contacted,
        opened: leads.filter((lead) => lead.status === 'opened').length,
        replies: leads.filter((lead) => lead.status === 'replied').length,
        bounced: leads.filter((lead) => lead.status === 'bounced').length,
      };
    }),
  };
}

async function request(method, path, payload) {
  const normalizedPath = path.replace(/\/+$/, '') || '/';
  if (normalizedPath === '/auth/session' && method === 'GET') {
    return response({ authenticated: workspace.authenticated, user: workspace.authenticated ? workspace.profile : null });
  }

  if (normalizedPath === '/auth/login' && method === 'POST') {
    workspace.profile = { ...DEMO_PROFILE, organization: { ...DEMO_PROFILE.organization } };
    workspace.authenticated = true;
    return response({ user: workspace.profile });
  }

  if (normalizedPath === '/auth/logout' && method === 'POST') {
    workspace.authenticated = false;
    return response({ success: true });
  }

  if (!workspace.authenticated) throw new Error('Start a preview session to continue.');

  if (normalizedPath === '/saas/leads' && method === 'GET') return response(workspace.leads);
  if (normalizedPath === '/saas/campaigns' && method === 'GET') return response(getCampaigns(workspace));
  if (normalizedPath === '/saas/templates' && method === 'GET') return response(workspace.templates);
  if (normalizedPath === '/saas/drafts' && method === 'GET') return response(workspace.drafts);
  if (normalizedPath === '/saas/dashboard' && method === 'GET') return response(getDashboard(workspace));
  if (normalizedPath === '/saas/analytics' && method === 'GET') return response(getAnalytics(workspace));

  if (normalizedPath === '/saas/followups' && method === 'GET') {
    return response(workspace.leads.filter((lead) => {
      if (lead.status !== 'contacted' || !lead.last_outreach_at) return false;
      return Date.now() - new Date(lead.last_outreach_at).getTime() >= 2 * 24 * 60 * 60 * 1000;
    }));
  }
  if (normalizedPath === '/saas/replies' && method === 'GET') {
    return response(workspace.leads.filter((lead) => lead.status === 'replied'));
  }
  if (normalizedPath === '/saas/settings' && method === 'GET') {
    return response({
      organization: workspace.profile.organization,
      user: workspace.profile,
      email_configured: false,
      email_mode: 'unavailable',
      ai_configured: false,
    });
  }

  if (normalizedPath === '/saas/leads' && method === 'POST') {
    validateLead(payload, workspace.leads);
    const lead = {
      ...payload,
      name: payload.name.trim(),
      email: String(payload.email || '').trim(),
      id: nextId(workspace.leads),
      status: 'new',
      created_at: new Date().toISOString(),
    };
    workspace.leads.unshift(lead);
    return response(lead);
  }
  if (normalizedPath === '/saas/leads/import' && method === 'POST') {
    const file = payload.get('file');
    if (!file) throw new Error('Choose a CSV file first.');
    if (typeof file.name !== 'string' || !file.name.toLowerCase().endsWith('.csv')) {
      throw new Error('Only CSV files are supported in the preview.');
    }
    if (file.size > MAX_CSV_FILE_SIZE) throw new Error('CSV files must be 5 MB or smaller.');
    const campaignId = payload.get('campaign_id') || null;
    const imported = parseLeadCsv(await file.text(), campaignId);
    const knownEmails = new Set(workspace.leads.map((lead) => normalizedEmail(lead.email)).filter(Boolean));
    const uniqueLeads = imported.filter((lead) => {
      const email = normalizedEmail(lead.email);
      if (!email) return true;
      if (knownEmails.has(email)) return false;
      knownEmails.add(email);
      return true;
    });
    const firstId = nextId(workspace.leads);
    workspace.leads.unshift(...uniqueLeads.map((lead, index) => ({
      ...lead,
      id: firstId + index,
      created_at: new Date().toISOString(),
    })));
    const skipped = imported.length - uniqueLeads.length;
    const message = `Imported ${uniqueLeads.length} lead${uniqueLeads.length === 1 ? '' : 's'} from CSV.`;
    return response({
      message: skipped
        ? `${message} Skipped ${skipped} duplicate lead${skipped === 1 ? '' : 's'} by email.`
        : message,
    });
  }
  if (normalizedPath === '/saas/campaigns' && method === 'POST') {
    const campaign = { ...payload, id: nextId(workspace.campaigns), status: 'draft', created_at: new Date().toISOString() };
    workspace.campaigns.unshift(campaign);
    return response(campaign);
  }
  if (normalizedPath === '/saas/templates' && method === 'POST') {
    const template = { ...payload, id: nextId(workspace.templates), created_at: new Date().toISOString() };
    workspace.templates.unshift(template);
    return response(template);
  }
  if (normalizedPath === '/saas/drafts' && method === 'POST') {
    const lead = workspace.leads.find((item) => String(item.id) === String(payload.lead_id));
    if (!lead) throw new Error('The selected lead could not be found.');
    const campaign = workspace.campaigns.find((item) => String(item.id) === String(payload.campaign_id));
    const draft = { ...makeDraft(workspace, lead, campaign), ...payload, lead_name: lead.name, lead_email: lead.email };
    workspace.drafts.unshift(draft);
    return response(draft);
  }

  const statusMatch = normalizedPath.match(/^\/saas\/leads\/(\d+)\/status$/);
  if (statusMatch && method === 'PUT') {
    const lead = workspace.leads.find((item) => String(item.id) === statusMatch[1]);
    if (!lead) throw new Error('Lead not found.');
    Object.assign(lead, payload);
    if (payload.status === 'contacted' && !lead.last_outreach_at) lead.last_outreach_at = new Date().toISOString();
    return response(lead);
  }

  const leadDraftMatch = normalizedPath.match(/^\/saas\/leads\/(\d+)\/drafts$/);
  if (leadDraftMatch && method === 'POST') {
    const lead = workspace.leads.find((item) => String(item.id) === leadDraftMatch[1]);
    const campaign = workspace.campaigns.find((item) => String(item.id) === String(payload.campaign_id));
    if (!lead || !campaign) throw new Error('Choose a valid lead and campaign.');
    const draft = makeDraft(workspace, lead, campaign, payload.instruction);
    workspace.drafts.unshift(draft);
    return response(draft);
  }

  const templateMatch = normalizedPath.match(/^\/saas\/templates\/(\d+)$/);
  if (templateMatch && method === 'DELETE') {
    workspace.templates = workspace.templates.filter((item) => String(item.id) !== templateMatch[1]);
    return response({ success: true });
  }

  const draftMatch = normalizedPath.match(/^\/saas\/drafts\/(\d+)(?:\/(approve|send))?$/);
  if (draftMatch) {
    const [, id, action] = draftMatch;
    const draft = workspace.drafts.find((item) => String(item.id) === id);
    if (!draft) throw new Error('Draft not found.');
    if (method === 'PUT' && !action) {
      Object.assign(draft, payload);
      return response(draft);
    }
    if (method === 'POST' && action === 'approve') {
      draft.status = 'approved';
      return response(draft);
    }
    if (method === 'POST' && action === 'send') {
      return response({ sent: false, dry_run: true, message: 'Email sending is not connected yet. This preview did not send anything.' });
    }
  }

  throw new Error(`Unsupported preview action: ${method} ${normalizedPath}`);
}

const api = {
  get: (path) => request('GET', path),
  post: (path, payload = {}) => request('POST', path, payload),
  put: (path, payload = {}) => request('PUT', path, payload),
  delete: (path) => request('DELETE', path),
};

export default api;
