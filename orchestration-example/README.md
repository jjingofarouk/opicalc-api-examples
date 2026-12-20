# OpiCalc reference lookups with Dagster and Prefect

These examples wrap a server-side drug reference search in a Dagster job and a Prefect task and flow.

```bash
python -m pip install -r requirements.txt
python -m unittest test_orchestration.py
export OPICALC_API_KEY="your-key"
python dagster_job.py
python prefect_flow.py
```

Run from this directory. Prefect may start a local orchestration server. The tests mock API calls and do not require a key. Use synthetic inputs for evaluation, keep credentials on the server and avoid patient identifiers.

[OpiCalc developer portal](https://www.opicalc.com/developers?utm_source=github&utm_medium=developer_referral&utm_campaign=orchestration_example#dashboard)
