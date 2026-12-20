"""Prefect flow for a synthetic drug reference lookup."""
from prefect import flow, task
from reference import search_reference


@task
def lookup_reference(query: str) -> dict:
    return search_reference(query)


@flow(name="opicalc-reference-search")
def reference_flow(query: str = "amoxicillin") -> dict:
    return lookup_reference(query)


if __name__ == "__main__":
    reference_flow()
