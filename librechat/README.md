# OpiCalc in LibreChat

Use the OpiCalc MCP server with LibreChat's local stdio transport. Merge the
provided `mcpServers` entry into your existing `librechat.yaml`. Set
`OPICALC_API_KEY` in the LibreChat server environment, then restart LibreChat.
The server needs Node.js 18 or newer and access to GitHub and npm. Do not commit
your key. Check the pinned release and its checksums before installation.

For a hosted connection, LibreChat also supports a remote Streamable HTTPS
server. Add `https://mcp.opicalc.com/mcp` in MCP Settings and follow the OpiCalc
OAuth consent flow. Workspace permissions may require an administrator.

Use non-identifying reference questions. Available tools and API access depend
on your plan. Verify clinical information against appropriate current sources.

The release artifact passed a local MCP initialization and tools-list check.
A running LibreChat deployment and an authenticated OpiCalc request still need
verification. See [LibreChat MCP configuration](https://www.librechat.ai/docs/configuration/librechat_yaml/object_structure/mcp_servers)
and [OpiCalc developer documentation](https://www.opicalc.com/developers/docs).
