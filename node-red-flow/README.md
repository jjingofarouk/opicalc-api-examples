# OpiCalc reference lookup in Node-RED

Import `flow.json` into Node-RED. Set `OPICALC_API_KEY` in the Node-RED server environment, restart the runtime and deploy the flow. Click **Run example** to search for a synthetic drug name. The debug sidebar shows the response.

The flow keeps the key in the server environment and removes request metadata before sending the response to the debug node. Do not enter patient identifiers or publish keys in exported flows. Endpoint access depends on your plan.

The local smoke test runs Node-RED against a mock HTTP service.

```bash
npm install
npm test
```

[Developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=node_red_flow#dashboard)
