import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const entry = fileURLToPath(new URL('./server/index.mjs', import.meta.url));
const messages = [
  { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1' } } },
  { jsonrpc: '2.0', method: 'notifications/initialized' },
  { jsonrpc: '2.0', id: 2, method: 'tools/list' },
  { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'search_drugs', arguments: { q: 'amoxicillin' } } },
];
const run = spawnSync(process.execPath, [entry], {
  input: messages.map(m => JSON.stringify(m)).join('\n') + '\n',
  encoding: 'utf8', env: { ...process.env, OPICALC_API_KEY: '' }, timeout: 10000,
});
assert.equal(run.status, 0);
const responses = run.stdout.trim().split('\n').map(JSON.parse);
assert.equal(responses.length, 3);
assert.equal(responses[0].result.serverInfo.name, 'opicalc-mcp');
assert.ok(responses[1].result.tools.some(tool => tool.name === 'search_drugs'));
assert.equal(responses[2].result.isError, true);
console.log('Claude Desktop protocol smoke test passed');
