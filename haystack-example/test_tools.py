import unittest
from unittest.mock import patch
from opicalc_tools import make_tools


class HaystackToolsTest(unittest.TestCase):
    def test_schema_and_delegation(self):
        tools = {tool.name: tool for tool in make_tools()}
        self.assertEqual(set(tools), {
            "search_drug_reference", "lookup_drug_interaction", "search_clinical_guidelines"
        })
        pair = tools["lookup_drug_interaction"]
        self.assertEqual(set(pair.parameters["properties"]), {"drug_one", "drug_two"})
        with patch("opicalc_tools.OpiCalc") as client:
            client.return_value.interactions.check.return_value = {"has_interaction": False}
            result = pair.invoke(drug_one="aspirin", drug_two="warfarin")
            client.return_value.interactions.check.assert_called_once_with("aspirin", "warfarin")
            self.assertIn("does not establish safety", result["limitation"])


if __name__ == "__main__":
    unittest.main()
