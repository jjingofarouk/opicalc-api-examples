import os
import unittest
from pathlib import Path
from unittest.mock import patch
from streamlit.testing.v1 import AppTest


class StreamlitExampleTests(unittest.TestCase):
    def test_lookup_with_mock(self):
        with patch.dict(os.environ, {"OPICALC_API_KEY": "test-key"}), patch(
            "service.check_pair", return_value={"has_interaction": False}
        ) as lookup:
            app = AppTest.from_file(str(Path(__file__).with_name("app.py"))).run()
            self.assertFalse(app.exception)
            app.button[0].click().run()
            self.assertFalse(app.exception)
            lookup.assert_called_once_with("aspirin", "warfarin")
            self.assertIn("does not establish safety", app.info[0].value)

    def test_missing_key_does_not_call_api(self):
        with patch.dict(os.environ, {}, clear=True), patch("service.check_pair") as lookup:
            app = AppTest.from_file(str(Path(__file__).with_name("app.py"))).run()
            app.button[0].click().run()
            self.assertFalse(app.exception)
            self.assertIn("OPICALC_API_KEY", app.error[0].value)
            lookup.assert_not_called()


if __name__ == "__main__":
    unittest.main()
