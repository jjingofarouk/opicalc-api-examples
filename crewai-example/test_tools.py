import unittest
from unittest.mock import patch
from pydantic import ValidationError

import opicalc_crew_tools as tools


class CrewToolsTest(unittest.TestCase):
    def test_tool_types_and_schemas(self):
        instances = tools.get_tools()
        self.assertEqual(len(instances), 3)
        self.assertTrue(all(isinstance(tool, tools.BaseTool) for tool in instances))
        with self.assertRaises(ValidationError):
            tools.SearchInput(query="")

    @patch.object(tools, "search_drugs", return_value={"data": []})
    def test_search(self, search):
        self.assertEqual(tools.DrugReferenceTool().run(query="aspirin"), {"data": []})
        search.assert_called_once_with("aspirin")

    @patch.object(tools, "check_interaction", return_value={"has_interaction": False})
    def test_interaction(self, check):
        result = tools.InteractionReferenceTool().run(drug1="warfarin", drug2="aspirin")
        check.assert_called_once_with("warfarin", "aspirin")
        self.assertIn("does not establish safety", result["limitation"])

    @patch.object(tools, "search_guidelines", return_value={"data": []})
    def test_guidelines(self, search):
        self.assertEqual(tools.GuidelineReferenceTool().run(query="hypertension"), {"data": []})
        search.assert_called_once_with("hypertension")


if __name__ == "__main__":
    unittest.main()
