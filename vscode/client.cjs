const BASE = 'https://www.opicalc.com/api/v1';

function requestUrl(kind, values) {
  const routes = {
    drugs: ['/drugs/search', { q: values[0], limit: '10' }],
    calculators: ['/calculators', { q: values[0], limit: '10' }],
    guidelines: ['/guidelines', { q: values[0], limit: '10' }],
    interactions: ['/drugs/interactions', { drug1: values[0], drug2: values[1] }],
  };
  if (!Object.hasOwn(routes, kind)) throw new Error('Unknown operation.');
  if (!Array.isArray(values) || values.some(v => typeof v !== 'string' || !v.trim() || v.length > 100)) {
    throw new Error('Enter a short reference term without patient information.');
  }
  if (kind === 'drugs' && values[0].trim().length < 2) throw new Error('Enter at least two characters.');
  if (values.length !== (kind === 'interactions' ? 2 : 1)) throw new Error('Missing search terms.');
  const [path, params] = routes[kind];
  return BASE + path + '?' + new URLSearchParams(params).toString();
}

async function lookup(kind, values, key, fetchImpl = fetch) {
  if (!key) throw new Error('Set your OpiCalc API key first.');
  const url = requestUrl(kind, values);
  const response = await fetchImpl(url, {
    headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = body?.error?.message || 'Request failed';
    throw new Error('HTTP ' + response.status + ': ' + detail);
  }
  if (!body) throw new Error('The API did not return JSON.');
  return body;
}
module.exports = { requestUrl, lookup };
