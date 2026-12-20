"""Shared server-side OpiCalc reference lookup."""
from opicalc import OpiCalc


def search_reference(query: str) -> dict:
    query = query.strip()
    if not query or len(query) > 100:
        raise ValueError("Provide a drug name of up to 100 characters")
    return OpiCalc().drugs.search(query, limit=5)
