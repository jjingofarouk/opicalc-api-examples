import json
import unittest
from unittest.mock import patch
from app import build_app, search_reference


class AppTest(unittest.TestCase):
    @patch("app.OpiCalc")
    def test_search(self, client):
        client.return_value.drugs.search.return_value = {"data": []}
        self.assertEqual(json.loads(search_reference(" amoxicillin ")), {"data": []})
        client.return_value.drugs.search.assert_called_once_with("amoxicillin", limit=5)

    @patch("app.OpiCalc")
    def test_empty_input(self, client):
        self.assertIn("Enter a drug name", search_reference(""))
        client.assert_not_called()

    def test_interface(self):
        self.assertIsNotNone(build_app())


if __name__ == "__main__":
    unittest.main()
