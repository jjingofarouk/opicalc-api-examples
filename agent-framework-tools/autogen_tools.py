"""AutoGen FunctionTool instances for OpiCalc."""
from autogen_core.tools import FunctionTool
from opicalc_reference import search_drugs, check_interaction, search_guidelines


def get_tools():
    return [
        FunctionTool(search_drugs, description="Search structured drug references by name."),
        FunctionTool(check_interaction, description="Look up a recorded drug interaction. An absent match does not establish safety."),
        FunctionTool(search_guidelines, description="Search guideline references by topic and optional country."),
    ]
