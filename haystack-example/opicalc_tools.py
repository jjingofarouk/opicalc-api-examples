"""Read-only OpiCalc reference tools for Haystack agents."""
from haystack.tools import create_tool_from_function
from opicalc import OpiCalc


def search_drug_reference(query: str) -> dict:
    """Search structured clinical drug references by name."""
    return OpiCalc().drugs.search(query, limit=5)


def lookup_drug_interaction(drug_one: str, drug_two: str) -> dict:
    """Look up a medication pair. A missing match does not establish safety."""
    return {
        "reference": OpiCalc().interactions.check(drug_one, drug_two),
        "limitation": "A missing match does not establish safety.",
    }


def search_clinical_guidelines(query: str) -> dict:
    """Search clinical guidelines by topic. Requires eligible API access."""
    return OpiCalc().guidelines.search(q=query, limit=5)


def make_tools():
    return [create_tool_from_function(fn) for fn in (
        search_drug_reference, lookup_drug_interaction, search_clinical_guidelines
    )]


if __name__ == "__main__":
    for tool in make_tools():
        print(tool.name, tool.parameters)
