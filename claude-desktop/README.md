# OpiCalc for Claude Desktop

This MCP Bundle connects Claude Desktop to the OpiCalc API using your own API key. The key is collected as a sensitive extension setting and sent to OpiCalc for API requests.

Install the `.mcpb` file in Claude Desktop under Settings → Desktop app → Extensions → Advanced settings → Install Extension. Create a key at https://www.opicalc.com/developers and enter it when prompted.

Use synthetic, non-identifying inputs. Access depends on your API plan. A missing interaction record does not establish safety. Independently review clinical outputs in context.

Build with `npx @anthropic-ai/mcpb pack .` from this directory. See https://www.opicalc.com/developers/data-handling for API data handling.
