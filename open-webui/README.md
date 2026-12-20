# OpiCalc tools for Open WebUI

The standalone Python tool searches drug references and clinical guidelines and looks up recorded drug interactions. It uses the OpiCalc hosted API and requires an API key with the relevant access.

1. In Open WebUI, open Workspace → Tools and create a tool.
2. Paste the contents of `opicalc_tools.py` and save.
3. Configure the API key in the tool's Valves settings. Restrict tool editing to trusted administrators and enable valve encryption where supported.
4. Enable the tool in a chat and try a synthetic query such as “Search OpiCalc for amoxicillin.”

Never put patient identifiers in tool queries. A missing interaction match does not establish safety. Clinical use requires appropriate review and privacy controls.

Run the local mocked tests with `python -m unittest test_tools.py` after installing `httpx` and `pydantic`. The tests do not require an API key.

[Developer docs](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=open_webui_tools) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Contact](mailto:hello@opicalc.com)
