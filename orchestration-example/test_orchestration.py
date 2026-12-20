import unittest
from unittest.mock import patch
from dagster_job import reference_job
from prefect_flow import lookup_reference, reference_flow
from reference import search_reference


class OrchestrationTest(unittest.TestCase):
    @patch("reference.OpiCalc")
    def test_dagster_execution(self, client):
        client.return_value.drugs.search.return_value = {"data": []}
        result = reference_job.execute_in_process()
        self.assertTrue(result.success)
        self.assertEqual(result.output_for_node("lookup_reference"), {"data": []})
        client.return_value.drugs.search.assert_called_once_with("amoxicillin", limit=5)

    @patch("reference.OpiCalc")
    def test_prefect_task(self, client):
        client.return_value.drugs.search.return_value = {"data": []}
        self.assertEqual(lookup_reference.fn(" amoxicillin "), {"data": []})
        self.assertEqual(reference_flow.name, "opicalc-reference-search")

    def test_reject_empty(self):
        with self.assertRaises(ValueError):
            search_reference(" ")


if __name__ == "__main__":
    unittest.main()
