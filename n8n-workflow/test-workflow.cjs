const test = require('node:test');
const assert = require('node:assert/strict');
const workflow = require('./workflow.json');
test('workflow connects a manual trigger to an authenticated OpiCalc request', () => {
  const [trigger, request] = workflow.nodes;
  assert.equal(trigger.type, 'n8n-nodes-base.manualTrigger');
  assert.equal(request.type, 'n8n-nodes-base.httpRequest');
  assert.equal(request.parameters.genericAuthType, 'httpHeaderAuth');
  assert.equal(new URL(request.parameters.url).hostname, 'www.opicalc.com');
  assert.equal(workflow.connections[trigger.name].main[0][0].node, request.name);
  assert.equal(workflow.active, false);
  assert.ok(!request.credentials);
  assert.doesNotMatch(JSON.stringify(workflow), /opc_(live|test)_/);
});
