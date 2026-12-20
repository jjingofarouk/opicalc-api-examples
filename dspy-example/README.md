# OpiCalc tools for DSPy

Register drug reference search, interaction lookup and guideline search as DSPy tools. No language model is called by the schema check.

```bash
python -m pip install -r requirements.txt
python tools.py
python -m unittest test_tools.py
```

Set `OPICALC_API_KEY` in the server environment to invoke the tools. Pass `make_tools()` to `dspy.ReAct` with your own signature and configured model. Guideline access depends on your plan. Use synthetic inputs for evaluation, keep keys server-side and avoid patient identifiers. A missing interaction match does not establish safety.

[Developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=dspy_example#dashboard)
