from .client import search_drugs, check_interaction, search_guidelines, compute_score

def get_tools():
    from llama_index.core.tools import FunctionTool
    return [FunctionTool.from_defaults(fn=fn) for fn in
            (search_drugs, check_interaction, search_guidelines, compute_score)]
