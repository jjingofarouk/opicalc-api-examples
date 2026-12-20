# OpiCalc SDK for JSR

This package includes the runtime and declarations from the official [OpiCalc npm SDK](https://www.npmjs.com/package/@opicalc/opicalc) version 1.0.3 so Deno and JSR users can import the same client.

```ts
import { OpiCalc } from "jsr:@opicalc/opicalc";
const client = new OpiCalc({ apiKey: Deno.env.get("OPICALC_API_KEY") });
const result = await client.drugs.search("amoxicillin");
console.log(result);
```

Create a key in the [developer portal](https://www.opicalc.com/developers?utm_source=jsr&utm_medium=package&utm_campaign=opicalc_sdk). Keep it out of source control. Requests count against your plan. Some endpoints require an eligible plan.

[Documentation](https://www.opicalc.com/developers/docs) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Support](mailto:hello@opicalc.com)

Code is MIT licensed. API access and data are subject to OpiCalc service terms.
