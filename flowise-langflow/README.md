# OpiCalc MCP in Flowise and Langflow

Use the public OpiCalc MCP package with the local stdio transport. The example pins the published package version. This is a configuration for a user-managed MCP connection, not an official marketplace listing.

## Configure

Copy [mcp.example.json](mcp.example.json) into your private configuration and replace the placeholder with an OpiCalc API key. Do not commit the edited file. The host running the tool must have Node.js 18 or later and access to npm. In a managed deployment, use its secret manager or supported environment settings to supply the key.

### Flowise

In a local Flowise installation, add a Custom MCP tool to an agent and enter the OpiCalc server configuration using the Custom MCP configuration field. The command is `npx` with arguments `-y` and `@jjingofaroukk/opicalc-mcp@1.0.0`. Supply `OPICALC_API_KEY` in the server environment. Refresh the tool list and select the tools needed for the flow. The exact configuration field can vary by Flowise version.

[Flowise Tools and MCP documentation](https://docs.flowiseai.com/tutorials/tools-and-mcp)

### Langflow

Open Settings → MCP Servers, add a server using JSON or STDIO, and enter the configuration. Drag the MCP Tools component onto the canvas, enable Tool Mode, and connect its Toolset port to the Agent's Tools port. Select the specific tools needed and test with synthetic inputs.

[Langflow MCP client documentation](https://docs.langflow.org/mcp-client)

## Safety and access

Use a server-side key with the appropriate plan. Do not send patient identifiers or include secrets in model prompts. Tool availability and API access depend on the installed package and account. Review outputs against source evidence and local clinical guidance before clinical use. An absent interaction match does not establish safety.

[OpiCalc developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=flowise_langflow)
