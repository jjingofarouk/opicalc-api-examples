"""Dagster job for a synthetic drug reference lookup."""
from dagster import job, op
from reference import search_reference


@op
def lookup_reference() -> dict:
    return search_reference("amoxicillin")


@job
def reference_job():
    lookup_reference()


if __name__ == "__main__":
    print(reference_job.execute_in_process().success)
