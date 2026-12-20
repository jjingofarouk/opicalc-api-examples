const test = require('node:test');
const assert = require('node:assert/strict');
const { requestUrl, lookup } = require('./client.cjs');

test('builds fixed-host encoded reference URLs', () => {
  const url = new URL(requestUrl('drugs', ['amoxicillin']));
  assert.equal(url.origin, 'https://www.opicalc.com');
  assert.equal(url.pathname, '/api/v1/drugs/search');
  assert.equal(url.searchParams.get('q'), 'amoxicillin');
  assert.equal(new URL(requestUrl('interactions', ['warfarin', 'aspirin'])).searchParams.get('drug2'), 'aspirin');
});
test('rejects invalid input and missing keys', async () => {
  assert.throws(() => requestUrl('drugs', ['x']));
  assert.throws(() => requestUrl('other', ['x']));
  await assert.rejects(lookup('drugs', ['aspirin'], ''), /API key/);
});
test('authenticates without placing key in URL and reports errors', async () => {
  const result = await lookup('calculators', ['egfr'], 'secret', async (url, options) => {
    assert.ok(!url.includes('secret'));
    assert.equal(options.headers.Authorization, 'Bearer secret');
    assert.equal(options.redirect, 'error');
    return { ok: true, json: async () => ({ data: [] }) };
  });
  assert.deepEqual(result, { data: [] });
  await assert.rejects(lookup('guidelines', ['hypertension'], 'secret', async () => ({
    ok: false, status: 402, json: async () => ({ error: { message: 'Plan required' } }),
  })), /HTTP 402: Plan required/);
});
