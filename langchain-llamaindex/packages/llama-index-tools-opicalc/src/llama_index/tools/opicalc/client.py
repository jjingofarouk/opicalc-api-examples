"""Small server-side OpiCalc reference client for agent tools."""
import json
import os
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

_BASE = "https://www.opicalc.com/api/v1"


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


urlopen = build_opener(_NoRedirect()).open


def _request(path: str, query: dict | None = None, body: dict | None = None) -> dict:
    key = os.environ.get("OPICALC_API_KEY")
    if not key:
        raise RuntimeError("Set OPICALC_API_KEY in the server environment.")
    url = _BASE + path + ("?" + urlencode(query) if query else "")
    headers = {"Authorization": "Bearer " + key, "Accept": "application/json"}
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode()
    request = Request(url, data=data, headers=headers)
    try:
        with urlopen(request, timeout=20) as response:
            return json.load(response)
    except HTTPError as error:
        raise RuntimeError(f"OpiCalc returned HTTP {error.code}.") from None
    except URLError:
        raise RuntimeError("OpiCalc could not be reached.") from None


def search_drugs(query: str) -> dict:
    """Search structured drug references by name. Use synthetic terms only."""
    if len(query.strip()) < 2:
        raise ValueError("Query must have at least two characters.")
    return _request("/drugs/search", {"q": query})


def check_interaction(drug1: str, drug2: str) -> dict:
    """Look up a recorded interaction between two drug names. No match does not establish safety."""
    if not drug1.strip() or not drug2.strip():
        raise ValueError("Both drug names are required.")
    return _request("/drugs/interactions", {"drug1": drug1, "drug2": drug2})


def search_guidelines(query: str, country: str = "") -> dict:
    """Search clinical guideline references by topic and optional country."""
    return _request("/guidelines", {"q": query, **({"country": country} if country else {})})


def compute_score(calculator: str, inputs: dict) -> dict:
    """Compute a supported clinical score using its documented input schema."""
    if not calculator or not isinstance(inputs, dict):
        raise ValueError("A calculator ID and input object are required.")
    return _request("/calculators/compute", body={"calculator": calculator, "inputs": inputs})
