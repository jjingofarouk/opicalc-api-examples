const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index.js');
function mock(result) {
  return { request: async opts => {
    assert.equal(opts.headers.Authorization, 'Bearer test-key');
    assert.ok(opts.url.startsWith('https://www.opicalc.com/api/v1/'));
    assert.equal(opts.redirect, 'error');
    return { throwForStatus() {}, json: result };
  } };
}
test('auth checks the account usage endpoint', async () => {
  const result = await app.authentication.test(mock({ plan: 'sandbox' }), { authData: { apiKey: 'test-key' } });
  assert.equal(result.plan, 'sandbox');
});
test('search returns stable reference IDs', async () => {
  const result = await app.searches.drugReference.operation.perform(mock({ data: [{ slug: 'aspirin', name: 'Aspirin' }] }),
    { authData: { apiKey: 'test-key' }, inputData: { query: 'aspirin' } });
  assert.equal(result[0].id, 'aspirin');
});
test('interaction lookup preserves absence of a match', async () => {
  const result = await app.creates.interactionLookup.operation.perform(mock({ has_interaction: false }),
    { authData: { apiKey: 'test-key' }, inputData: { drug1: 'warfarin', drug2: 'aspirin' } });
  assert.equal(result.has_interaction, false);
});
