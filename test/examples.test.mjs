import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runExample } from '../quantitative/index.mjs';
import { clinicalReferenceTools, executeClinicalReferenceTool } from '../agent/clinical-agent-tools.mjs';

test('quantitative examples send the expected synthetic requests', async () => {
  for (const [kind, path] of [['lab', '/lab/method-comparison-deming'], ['imaging', '/imaging/ellipsoid-volume']]) {
    const result = await runExample(kind, 'test-key', async (url, options) => {
      assert.equal(url, 'https://www.opicalc.com/api/v1' + path);
      assert.equal(options.method, 'POST');
      assert.equal(options.headers.Authorization, 'Bearer test-key');
      assert.ok(JSON.parse(options.body));
      return new Response(JSON.stringify({ result: { value: 1 } }), { headers: { 'X-Request-Id': 'test' } });
    });
    assert.equal(result.requestId, 'test');
  }
  await assert.rejects(runExample('unknown', 'test-key'));
  await assert.rejects(runExample('lab', ''));
});

test('agent tools constrain arguments and preserve interaction limitations', async () => {
  assert.equal(clinicalReferenceTools.length, 3);
  const result = await executeClinicalReferenceTool('lookup_medication_interaction', { drug1: 'aspirin', drug2: 'warfarin' }, {
    apiKey: 'test-key',
    fetchImpl: async (url) => {
      assert.equal(url.pathname, '/api/v1/drugs/interactions');
      assert.equal(url.searchParams.get('drug1'), 'aspirin');
      return new Response('{}');
    },
  });
  assert.match(result.limitation, /does not establish/);
  await assert.rejects(executeClinicalReferenceTool('unknown', {}, { apiKey: 'test-key' }));
});

test('Postman environment has no key and collection is valid JSON', async () => {
  const environment = JSON.parse(await readFile(new URL('../postman/environment.json', import.meta.url)));
  assert.equal(environment.values.find(v => v.key === 'apiKey').value, '');
  const collection = JSON.parse(await readFile(new URL('../postman/collection.json', import.meta.url)));
  assert.ok(collection.item.length >= 4);
});
