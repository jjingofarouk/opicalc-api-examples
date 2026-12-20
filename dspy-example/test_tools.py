import json
import unittest
from unittest.mock import patch
import tools


class ToolsTest(unittest.TestCase):
    def test_schema(self):
        registered = {tool.name: tool for tool in tools.make_tools()}
        self.assertEqual(set(registered), {
            "search_drug_reference", "lookup_interaction", "search_guidelines"
        })
        self.assertEqual(set(registered["lookup_interaction"].args), {"drug_one", "drug_two"})

    @patch("tools.OpiCalc")
    def test_lookup(self, client):
        client.return_value.interactions.check.return_value = {"has_interaction": False}
        result = json.loads(tools.lookup_interaction("aspirin", "warfarin"))
        client.return_value.interactions.check.assert_called_once_with("aspirin", "warfarin")
        self.assertIn("does not establish safety", result["limitation"])


if __name__ == "__main__":
    unittest.main()
