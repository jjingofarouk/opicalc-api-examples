# OpiCalc Streamlit demonstration

A small server-side app for viewing an interaction reference for a synthetic medication pair. The key stays on the server.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
export OPICALC_API_KEY="your-sandbox-key"
streamlit run app.py
```

Get a key from the [OpiCalc developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=streamlit_demo#dashboard). Never commit keys or enter patient identifiers. Requests use your API quota. A missing match does not establish safety. Review privacy and clinical requirements before production use.

Run the offline UI tests with `python -m unittest test_app.py` from this directory. They mock API responses.

[API documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=streamlit_demo)
