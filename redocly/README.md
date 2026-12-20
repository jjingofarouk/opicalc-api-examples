# Render the OpiCalc API with Redocly

Build a standalone API reference from the public OpiCalc OpenAPI document using Redocly CLI. The specification includes authentication requirements and endpoint schemas. No API key is needed to render it.

```bash
REDOCLY_TELEMETRY=off npm exec --yes --package=@redocly/cli@2.97.0 -- \
  redocly build-docs https://www.opicalc.com/api/v1/openapi.json --output redoc-static.html
```

Open `redoc-static.html` in a browser. The default page loads the Redoc renderer from Redocly's CDN. Use `--inlineBundle` to embed the renderer instead. Review the generated reference before hosting it. This is a self-hosted documentation workflow and has no Redocly Cloud listing.

[OpiCalc API reference](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=api_examples&utm_content=redocly) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Support](mailto:hello@opicalc.com)
