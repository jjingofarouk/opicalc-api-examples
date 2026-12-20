import json
import os
import unittest
from unittest.mock import MagicMock, patch
import opicalc_reference as ref


class ReferenceTests(unittest.TestCase):
    def test_requires_key(self):
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaisesRegex(RuntimeError, "OPICALC_API_KEY"):
                ref.search_drugs("amoxicillin")

    def test_requests_are_authenticated_and_scoped(self):
        response = MagicMock()
        response.__enter__.return_value = response
        response.read.return_value = b'{"data":[]}'
        with patch.dict(os.environ, {"OPICALC_API_KEY": "test-key"}), patch.object(ref, "urlopen", return_value=response) as fetch:
            self.assertEqual(ref.search_drugs("amoxicillin"), {"data": []})
            request = fetch.call_args.args[0]
            self.assertEqual(request.full_url, "https://www.opicalc.com/api/v1/drugs/search?q=amoxicillin")
            self.assertEqual(request.get_header("Authorization"), "Bearer test-key")
            ref.check_interaction("warfarin", "aspirin")
            self.assertIn("/drugs/interactions?", fetch.call_args.args[0].full_url)
            ref.search_guidelines("hypertension", "Uganda")
            self.assertIn("country=Uganda", fetch.call_args.args[0].full_url)
            ref.compute_score("egfr-ckd-epi-2021", {"age_years": 58})
            request = fetch.call_args.args[0]
            self.assertEqual(request.get_method(), "POST")
            self.assertEqual(json.loads(request.data)["calculator"], "egfr-ckd-epi-2021")

    def test_invalid_input_does_not_call_api(self):
        with patch.object(ref, "urlopen") as fetch:
            with self.assertRaises(ValueError):
                ref.search_drugs("a")
            with self.assertRaises(ValueError):
                ref.check_interaction("", "aspirin")
            fetch.assert_not_called()


if __name__ == "__main__":
    unittest.main()
