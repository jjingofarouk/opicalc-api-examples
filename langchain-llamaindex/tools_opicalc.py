"""Server-side OpiCalc tools for LangChain and LlamaIndex."""
from client import search_drugs, check_interaction, search_guidelines, compute_score


def get_langchain_tools():
    from langchain_core.tools import StructuredTool
    return [
        StructuredTool.from_function(function)
        for function in (search_drugs, check_interaction, search_guidelines, compute_score)
    ]


def get_llamaindex_tools():
    from llama_index.core.tools import FunctionTool
    return [
        FunctionTool.from_defaults(fn=function)
        for function in (search_drugs, check_interaction, search_guidelines, compute_score)
    ]
