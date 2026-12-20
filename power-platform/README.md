# OpiCalc for Microsoft Power Platform

The [Swagger 2.0 definition](apiDefinition.swagger.json) describes a custom connector for drug reference search, calculator catalog search, guideline search and pairwise interaction lookup.

In Power Apps or Power Automate, create a custom connector from an OpenAPI file and import the definition. Review the host and security settings, create the connection using an OpiCalc API key, then test with reference terms. The connector sends the key in the X-API-Key header. Do not put patient identifiers or clinical records into search terms. API requests count against the connected account's plan.

This is a source definition for a custom connector. A certified public connector requires Microsoft submission and review. See [Microsoft's custom connector certification documentation](https://learn.microsoft.com/en-us/connectors/custom-connectors/submit-certification).

Regenerate the definition with `python3 build.py`. [OpiCalc API docs](https://www.opicalc.com/developers/docs) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Support](mailto:hello@opicalc.com)
