import io
import os
import unittest
from unittest.mock import patch
from tools_opicalc import get_langchain_tools, get_llamaindex_tools


class ConnectorTests(unittest.TestCase):
    @patch.dict(os.environ, {"OPICALC_API_KEY": "test-key"})
    @patch("client.urlopen", return_value=io.BytesIO(b'{"results": []}'))
    def test_langchain(self, request):
        tools = {tool.name: tool for tool in get_langchain_tools()}
        self.assertEqual(len(tools), 4)
        self.assertEqual(tools["search_drugs"].invoke({"query": "amoxicillin"}), {"results": []})
        req = request.call_args.args[0]
        self.assertEqual(req.get_header("Authorization"), "Bearer test-key")
        self.assertIn("/drugs/search?q=amoxicillin", req.full_url)

    @patch.dict(os.environ, {"OPICALC_API_KEY": "test-key"})
    @patch("client.urlopen", return_value=io.BytesIO(b'{"result": 1}'))
    def test_llamaindex(self, request):
        tools = {tool.metadata.name: tool for tool in get_llamaindex_tools()}
        self.assertEqual(len(tools), 4)
        result = tools["compute_score"].call(calculator="test", inputs={"value": 1})
        self.assertEqual(result.raw_output, {"result": 1})
        req = request.call_args.args[0]
        self.assertEqual(req.get_method(), "POST")
        self.assertIn("/calculators/compute", req.full_url)

    def test_missing_key(self):
        with patch.dict(os.environ, {}, clear=True):
            tool = get_langchain_tools()[0]
            with self.assertRaisesRegex(RuntimeError, "OPICALC_API_KEY"):
                tool.invoke({"query": "amoxicillin"})


if __name__ == "__main__":
    unittest.main()
