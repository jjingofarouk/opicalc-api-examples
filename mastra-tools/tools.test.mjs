import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpiCalcTools } from './tools.mjs';

test('requires a server-side key or injected client', () => {
  assert.throws(() => createOpiCalcTools(), /API_KEY/);
});

test('Mastra tools delegate reference lookups and preserve limitations', async () => {
  const calls = [];
  const tools = createOpiCalcTools({ client: {
    drugs: { search: async (...args) => { calls.push(args); return ['aspirin']; } },
    interactions: { check: async (...args) => { calls.push(args); return { has_interaction: false }; } },
    guidelines: { search: async (...args) => { calls.push(args); return []; } },
  } });
  assert.equal(tools.searchDrugReference.id, 'opicalc-search-drug-reference');
  assert.equal(tools.searchDrugReference.inputSchema.safeParse({ query: '' }).success, false);
  assert.deepEqual(await tools.searchDrugReference.execute({ query: 'aspirin' }), ['aspirin']);
  const result = await tools.lookupDrugInteraction.execute({ drug1: 'warfarin', drug2: 'aspirin' });
  assert.match(result.limitation, /does not establish safety/);
  await tools.searchClinicalGuidelines.execute({ query: 'hypertension' });
  assert.deepEqual(calls, [
    ['aspirin', { limit: 5 }], ['warfarin', 'aspirin'], [{ q: 'hypertension', limit: 5 }],
  ]);
});
