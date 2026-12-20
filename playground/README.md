# OpiCalc API playground

A small Node.js server for trying fixed synthetic SDK examples in a private development workspace. The browser never receives the API key.

## Run locally

From this directory run `npm ci`, set `OPICALC_API_KEY` to your sandbox key and `OPICALC_PLAYGROUND_ENABLED=1`, then run `npm start`. Open port 3000. A key is optional to view the page.

## Browser workspaces

[Open in StackBlitz](https://stackblitz.com/github/jjingofarouk/opicalc-api-examples/tree/main/playground) or [open in CodeSandbox](https://codesandbox.io/p/devbox/github/jjingofarouk/opicalc-api-examples/tree/main/playground). Run the commands from the `playground` directory if importing the full repository. Use the platform’s private environment-secret settings where supported. Some browser runtimes restrict outbound requests, so a local Node.js environment may be needed for live calls.

Never publish a preview with an API key enabled. Anyone with access to the preview could consume its quota. Keep the workspace private, use a sandbox key, and stop the server when finished. The example accepts only fixed inputs.

Run `npm test` for local tests without an API key. API access and data are subject to OpiCalc service terms. Review results independently before clinical use.

Create a sandbox key in the [developer portal](https://www.opicalc.com/developers?utm_source=playground&utm_medium=developer_referral&utm_campaign=api_starter#dashboard).
