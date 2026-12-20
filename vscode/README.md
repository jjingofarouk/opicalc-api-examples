# OpiCalc API Tools

Explore structured drug references, interaction lookups, calculator catalogs and clinical guidelines from the VS Code command palette.

## Installation

Download the [VSIX release](https://github.com/jjingofarouk/opicalc-api-examples/releases/tag/vscode-v0.1.0), then use **Extensions → Install from VSIX** in VS Code. Marketplace publication is pending.

## Getting started

1. Create an API key at [OpiCalc Developers](https://www.opicalc.com/developers?utm_source=vscode&utm_medium=extension&utm_campaign=api_tools).
2. Run **OpiCalc: Set API Key** from the command palette.
3. Choose an OpiCalc search or lookup command. Results open as a JSON document.

Keys are stored in VS Code Secret Storage. Requests go to the OpiCalc API and count against your plan. Guidelines require an eligible plan. Avoid patient identifiers and clinical records in search terms. Results are reference information and require appropriate review before clinical use. An absent interaction match does not establish safety.

[API documentation](https://www.opicalc.com/developers/docs?utm_source=vscode&utm_medium=extension&utm_campaign=api_tools) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Support](mailto:hello@opicalc.com)

The extension code is MIT licensed. API access and data are subject to OpiCalc service terms.
