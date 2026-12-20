# OpiCalc API examples

Runnable examples for integrating structured clinical drug data, interaction lookup, guidelines, calculators, laboratory methods and quantitative imaging calculations into developer tools.

## Get started

1. Create a key in the [OpiCalc developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=api_examples&utm_content=readme#dashboard).
2. Use Node.js 18 or later. Set `OPICALC_API_KEY` in your local server environment.
3. Run any of the examples below. Each successful request uses your plan quota.

```bash
node agent/demo.mjs
node quantitative/index.mjs lab
node quantitative/index.mjs imaging
npm test
```

## Vercel AI SDK

[Server-side tool examples](vercel-ai-sdk/README.md) expose drug search, interaction lookup and guideline search to AI SDK agents.

## Streamlit

[Run a synthetic medication interaction reference app](streamlit-demo/README.md) with server-side API access and offline UI tests.

## Agent frameworks

- [AutoGen, Agno and Strands tools](agent-framework-tools/README.md) provide server-side reference lookups.
- [Open WebUI tools](open-webui/README.md) provide a standalone workspace tool.
- [CrewAI tools](crewai-example/README.md) provide reference lookups for agents.
- [Mastra tools](mastra-tools/README.md) register drug, interaction and guideline lookups.
- [Flowise and Langflow MCP setup](flowise-langflow/README.md) connects the published MCP package.

## Haystack

[Haystack tool example](haystack-example/README.md) registers read-only OpiCalc reference tools.

## Bruno

[<img src="https://fetch.usebruno.com/button.svg" alt="Fetch in Bruno" width="128" height="32">](https://fetch.usebruno.com?url=https://github.com/jjingofarouk/opicalc-api-examples.git)

Select the `bruno` collection after fetching the repository.

[Open the Bruno collection](bruno/README.md) for Git-friendly API requests and a secret-key environment.

## Redocly

[Render the public OpenAPI reference with Redocly CLI](redocly/README.md).

## Apache Airflow

[OpiCalc Airflow provider](airflow-provider/README.md) supplies health and drug-search operators for Airflow 3.

## Make

[Make HTTP scenario blueprint](make/README.md) for a health check and drug-name search. The blueprint is structurally checked and still needs an import test in Make.

## Postman

Import [collection.json](postman/collection.json) and [environment.json](postman/environment.json) into Postman. Select the sandbox environment and set its private `apiKey` value. Start with Health check and Search drug names. Some endpoints require an eligible paid plan and can return HTTP 402.

## Examples

- **Agent tools** – [Function definitions and server-side dispatcher](agent/clinical-agent-tools.mjs) for drug search, reference retrieval and interaction lookup. The demo runs a search without calling a model. Connect the definitions to a compatible function-calling client and return results under the original tool-call ID.
- **Laboratory** – [Deming method comparison](quantitative/index.mjs) using synthetic paired measurements.
- **Imaging** – Ellipsoid volume from supplied dimensions in the same script. It does not interpret images.
- **Postman** – Requests for calculators, drug references, interactions, guidelines and account usage.

- **FHIR medication mapping** – [Synthetic MedicationRequest example](fhir-medication-reference/README.md) that sends only explicitly mapped drug names to the interaction endpoint.

## VS Code extension

The [OpiCalc API Tools extension](vscode/README.md) adds command-palette searches for drug references, calculators, guidelines and drug interactions. It stores the API key in VS Code Secret Storage. Marketplace publication requires an OpiCalc publisher account.

Build a local VSIX from the extension directory with `npx @vscode/vsce package --no-dependencies`. Install it with `code --install-extension <file>.vsix`.

## .NET SDK

The [.NET SDK](dotnet-sdk/README.md) targets .NET Standard 2.1 and provides HTTP clients for the clinical API.

## Go SDK

The [Go SDK](go-sdk/README.md) provides standard-library clients for drug references, interaction lookup, supported calculations and guidelines.

## Automation connectors

- [Zapier integration source](zapier/README.md) provides drug reference search and interaction lookup. Public approval is pending.
- [Power Platform connector definition](power-platform/README.md) can be imported as a custom connector. Microsoft certification is pending.
- [Deno SDK source](jsr-sdk/README.md) is prepared for JSR publication.

## Integration references

- [API documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=api_examples&utm_content=docs)
- [Laboratory workflows](https://www.opicalc.com/developers/use-cases/laboratory-method-validation?utm_source=github&utm_medium=developer_referral&utm_campaign=api_examples&utm_content=lab)
- [Quantitative imaging](https://www.opicalc.com/developers/use-cases/quantitative-imaging?utm_source=github&utm_medium=developer_referral&utm_campaign=api_examples&utm_content=imaging)
- [API data handling](https://www.opicalc.com/developers/data-handling)

Keep keys on the server and out of source control. Use synthetic inputs when testing and avoid patient identifiers. Review the documentation, access terms and clinical limitations before integrating. A missing interaction match does not establish safety. The examples require appropriate independent clinical and privacy review for clinical use.

The example code is MIT licensed. API access and data are subject to the OpiCalc service terms.

## Swift package

See [Swift client setup](SWIFT-SDK.md) for the Swift Package Manager dependency and examples.

## Dify plugin

The [OpiCalc Dify tool plugin](dify/opicalc/README.md) provides drug reference search and interaction lookup. Its source and local tests are in [dify](dify). Marketplace publication requires Dify runtime verification and review.

## Ruby SDK

The [Ruby SDK](ruby-sdk/README.md) provides server-side drug reference, interaction, calculation and guideline requests. Build the gem locally or use the GitHub release asset.

## Browser workspace

The [Node.js playground](playground/README.md) can be imported into a private CodeSandbox or StackBlitz workspace. It runs fixed synthetic examples with the API key held server-side. [Open in StackBlitz](https://stackblitz.com/github/jjingofarouk/opicalc-api-examples/tree/main/playground) or [CodeSandbox](https://codesandbox.io/p/devbox/github/jjingofarouk/opicalc-api-examples/tree/main/playground).

## DSPy and Gradio

- [DSPy tools](dspy-example/README.md) register read-only reference functions for an agent.
- [Gradio demo](gradio-demo/README.md) runs a local drug reference search interface.

## Orchestration

[Dagster and Prefect examples](orchestration-example/README.md) wrap a reference lookup in a job and flow.

## Node-RED

[Importable Node-RED flow](node-red-flow/README.md) runs a synthetic reference search with server-side credentials.

## n8n workflow

[Importable n8n workflow](n8n-workflow/README.md) uses an HTTP Header Auth credential.

## WordPress

- [OpiCalc Drug Reference plugin](wordpress-plugin/opicalc-reference/readme.txt) provides a site-authored drug lookup shortcode.

## PowerShell

- [OpiCalcClinical module](powershell/README.md) provides drug, interaction, guideline and calculation commands.

## LangChain and LlamaIndex

[Server-side tools](langchain-llamaindex/README.md) expose OpiCalc reference and calculator operations through both frameworks. Mocked framework tests are included.
