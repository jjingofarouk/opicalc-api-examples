import io
import json
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1] / "opicalc"
sys.path.insert(0, str(ROOT))
import api_client
from tools.drug_search import DrugSearchTool
from tools.interaction_lookup import InteractionLookupTool


class Tests(unittest.TestCase):
    def test_http_request(self):
        class Response(io.BytesIO):
            pass
        with patch.object(api_client, "build_opener") as opener:
            opener.return_value.open.return_value = Response(b'{"data":[]}')
            self.assertEqual(api_client.fetch("test-key", "/drugs/search", {"q": "amoxicillin"}), {"data": []})
            request = opener.return_value.open.call_args.args[0]
            self.assertEqual(request.get_header("Authorization"), "Bearer test-key")
            self.assertEqual(request.full_url, "https://www.opicalc.com/api/v1/drugs/search?q=amoxicillin")

    def test_reject_unsupported_path(self):
        with self.assertRaises(ValueError):
            api_client.fetch("test-key", "/arbitrary")

    def test_tool_inputs(self):
        fake = SimpleNamespace(runtime=SimpleNamespace(credentials={"api_key": "test-key"}),
                               create_json_message=lambda value: value)
        with patch("tools.drug_search.fetch", return_value={"count": 1}) as call:
            self.assertEqual(list(DrugSearchTool._invoke(fake, {"query": "aspirin"})), [{"count": 1}])
            call.assert_called_once_with("test-key", "/drugs/search", {"q": "aspirin", "limit": 10})
        with patch("tools.interaction_lookup.fetch", return_value={"has_interaction": False}) as call:
            list(InteractionLookupTool._invoke(fake, {"drug1": "aspirin", "drug2": "warfarin"}))
            call.assert_called_once_with("test-key", "/drugs/interactions", {"drug1": "aspirin", "drug2": "warfarin"})

    def test_invalid_inputs(self):
        with self.assertRaises(ValueError):
            list(DrugSearchTool._invoke(None, {"query": "a"}))
        with self.assertRaises(ValueError):
            list(InteractionLookupTool._invoke(None, {"drug1": "aspirin"}))


if __name__ == "__main__":
    unittest.main()
