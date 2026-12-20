# OpiCalc reference search for n8n

Import `workflow.json` into n8n. Open **Search OpiCalc references** and create or select a Header Auth credential with the name `X-API-Key` and your OpiCalc API key as its value. Execute the workflow manually to search for a synthetic drug name.

The workflow contains no credentials. Keep your key in n8n's credential store, and avoid patient identifiers in queries. Endpoint access depends on your plan. This is an importable HTTP workflow, not an approved n8n community listing.

```bash
node --test test-workflow.cjs
```

The test checks the workflow structure and credential omission. It does not execute an n8n instance.

[Developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=n8n_workflow#dashboard)
