"""
title: OpiCalc Clinical Reference
author: OpiCalc
author_url: https://www.opicalc.com/developers
git_url: https://github.com/jjingofarouk/opicalc-api-examples
description: Search structured drug references and clinical guidelines, or look up recorded drug interactions.
version: 1.0.0
license: MIT
"""

import httpx
from pydantic import BaseModel, Field


class Tools:
    class Valves(BaseModel):
        api_key: str = Field(default="", description="OpiCalc API key. Configure on the server.")

    def __init__(self):
        self.valves = self.Valves()

    async def _request(self, path: str, params: dict) -> dict:
        if not self.valves.api_key:
            return {"error": "Configure an OpiCalc API key in the tool valves."}
        try:
            async with httpx.AsyncClient(timeout=20, follow_redirects=False) as client:
                response = await client.get(
                    "https://www.opicalc.com/api/v1" + path,
                    params=params,
                    headers={"Authorization": "Bearer " + self.valves.api_key, "Accept": "application/json"},
                )
            if not response.is_success:
                return {"error": f"OpiCalc returned HTTP {response.status_code}."}
            return response.json()
        except (httpx.HTTPError, ValueError):
            return {"error": "OpiCalc could not be reached or returned an invalid response."}

    async def search_drug_reference(self, query: str) -> dict:
        """
        Search structured drug references by name. Use non-identifying terms.
        :param query: Drug name to search.
        """
        if not 2 <= len(query.strip()) <= 100:
            return {"error": "Enter a drug name between 2 and 100 characters."}
        return await self._request("/drugs/search", {"q": query.strip()})

    async def lookup_drug_interaction(self, drug1: str, drug2: str) -> dict:
        """
        Look up a recorded drug interaction. No match does not establish safety.
        :param drug1: First drug name.
        :param drug2: Second drug name.
        """
        if not all(1 <= len(drug.strip()) <= 100 for drug in (drug1, drug2)):
            return {"error": "Enter two drug names of at most 100 characters each."}
        result = await self._request("/drugs/interactions", {"drug1": drug1.strip(), "drug2": drug2.strip()})
        return {"reference": result, "limitation": "A missing match does not establish safety."}

    async def search_clinical_guidelines(self, query: str) -> dict:
        """
        Search clinical guideline references by topic. Access depends on the API plan.
        :param query: Guideline topic without patient identifiers.
        """
        if not 2 <= len(query.strip()) <= 100:
            return {"error": "Enter a topic between 2 and 100 characters."}
        return await self._request("/guidelines", {"q": query.strip()})
