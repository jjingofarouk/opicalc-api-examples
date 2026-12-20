# OpiCalc reference search in Gradio

Run a local interface for structured drug name searches. The API key stays in the server environment.

```bash
python -m pip install -r requirements.txt
export OPICALC_API_KEY="your-key"
python app.py
python -m unittest test_app.py
```

The app binds to localhost and disables public sharing. Use synthetic queries and avoid patient identifiers. Review access terms and clinical limitations before deploying any public application.

[Developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=gradio_example#dashboard)
