# OpiCalc tools for LangChain and LlamaIndex

These server-side adapters expose drug-reference search, recorded interaction lookup, guideline search and supported calculator computation through each framework's tool interface.

Install `langchain-core` or `llama-index-core`, and set `OPICALC_API_KEY` in the server environment. Keep the key out of prompts and client-side code.

```python
from tools_opicalc import get_langchain_tools
tools = get_langchain_tools()
results = tools[0].invoke({"query": "amoxicillin"})
```

For LlamaIndex, use `get_llamaindex_tools()` and pass the returned tools to a compatible agent. Run the mocked tests with `python -m unittest test_tools.py` from this directory after installing both frameworks. No model provider is required for the tests.

Use synthetic, non-identifying inputs. Access depends on the OpiCalc plan. A missing interaction match does not establish safety. Verify clinical outputs in context.

[API documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=langchain_llamaindex)
