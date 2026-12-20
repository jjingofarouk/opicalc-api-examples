import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { OpiCalc } from '@opicalc/opicalc';

const page = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>OpiCalc API playground</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f6f3;color:#18372f;font:16px/1.5 system-ui,sans-serif}
main{max-width:780px;margin:5vh auto;padding:24px}h1{font-size:clamp(32px,6vw,54px);line-height:1.05;margin:10px 0}
small{letter-spacing:.12em;text-transform:uppercase;color:#427660}p{max-width:65ch}
section{background:white;border:1px solid #d3dfd6;border-radius:16px;padding:20px;margin:18px 0}
button{background:#164c39;color:white;border:0;border-radius:8px;padding:10px 14px;margin:4px;cursor:pointer;font:inherit}
button:disabled{opacity:.5;cursor:wait}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#102b23;color:#e3f4e6;padding:16px;border-radius:10px;min-height:85px}
a{color:#176044}footer{font-size:14px}
</style>
<main><small>OpiCalc developer workspace</small><h1>Clinical API playground</h1>
<p>Run fixed synthetic examples through the server-side JavaScript SDK. Keep your API key in the workspace environment.</p>
<section><h2>Try an example</h2><button data-action="search">Search drug data</button>
<button data-action="interaction">Look up an interaction</button><button data-action="calculate">Compute eGFR</button>
<pre id="result" aria-live="polite">Choose an example to see its response.</pre></section>
<footer>Use a private workspace. Full drug records and other features may require an eligible plan. Results require independent review before clinical use.
<a href="https://www.opicalc.com/developers/docs?utm_source=playground&utm_medium=example&utm_campaign=api_starter">API documentation</a></footer>
</main><script>
const result=document.getElementById('result');
document.querySelectorAll('button[data-action]').forEach(button=>button.addEventListener('click',async()=>{
  button.disabled=true;result.textContent='Loading…';
  try{const response=await fetch('/example/'+button.dataset.action,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
    result.textContent=JSON.stringify(await response.json(),null,2);
  }catch(error){result.textContent=error.message}finally{button.disabled=false}
}));
</script></html>`;

export function createPlayground({ client, enabled = false } = {}) {
  let calls = 0;
  let windowStart = Date.now();
  return http.createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const json = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    };
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(page);
    }
    if (req.method !== 'POST' || !/^\/example\/(search|interaction|calculate)$/.test(req.url || '')) {
      return json(404, { error: 'Not found' });
    }
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return json(415, { error: 'JSON required' });
    }
    if (!enabled || !client) {
      return json(503, { error: 'Set OPICALC_API_KEY and OPICALC_PLAYGROUND_ENABLED=1 in a private workspace, then restart.' });
    }
    if (Date.now() - windowStart >= 60000) { calls = 0; windowStart = Date.now(); }
    if (++calls > 20) return json(429, { error: 'Example rate limit reached. Try again in a minute.' });
    try {
      let result;
      if (req.url === '/example/search') result = await client.drugs.search('amoxicillin');
      if (req.url === '/example/interaction') result = await client.interactions.check('warfarin', 'aspirin');
      if (req.url === '/example/calculate') result = await client.calculators.compute('egfr-ckd-epi-2021', {
        creatinine_mg_dl: 1.2, age_years: 58, sex: 'female',
      });
      return json(200, result);
    } catch (error) {
      return json(Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 502,
        { error: 'API request failed', code: error.code || undefined, request_id: error.requestId || undefined });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const key = process.env.OPICALC_API_KEY;
  const client = key ? new OpiCalc({ apiKey: key }) : null;
  const server = createPlayground({ client, enabled: process.env.OPICALC_PLAYGROUND_ENABLED === '1' });
  server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('OpiCalc playground listening on port ' + server.address().port));
}
