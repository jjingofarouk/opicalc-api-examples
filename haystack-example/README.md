# OpiCalc tools for Haystack

Expose drug search, medication interaction references and guideline search as Haystack tools. The example registers tools without calling a model.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python opicalc_tools.py
python -m unittest test_tools.py
```

Set `OPICALC_API_KEY` in the server environment before invoking a tool. Pass `make_tools()` to a compatible Haystack agent or chat generator. Guideline access depends on your plan. Use synthetic inputs for evaluation and avoid patient identifiers. A missing interaction match does not establish safety. Review clinical and privacy requirements before production use.

[OpiCalc developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=haystack_example#dashboard) · [API documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=haystack_example)
