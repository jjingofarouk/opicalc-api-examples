// Requires the Bruno CLI on PATH, or BRU_BIN pointing to its executable.
import http from 'node:http';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const calls = [];
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    calls.push({ url: req.url, method: req.method, key: req.headers['x-api-key'], body });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end('{"ok":true}');
  });
});
server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const child = spawn(process.env.BRU_BIN || 'bru', [
    'run', 'requests', '-r', '--env', 'Sandbox',
    '--env-var', 'baseUrl=http://127.0.0.1:' + port, '--env-var', 'apiKey=test-only',
  ], { cwd: fileURLToPath(new URL('../bruno/', import.meta.url)), stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.on('data', chunk => { output += chunk; });
  child.stderr.on('data', chunk => { output += chunk; });
  child.on('error', error => { console.error(error.message); server.close(); process.exitCode = 1; });
  child.on('close', code => {
    server.close();
    try {
      assert.equal(code, 0, output.slice(-2000));
      assert.equal(calls.length, 9);
      assert.equal(calls[0].key, undefined);
      assert.ok(calls.slice(1).every(call => call.key === 'test-only'));
      const posts = calls.filter(call => call.method === 'POST');
      assert.equal(posts.length, 2);
      assert.ok(posts.every(call => typeof JSON.parse(call.body) === 'object'));
      console.log('Bruno local smoke test passed for ' + calls.length + ' requests.');
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  });
});
