# OpiCalc reference tools for CrewAI

These tools expose drug-reference search, recorded interaction lookup and guideline search to a CrewAI agent. They use the shared server-side HTTP client in `agent-framework-tools`. Keep both directories together.

Use Python 3.10–3.13 and install the dependency in a virtual environment.

```bash
python -m pip install -r requirements.txt
OTEL_SDK_DISABLED=true python -m unittest test_tools.py
```

The tests use mocked API responses and do not require a model or API key. For live calls, set `OPICALC_API_KEY` in the server environment. Access varies by plan.

```python
from opicalc_crew_tools import get_tools

tools = get_tools()
print(tools[0].run(query="amoxicillin"))
# Pass tools=tools when constructing your CrewAI Agent.
```

Keep API keys out of prompts and use synthetic, non-identifying search terms. A missing interaction match does not establish safety. Clinical use requires appropriate independent review and privacy controls.

[Developer documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=crewai_tools) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Contact](mailto:hello@opicalc.com)
