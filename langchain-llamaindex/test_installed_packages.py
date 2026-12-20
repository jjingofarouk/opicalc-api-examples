"""Run after installing the two built wheels and their dependencies."""
import io
import os
import unittest
from unittest.mock import patch


class InstalledPackageTests(unittest.TestCase):
    @patch.dict(os.environ, {"OPICALC_API_KEY": "test-key"})
    @patch("langchain_opicalc.client.urlopen", return_value=io.BytesIO(b'{"results": []}'))
    def test_langchain(self, request):
        import langchain_opicalc
        tools = langchain_opicalc.get_tools()
        self.assertEqual(len(tools), 4)
        self.assertEqual(tools[0].invoke({"query": "amoxicillin"}), {"results": []})
        self.assertEqual(request.call_args.args[0].get_header("Authorization"), "Bearer test-key")

    @patch.dict(os.environ, {"OPICALC_API_KEY": "test-key"})
    @patch("llama_index.tools.opicalc.client.urlopen", return_value=io.BytesIO(b'{"results": []}'))
    def test_llamaindex(self, request):
        from llama_index.tools import opicalc
        tools = opicalc.get_tools()
        self.assertEqual(len(tools), 4)
        self.assertEqual(tools[0].call(query="amoxicillin").raw_output, {"results": []})
        self.assertEqual(request.call_args.args[0].get_header("Authorization"), "Bearer test-key")


if __name__ == "__main__":
    unittest.main()
