// Regenerate the Bruno requests from the maintained Postman collection.
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const collection = JSON.parse(fs.readFileSync(new URL('postman/collection.json', root)));
const dir = new URL('bruno/requests/', root);
fs.mkdirSync(dir, { recursive: true });
const flatten = items => items.flatMap(item => item.item ? flatten(item.item) : [item]);
for (const [index, item] of flatten(collection.item).entries()) {
  const request = item.request;
  const method = request.method.toLowerCase();
  const url = typeof request.url === 'string' ? request.url : request.url.raw;
  if (!['get', 'post'].includes(method) || !url?.startsWith('{{baseUrl}}/')) throw Error('Unexpected request');
  const body = request.body?.mode === 'raw' ? JSON.parse(request.body.raw) : null;
  const auth = !url.endsWith('/health');
  const text = [
    'meta {', '  name: ' + item.name, '  type: http', '  seq: ' + (index + 1), '}', '',
    method + ' {', '  url: ' + url, '  body: ' + (body ? 'json' : 'none'), '  auth: none', '}', '',
    ...(auth ? ['headers {', '  X-API-Key: {{apiKey}}', '}', ''] : []),
    ...(body ? ['body:json {', ...JSON.stringify(body, null, 2).split('\n').map(line => '  ' + line), '}', ''] : []),
  ].join('\n');
  const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  fs.writeFileSync(new URL(String(index + 1).padStart(2, '0') + '-' + slug + '.bru', dir), text);
}
