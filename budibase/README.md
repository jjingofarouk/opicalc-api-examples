# OpiCalc for Budibase

A read-only datasource for self-hosted Budibase. Search drug references and guidelines, retrieve a drug record, look up a drug pair, or search the computable calculator catalog.

Download the `budibase-datasource-opicalc-1.0.0.tar.gz` asset from the [release](https://github.com/jjingofarouk/opicalc-api-examples/releases/tag/budibase-v1.0.0). In the self-hosted builder, import the asset through the plugin settings, then add an OpiCalc datasource and enter your API key. Select Read and set the operation to `search_drugs`, `get_drug`, `check_interaction`, `search_guidelines` or `list_calculators`. Supply the relevant query, slug or drug names.

Use synthetic reference inputs and keep patient identifiers out of queries. API access depends on your plan. A missing interaction match does not establish safety.

For a local build, run `npm ci`, `npx tsc --noEmit`, `npm run build` and `npm test` in this directory. The archive and plugin bundle are written to `dist/`. The graphical Budibase import requires a self-hosted installation.

[API reference](https://www.opicalc.com/developers/docs) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Support](mailto:hello@opicalc.com)
