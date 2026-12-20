# OpiCalc tools for Mastra

These server-side Mastra tools search structured drug references, look up a recorded drug interaction and search clinical guidelines. They use the official OpiCalc JavaScript SDK. Access depends on your API plan.

Use Node.js 22.13 or newer.

```bash
npm ci
npm test
```

For a live lookup, set `OPICALC_API_KEY` in your server environment and run `npm run demo`. Get a key from the [developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=mastra_tools).

## Add to an agent

```js
import { Agent } from '@mastra/core/agent';
import { createOpiCalcTools } from './tools.mjs';

const agent = new Agent({
  id: 'clinical-reference',
  name: 'Clinical reference',
  instructions: 'Use the reference tools for lookup. Do not give individualized treatment advice.',
  model: process.env.OPICALC_MODEL,
  tools: createOpiCalcTools({ apiKey: process.env.OPICALC_API_KEY }),
});
```

Configure a model provider separately. Keep API keys on the server and out of prompts. Do not send patient identifiers. A missing interaction match does not establish safety. Clinical use requires appropriate independent review and privacy controls.

[API documentation](https://www.opicalc.com/developers/docs) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Contact](mailto:hello@opicalc.com)
