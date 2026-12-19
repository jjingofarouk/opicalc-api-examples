# FHIR medication reference example

This server-side example maps explicitly approved medication codes from a FHIR Bundle of MedicationRequest resources to drug names for the OpiCalc batch interaction endpoint. It sends only the mapped names. It never forwards the Bundle, patient references, notes or identifiers.

Use Node.js 18 or newer. Set `OPICALC_API_KEY` in your server environment to an eligible key, then run

```bash
node demo.mjs
```

The demo uses fictional codes and synthetic records. Batch interaction lookup requires an eligible plan or credits. The example does not connect to an EHR or implement a SMART launch.

In an integration, provide a reviewed mapping keyed by `system|code`. Unmapped requests are counted and excluded, including MedicationRequest records using medicationReference. Review omissions before interpreting any result. The API may reject unrecognized names. A missing interaction match does not establish safety. Clinical use requires appropriate independent review and privacy controls.

[OpiCalc API documentation](https://www.opicalc.com/developers/docs) · [API data handling](https://www.opicalc.com/developers/data-handling)
