"""Read-only OpiCalc tools for DSPy agents."""
import json
from opicalc import OpiCalc


def search_drug_reference(query: str) -> str:
    """Search structured drug reference records by name."""
    return json.dumps(OpiCalc().drugs.search(query, limit=5))


def lookup_interaction(drug_one: str, drug_two: str) -> str:
    """Look up an interaction between two named medicines."""
    return json.dumps({
        "reference": OpiCalc().interactions.check(drug_one, drug_two),
        "limitation": "A missing match does not establish safety.",
    })


def search_guidelines(query: str) -> str:
    """Search clinical guidelines by topic. Access depends on the API plan."""
    return json.dumps(OpiCalc().guidelines.search(q=query, limit=5))


def make_tools():
    import dspy
    return [dspy.Tool(fn) for fn in (
        search_drug_reference, lookup_interaction, search_guidelines
    )]


if __name__ == "__main__":
    for tool in make_tools():
        print(tool.name, tool.args)
