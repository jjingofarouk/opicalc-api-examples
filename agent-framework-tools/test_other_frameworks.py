import importlib.util
import os
import unittest
from unittest.mock import patch

os.environ["OTEL_SDK_DISABLED"] = "true"
os.environ["ANONYMIZED_TELEMETRY"] = "false"


class OtherFrameworkTests(unittest.TestCase):
    @unittest.skipUnless(importlib.util.find_spec("agno"), "Agno not installed")
    def test_agno_tools_register(self):
        from agno_tools import get_tools
        tools = get_tools()
        self.assertEqual(len(tools), 3)
        with patch("opicalc_reference._request", return_value={"data": []}) as request:
            self.assertEqual(tools[0]("amoxicillin"), {"data": []})
            request.assert_called_once_with("/drugs/search", {"q": "amoxicillin"})

    @unittest.skipUnless(importlib.util.find_spec("strands"), "Strands not installed")
    def test_strands_tools_register(self):
        from strands_tools import get_tools
        tools = get_tools()
        self.assertEqual(len(tools), 3)
        with patch("opicalc_reference._request", return_value={"data": []}) as request:
            result = tools[0](query="amoxicillin")
            self.assertEqual(result, {"data": []})
            request.assert_called_once_with("/drugs/search", {"q": "amoxicillin"})
