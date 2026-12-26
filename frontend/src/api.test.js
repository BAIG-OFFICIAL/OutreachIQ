import assert from 'node:assert/strict';
import test from 'node:test';
import api from './api.js';

function csvUpload(name, contents) {
  const form = new FormData();
  form.append('file', new File([contents], name, { type: 'text/csv' }));
  return api.post('/saas/leads/import', form);
}

test('local preview opens without credentials and validates CSV imports', async () => {
  await api.post('/auth/login');
  try {
    await api.post('/saas/leads', { name: 'Existing contact', email: 'existing@example.com' });
    await assert.rejects(
      api.post('/saas/leads', { name: 'Duplicate contact', email: 'EXISTING@example.com' }),
      /already exists/,
    );

    const result = await csvUpload(
      'leads.csv',
      'Name,Email,Company\nExisting contact,EXISTING@example.com,Example Co\n"New, Contact",new@example.com,New Co\nDuplicate,new@example.com,Another Co',
    );
    assert.match(result.data.message, /Imported 1 lead from CSV\. Skipped 2 duplicate leads by email\./);

    const leads = await api.get('/saas/leads');
    assert.equal(leads.data.length, 2);
    assert.equal(leads.data[0].name, 'New, Contact');

    await assert.rejects(
      csvUpload('invalid.csv', 'Name,Email\nInvalid contact,not-an-email'),
      /email address "not-an-email" is not valid/,
    );
    await assert.rejects(
      csvUpload('leads.txt', 'Name,Email\nValid contact,valid@example.com'),
      /Only CSV files are supported/,
    );
    await assert.rejects(
      csvUpload('malformed.csv', 'Name,Email\n"Unclosed contact,valid@example.com'),
      /unclosed quoted field/,
    );
    await assert.rejects(
      csvUpload('binary.csv', 'Name,Email\nBad\u0000contact,valid@example.com'),
      /not a valid text CSV/,
    );
    await assert.rejects(
      csvUpload('large.csv', new Uint8Array(5 * 1024 * 1024 + 1)),
      /5 MB or smaller/,
    );

    const afterInvalidImports = await api.get('/saas/leads');
    assert.equal(afterInvalidImports.data.length, 2);
  } finally {
    await api.post('/auth/logout');
  }
});
