# OpiCalc tools for Vercel AI SDK

Server-side function tools for drug search, interaction reference lookup and guideline search. Uses the official OpiCalc JavaScript SDK.

## Run locally

Use Node.js 22 or later.

```bash
npm ci
npm test
```

The tests use an injected mock client and require no credentials. For the live model demo, set `OPICALC_API_KEY`, `AI_GATEWAY_API_KEY` and `OPICALC_MODEL` to a tool-capable AI Gateway model identifier, then run `npm run demo`. Model and API usage may incur charges.

Import `createOpiCalcTools` from `./tools.mjs` and pass its result to the `tools` option of `generateText` or `streamText`. Keep keys on the server. Guideline access depends on your plan.

Use synthetic inputs for evaluation and avoid patient identifiers. An absent interaction match does not establish safety. Review clinical, privacy and licensing requirements before deployment.

[OpiCalc API documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=vercel_ai_sdk) · [Get a key](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=vercel_ai_sdk#dashboard) · [AI SDK tool documentation](https://ai-sdk.dev/docs/foundations/tools)
