import { createInterface } from 'node:readline';
import { createMcpServer } from './server.mjs';

const server = createMcpServer({ apiKey: process.env.OPICALC_API_KEY || '' });
const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
input.on('line', async line => {
  if (!line.trim()) return;
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n');
    return;
  }
  const response = await server.handleMessage(message);
  if (response !== null) process.stdout.write(JSON.stringify(response) + '\n');
});
