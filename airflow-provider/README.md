# OpiCalc Airflow provider

A third-party Apache Airflow 3 provider for public API health and authenticated
drug search. It also exposes an unmetered usage method through the hook.

Install the provider wheel in the same environment as Airflow. Set up an
Airflow connection named `opicalc_default`, with the OpiCalc API key in its
password field. Use your configured secrets backend where possible.

```python
from datetime import datetime, timezone
from airflow.sdk import dag
from opicalc_airflow.operators import OpiCalcDrugSearchOperator, OpiCalcHealthOperator

@dag(schedule=None, start_date=datetime(2026, 1, 1, tzinfo=timezone.utc), catchup=False)
def opicalc_reference_example():
    health = OpiCalcHealthOperator(task_id="health")
    search = OpiCalcDrugSearchOperator(task_id="search", query="amoxicillin", limit=5)
    health >> search

opicalc_reference_example()
```

Search uses your API plan quota. Use synthetic reference queries and avoid
patient identifiers. The health operator needs no credentials. Review API
responses and source context before clinical use.

Documentation and API keys are available at https://www.opicalc.com/developers.
Contact hello@opicalc.com for support.

[OpiCalc setup guide](https://www.opicalc.com/developers/integrations/python/airflow?utm_source=github&utm_medium=repository&utm_campaign=python_integrations&utm_content=airflow) · [Integration support](mailto:hello@opicalc.com)
