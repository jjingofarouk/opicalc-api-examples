"""Read-only OpiCalc API access through an Airflow connection."""
import json
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

from airflow.sdk import BaseHook, Connection

BASE_URL = "https://www.opicalc.com/api/v1"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class OpiCalcHook(BaseHook):
    conn_name_attr = "opicalc_conn_id"
    default_conn_name = "opicalc_default"
    conn_type = "opicalc"
    hook_name = "OpiCalc"

    def __init__(self, opicalc_conn_id=default_conn_name):
        super().__init__()
        self.opicalc_conn_id = opicalc_conn_id

    def get_conn(self):
        return Connection.get(self.opicalc_conn_id)

    def _get(self, path, *, authenticated=False, query=None):
        url = BASE_URL + path
        if query:
            url += "?" + urlencode(query)
        headers = {"Accept": "application/json", "User-Agent": "OpiCalc-Airflow-Provider/1.0.0"}
        if authenticated:
            key = self.get_conn().password
            if not key:
                raise ValueError("Set the OpiCalc API key in the connection password field.")
            headers["Authorization"] = "Bearer " + key
        try:
            with build_opener(NoRedirect()).open(Request(url, headers=headers), timeout=20) as response:
                return json.load(response)
        except HTTPError as error:
            raise RuntimeError(f"OpiCalc API returned HTTP {error.code}.") from None
        except (URLError, TimeoutError, ValueError) as error:
            raise RuntimeError("OpiCalc API request or response failed.") from error

    def health(self):
        return self._get("/health")

    def usage(self):
        return self._get("/usage", authenticated=True)

    def search_drugs(self, query, limit=10):
        if not isinstance(query, str) or len(query.strip()) < 2:
            raise ValueError("Query must contain at least two characters.")
        if not isinstance(limit, int) or not 1 <= limit <= 50:
            raise ValueError("Limit must be an integer between 1 and 50.")
        return self._get("/drugs/search", authenticated=True, query={"q": query.strip(), "limit": limit})
