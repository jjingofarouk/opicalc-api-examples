"""Server-side API adapter for the synthetic Streamlit demonstration."""
from opicalc import OpiCalc


def check_pair(drug_one: str, drug_two: str):
    return OpiCalc().interactions.check(drug_one, drug_two)
