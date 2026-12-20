"""Agno accepts typed Python functions as tools."""
from opicalc_reference import search_drugs, check_interaction, search_guidelines


def get_tools():
    return [search_drugs, check_interaction, search_guidelines]
