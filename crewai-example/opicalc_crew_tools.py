"""Read-only OpiCalc reference tools for CrewAI agents."""
from pathlib import Path
import sys

from crewai.tools import BaseTool
from pydantic import BaseModel, Field

# Reuse the standard-library HTTP client from the adjacent example.
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "agent-framework-tools"))
from opicalc_reference import search_drugs, check_interaction, search_guidelines


class SearchInput(BaseModel):
    query: str = Field(min_length=2, max_length=100, description="Drug or guideline topic")


class InteractionInput(BaseModel):
    drug1: str = Field(min_length=2, max_length=100)
    drug2: str = Field(min_length=2, max_length=100)


class DrugReferenceTool(BaseTool):
    name: str = "OpiCalc drug reference search"
    description: str = "Search structured clinical drug references by name."
    args_schema: type[BaseModel] = SearchInput

    def _run(self, query: str) -> dict:
        return search_drugs(query.strip())


class InteractionReferenceTool(BaseTool):
    name: str = "OpiCalc interaction reference"
    description: str = "Look up a recorded drug interaction. A missing match does not establish safety."
    args_schema: type[BaseModel] = InteractionInput

    def _run(self, drug1: str, drug2: str) -> dict:
        return {
            "reference": check_interaction(drug1.strip(), drug2.strip()),
            "limitation": "A missing match does not establish safety.",
        }


class GuidelineReferenceTool(BaseTool):
    name: str = "OpiCalc guideline search"
    description: str = "Search clinical guideline references by topic. Requires eligible API access."
    args_schema: type[BaseModel] = SearchInput

    def _run(self, query: str) -> dict:
        return search_guidelines(query.strip())


def get_tools():
    return [DrugReferenceTool(), InteractionReferenceTool(), GuidelineReferenceTool()]
