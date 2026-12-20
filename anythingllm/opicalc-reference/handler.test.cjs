const test = require('node:test');
const assert = require('node:assert/strict');
const { runtime } = require('./handler.js');
test('search uses fixed origin and configured key', async () => {
  const original = global.fetch;
  try {
    global.fetch = async (url, options) => {
      assert.equal(url.origin, 'https://www.opicalc.com');
      assert.equal(url.pathname, '/api/v1/drugs/search');
      assert.equal(url.searchParams.get('q'), 'amoxicillin');
      assert.equal(options.headers['X-API-Key'], 'test-key');
      assert.equal(options.redirect, 'error');
      return { ok: true, json: async () => ({ data: [] }) };
    };
    const result = await runtime.handler.call({ runtimeArgs: { OPICALC_API_KEY: 'test-key' } }, { resource: 'drugs', query: 'amoxicillin' });
    assert.deepEqual(JSON.parse(result), { resource: 'drugs', results: { data: [] } });
  } finally { global.fetch = original; }
});
test('rejects unknown resources and missing keys', async () => {
  assert.match(await runtime.handler.call({ runtimeArgs: {} }, {}), /configuration error/);
  assert.match(await runtime.handler.call({ runtimeArgs: { OPICALC_API_KEY: 'test' } }, { resource: 'https://example.com', query: 'x' }), /resource must/);
});
test('guidelines errors return without leaking credentials', async () => {
  const original = global.fetch;
  try {
    global.fetch = async url => {
      assert.equal(url.pathname, '/api/v1/guidelines');
      return { ok: false, status: 403 };
    };
    assert.match(await runtime.handler.call({ runtimeArgs: { OPICALC_API_KEY: 'test-key' } }, { resource: 'guidelines', query: 'hypertension' }), /HTTP 403/);
  } finally { global.fetch = original; }
});
