import asyncio
import importlib.util
import os
import unittest
from unittest.mock import patch

os.environ["CREWAI_TELEMETRY_OPT_OUT"] = "true"
os.environ["OTEL_SDK_DISABLED"] = "true"
os.environ["ANONYMIZED_TELEMETRY"] = "false"


class FrameworkTests(unittest.TestCase):
    @unittest.skipUnless(importlib.util.find_spec("autogen_core"), "AutoGen not installed")
    def test_autogen_registration_and_execution(self):
        from autogen_core import CancellationToken
        from autogen_tools import get_tools
        tools = get_tools()
        self.assertEqual(len(tools), 3)
        with patch("opicalc_reference._request", return_value={"data": []}) as request:
            result = asyncio.run(tools[0].run_json({"query": "amoxicillin"}, CancellationToken()))
            self.assertEqual(result, {"data": []})
            request.assert_called_once_with("/drugs/search", {"q": "amoxicillin"})



if __name__ == "__main__":
    unittest.main()
