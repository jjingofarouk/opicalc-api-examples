"""Strands tool wrappers for OpiCalc reference lookups."""
from strands import tool
import opicalc_reference as ref


@tool
def search_drugs(query: str) -> dict:
    """Search structured drug references by name using synthetic terms only."""
    return ref.search_drugs(query)


@tool
def check_interaction(drug1: str, drug2: str) -> dict:
    """Look up a recorded drug interaction. An absent match does not establish safety."""
    return ref.check_interaction(drug1, drug2)


@tool
def search_guidelines(query: str, country: str = "") -> dict:
    """Search clinical guideline references by topic and optional country."""
    return ref.search_guidelines(query, country)


def get_tools():
    return [search_drugs, check_interaction, search_guidelines]
