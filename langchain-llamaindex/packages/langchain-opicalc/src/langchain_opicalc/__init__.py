from .client import search_drugs, check_interaction, search_guidelines, compute_score

def get_tools():
    from langchain_core.tools import StructuredTool
    return [StructuredTool.from_function(fn) for fn in
            (search_drugs, check_interaction, search_guidelines, compute_score)]
