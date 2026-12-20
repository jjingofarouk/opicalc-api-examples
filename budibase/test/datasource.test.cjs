const test = require('node:test');
const assert = require('node:assert/strict');
const { integration: OpiCalc } = require('../dist/plugin.min.js');

test('read operations use a fixed API host and private key header', async () => {
  const original = global.fetch;
  const seen = [];
  global.fetch = async (url, options) => {
    seen.push([new URL(url), options]);
    return { ok: true, json: async () => ({ results: [] }) };
  };
  try {
    const ds = new OpiCalc({ apiKey: 'test-key' });
    for (const query of [
      { operation: 'search_drugs', query: 'amoxicillin' },
      { operation: 'get_drug', slug: 'amoxicillin' },
      { operation: 'check_interaction', drug1: 'aspirin', drug2: 'warfarin' },
      { operation: 'search_guidelines', query: 'hypertension' },
      { operation: 'list_calculators', query: 'egfr' },
    ]) await ds.read(query);
    assert.equal(seen.length, 5);
    for (const [url, options] of seen) {
      assert.equal(url.origin, 'https://www.opicalc.com');
      assert.equal(options.headers['X-API-Key'], 'test-key');
      assert.equal(options.redirect, 'error');
    }
    assert.equal(seen[2][0].searchParams.get('drug2'), 'warfarin');
  } finally { global.fetch = original; }
});

test('rejects invalid inputs and writes', async () => {
  const ds = new OpiCalc({ apiKey: 'test' });
  await assert.rejects(ds.read({ operation: 'get_drug', slug: '../usage' }));
  await assert.rejects(ds.read({ operation: 'unknown' }));
  await assert.rejects(ds.create());
  await assert.rejects(ds.update());
  await assert.rejects(ds.delete());
  await assert.rejects(new OpiCalc({ apiKey: '' }).read({ operation: 'search_drugs' }));
});
