import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayground } from './server.mjs';

async function withServer(options, run) {
  const server = createPlayground(options);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try { await run('http://127.0.0.1:' + server.address().port); }
  finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
}
const post = (base, path) => fetch(base + path, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
});

test('serves page and explains missing configuration', async () => {
  await withServer({}, async base => {
    assert.match(await (await fetch(base)).text(), /Clinical API playground/);
    assert.equal((await post(base, '/example/search')).status, 503);
    assert.equal((await post(base, '/example/arbitrary')).status, 404);
  });
});

test('runs only fixed examples through the server client', async () => {
  const client = {
    drugs: { search: async q => ({ q }) },
    interactions: { check: async (a, b) => ({ a, b }) },
    calculators: { compute: async (id, inputs) => ({ id, inputs }) }
  };
  await withServer({ client, enabled: true }, async base => {
    assert.deepEqual(await (await post(base, '/example/search')).json(), { q: 'amoxicillin' });
    assert.deepEqual(await (await post(base, '/example/interaction')).json(), { a: 'warfarin', b: 'aspirin' });
    assert.equal((await (await post(base, '/example/calculate')).json()).id, 'egfr-ckd-epi-2021');
    assert.equal((await fetch(base + '/example/search', { method: 'POST' })).status, 415);
  });
});
