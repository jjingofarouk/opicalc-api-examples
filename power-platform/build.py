#!/usr/bin/env python3
"""Build the Power Platform Swagger 2.0 reference connector definition."""
import json
from pathlib import Path

def parameter(name, description, required=False, kind="string", default=None):
    p = {"name": name, "in": "query", "description": description, "required": required, "type": kind}
    if default is not None:
        p["default"] = default
    return p

def operation(operation_id, summary, description, parameters):
    return {
        "get": {
            "operationId": operation_id,
            "summary": summary,
            "description": description,
            "parameters": parameters,
            "responses": {
                "200": {"description": "Reference response", "schema": {"type": "object", "properties": {
                    "data": {"type": "array", "items": {"type": "object", "properties": {
                        "name": {"type": "string"}, "slug": {"type": "string"}
                    }}}
                }}},
                "401": {"description": "Invalid or missing API key"},
                "402": {"description": "An eligible plan or credits are required"},
                "429": {"description": "Rate limit exceeded"}
            }
        }
    }

q = parameter("q", "Reference search term. Do not include patient information.", True)
limit = parameter("limit", "Maximum number of results.", kind="integer", default=10)
spec = {
    "swagger": "2.0",
    "info": {
        "title": "OpiCalc Clinical Reference API",
        "description": "Search OpiCalc reference resources. Access depends on your API plan.",
        "version": "1.0.0",
        "contact": {"email": "hello@opicalc.com", "url": "https://www.opicalc.com/developers/docs"}
    },
    "host": "www.opicalc.com",
    "basePath": "/api/v1",
    "schemes": ["https"],
    "produces": ["application/json"],
    "securityDefinitions": {"api_key": {"type": "apiKey", "name": "X-API-Key", "in": "header"}},
    "security": [{"api_key": []}],
    "paths": {
        "/drugs/search": operation("SearchDrugReferences", "Search drug references", "Find structured drug reference entries.", [q, limit]),
        "/calculators": operation("SearchCalculators", "Search clinical calculators", "Search the calculator catalog.", [q, limit]),
        "/guidelines": operation("SearchGuidelines", "Search clinical guidelines", "Search guidelines on an eligible plan.", [q, limit]),
    }
}
spec["paths"]["/drugs/interactions"] = {
    "get": {
        "operationId": "LookupDrugInteraction",
        "summary": "Look up drug interaction",
        "description": "Retrieve the reference match for two drug names. An absent match does not establish safety.",
        "parameters": [parameter("drug1", "First drug name.", True), parameter("drug2", "Second drug name.", True)],
        "responses": {
            "200": {"description": "Interaction lookup", "schema": {"type": "object", "properties": {
                "drug1": {"type": "string"}, "drug2": {"type": "string"},
                "has_interaction": {"type": "boolean"},
                "interaction": {"type": "object", "properties": {"description": {"type": "string"}, "severity": {"type": "string"}}}
            }}},
            "401": {"description": "Invalid or missing API key"},
            "429": {"description": "Rate limit exceeded"}
        }
    }
}
# Guideline rows use title rather than name.
spec["paths"]["/guidelines"]["get"]["responses"]["200"]["schema"]["properties"]["data"]["items"]["properties"] = {
    "title": {"type": "string"}, "country": {"type": "string"}, "web_url": {"type": "string"}
}
out = Path(__file__).with_name("apiDefinition.swagger.json")
out.write_text(json.dumps(spec, indent=2) + "\n")
