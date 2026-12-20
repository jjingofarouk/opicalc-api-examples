import io
import json
import unittest
from unittest.mock import Mock, patch
from urllib.error import HTTPError

from opicalc_airflow.hooks import OpiCalcHook
from opicalc_airflow.operators import OpiCalcDrugSearchOperator, OpiCalcHealthOperator
from opicalc_airflow.provider import get_provider_info


class ProviderTests(unittest.TestCase):
    def test_metadata(self):
        self.assertEqual(get_provider_info()["connection-types"][0]["connection-type"], "opicalc")

    def test_search_auth_and_encoding(self):
        hook = OpiCalcHook()
        opener = Mock()
        opener.open.return_value = io.BytesIO(b'{"data":[]}')
        with patch.object(hook, "get_conn", return_value=Mock(password="test-secret")), \
             patch("opicalc_airflow.hooks.build_opener", return_value=opener):
            self.assertEqual(hook.search_drugs("amoxicillin", 2), {"data": []})
        request = opener.open.call_args.args[0]
        self.assertEqual(request.get_header("Authorization"), "Bearer test-secret")
        self.assertIn("q=amoxicillin", request.full_url)
        self.assertNotIn("test-secret", request.full_url)

    def test_validation_before_request(self):
        with self.assertRaises(ValueError):
            OpiCalcHook().search_drugs("x")
        with self.assertRaises(ValueError):
            OpiCalcHook().search_drugs("test", 51)

    def test_http_error_is_sanitized(self):
        opener = Mock()
        opener.open.side_effect = HTTPError("https://example.com", 401, "unauthorized", {}, None)
        with patch("opicalc_airflow.hooks.build_opener", return_value=opener):
            with self.assertRaisesRegex(RuntimeError, "HTTP 401"):
                OpiCalcHook().health()

    def test_operators(self):
        with patch("opicalc_airflow.operators.OpiCalcHook") as hook:
            hook.return_value.health.return_value = {"status": "ok", "version": "v1"}
            self.assertEqual(OpiCalcHealthOperator(task_id="health").execute({})["status"], "ok")
            hook.return_value.search_drugs.return_value = {"data": []}
            op = OpiCalcDrugSearchOperator(task_id="search", query="amoxicillin")
            self.assertEqual(op.execute({}), {"data": []})


if __name__ == "__main__":
    unittest.main()
