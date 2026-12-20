const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const listen = server => new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));
async function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'opicalc-nodered-'));
  let receive;
  const received = new Promise(resolve => { receive = resolve; });
  const mock = http.createServer((req, res) => {
    receive({ url: req.url, key: req.headers['x-api-key'] });
    res.writeHead(200, {'Content-Type':'application/json'}).end('{"data":[]}');
  });
  const mockPort = await listen(mock);
  const portProbe = http.createServer();
  const port = await listen(portProbe);
  await new Promise(resolve => portProbe.close(resolve));
  const settings = path.join(dir, 'settings.js');
  fs.writeFileSync(settings, 'module.exports=' + JSON.stringify({
    uiHost:'127.0.0.1', uiPort:port, disableEditor:true,
    logging:{console:{level:'error'}}, telemetry:{enabled:false}
  }));
  const child = spawn(process.execPath, [require.resolve('node-red/red.js'),
    '--userDir', dir, '--settings', settings], {
    env:{...process.env, OPICALC_API_KEY:'local-test-key'}, stdio:'ignore'
  });
  const base = 'http://127.0.0.1:' + port;
  try {
    let ready = false;
    for (let i=0; i<80; i++) {
      try { if ((await fetch(base+'/flows')).ok) { ready=true; break; } } catch {}
      await sleep(250);
    }
    assert(ready, 'Node-RED did not start');
    const flow = JSON.parse(fs.readFileSync(path.join(__dirname,'flow.json')));
    const prepare = flow.find(node => node.id === 'aabbccddeeff0003');
    prepare.func = prepare.func.replace('https://www.opicalc.com', 'http://127.0.0.1:'+mockPort);
    const deploy = await fetch(base+'/flows', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(flow)});
    assert(deploy.ok, 'Flow deployment failed: '+deploy.status);
    const trigger = await fetch(base+'/inject/aabbccddeeff0002', {method:'POST'});
    assert(trigger.ok, 'Inject failed: '+trigger.status);
    const request = await Promise.race([received, new Promise((_, reject) => { const timer = setTimeout(() => reject(Error('Mock request timed out')), 10000); timer.unref(); })]);
    assert.equal(request.url, '/api/v1/drugs/search?q=amoxicillin');
    assert.equal(request.key, 'local-test-key');
    console.log('Node-RED flow sent the expected synthetic request to the local mock.');
  } finally {
    child.kill();
    mock.close();
    await new Promise(resolve => child.once('exit', resolve));
    fs.rmSync(dir, {recursive:true, force:true});
  }
}
main().catch(error => { console.error(error); process.exitCode=1; });
