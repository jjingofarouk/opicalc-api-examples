"""Airflow operators for OpiCalc API requests."""
from airflow.sdk import BaseOperator
from opicalc_airflow.hooks import OpiCalcHook


class OpiCalcHealthOperator(BaseOperator):
    def execute(self, context):
        result = OpiCalcHook().health()
        if result.get("status") != "ok":
            raise ValueError("Unexpected OpiCalc health response.")
        return {"status": result["status"], "version": result.get("version")}


class OpiCalcDrugSearchOperator(BaseOperator):
    template_fields = ("query", "opicalc_conn_id")

    def __init__(self, *, query, limit=10, opicalc_conn_id="opicalc_default", **kwargs):
        super().__init__(**kwargs)
        self.query = query
        self.limit = limit
        self.opicalc_conn_id = opicalc_conn_id

    def execute(self, context):
        return OpiCalcHook(self.opicalc_conn_id).search_drugs(self.query, self.limit)
