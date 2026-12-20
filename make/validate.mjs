import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const b = JSON.parse(readFileSync(new URL('./opicalc-health-and-drug-search.blueprint.json', import.meta.url)));
assert.equal(b.flow.length, 2);
assert.equal(new Set(b.flow.map(m => m.id)).size, b.flow.length);
for (const m of b.flow) {
  assert.equal(m.module, 'http:ActionSendData');
  assert.equal(m.mapper.method, 'get');
  assert.equal(new URL(m.mapper.url).origin, 'https://www.opicalc.com');
  assert.deepEqual(m.mapper.headers, []);
  assert.equal(m.mapper.authPass, '');
}
assert.ok(b.flow[0].mapper.url.endsWith('/health'));
assert.ok(b.flow[1].mapper.url.endsWith('/drugs/search'));
assert.equal(b.flow[1].mapper.qs[0].name, 'q');
console.log('Blueprint structure and credential checks passed.');
