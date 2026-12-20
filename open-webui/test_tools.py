import asyncio
import unittest
from unittest.mock import patch
import httpx

from opicalc_tools import Tools


class ToolTests(unittest.TestCase):
    def test_missing_key(self):
        result = asyncio.run(Tools().search_drug_reference("aspirin"))
        self.assertIn("error", result)

    def test_invalid_query(self):
        result = asyncio.run(Tools().search_drug_reference(" "))
        self.assertIn("error", result)

    def test_reference_request(self):
        tool = Tools()
        tool.valves.api_key = "test-key"
        def handler(request):
            self.assertEqual(request.url.path, "/api/v1/drugs/interactions")
            self.assertEqual(request.url.params["drug1"], "warfarin")
            self.assertEqual(request.headers["Authorization"], "Bearer test-key")
            return httpx.Response(200, json={"has_interaction": False})
        client = httpx.AsyncClient
        with patch("opicalc_tools.httpx.AsyncClient", side_effect=lambda **kw: client(transport=httpx.MockTransport(handler), **kw)):
            result = asyncio.run(tool.lookup_drug_interaction("warfarin", "aspirin"))
        self.assertFalse(result["reference"]["has_interaction"])
        self.assertIn("does not establish safety", result["limitation"])

    def test_http_error(self):
        tool = Tools()
        tool.valves.api_key = "test-key"
        client = httpx.AsyncClient
        with patch("opicalc_tools.httpx.AsyncClient", side_effect=lambda **kw: client(transport=httpx.MockTransport(lambda _: httpx.Response(403)), **kw)):
            result = asyncio.run(tool.search_clinical_guidelines("hypertension"))
        self.assertIn("403", result["error"])


if __name__ == "__main__":
    unittest.main()
