import test from 'node:test';
import assert from 'node:assert/strict';
import { medicationNames, lookupInteractions } from '../fhir-medication-reference/index.mjs';

const codes = new Map([['urn:example|A', 'aspirin'], ['urn:example|W', 'warfarin']]);
const entry = code => ({ resource: { resourceType: 'MedicationRequest',
  subject: { reference: 'Patient/private-id' }, note: [{ text: 'private note' }],
  medicationCodeableConcept: { coding: [{ system: 'urn:example', code }] } } });
const bundle = { resourceType: 'Bundle', entry: [entry('A'), entry('W'), entry('A'), entry('unknown')] };

test('maps approved codes only and reports omissions', () => {
  assert.deepEqual(medicationNames(bundle, codes), { drugs: ['aspirin', 'warfarin'], unmapped: 1 });
  assert.throws(() => medicationNames({}, codes));
});

test('sends only mapped names and retains limitations', async () => {
  const result = await lookupInteractions(bundle, codes, 'test-key', async (url, options) => {
    assert.equal(url, 'https://www.opicalc.com/api/v1/drugs/interactions/batch');
    assert.deepEqual(JSON.parse(options.body), { drugs: ['aspirin', 'warfarin'] });
    assert.doesNotMatch(options.body, /private/);
    return new Response(JSON.stringify({ data: [] }));
  });
  assert.equal(result.unmapped, 1);
  assert.match(result.limitation, /do not establish safety/);
});

test('does not call the API with an incomplete mapping', async () => {
  await assert.rejects(lookupInteractions(bundle, new Map(), 'test-key', () => { throw Error('unexpected call'); }), /At least two/);
});
