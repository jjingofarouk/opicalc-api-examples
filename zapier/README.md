# OpiCalc for Zapier

A Zapier Platform CLI integration for searching drug reference entries and looking up pairwise interaction references.

## Local development

Use Node.js 22. Run `npm ci`, `npm test` and `npx zapier-platform-cli@19.4.0 validate`.

## Publishing

Sign in to the Zapier Developer Platform with `npx zapier-platform-cli@19.4.0 login`. Register the integration once, push a private version, test it with an eligible OpiCalc key, then submit it for public review. Follow the [Zapier deployment guide](https://docs.zapier.com/integrations/build-cli/overview). Public listing requires Zapier approval.

Use reference terms only. Avoid patient identifiers and clinical records. Requests count against the OpiCalc plan. An absent interaction match does not establish safety. Review Zapier's task history and data handling before using any sensitive data.

[OpiCalc API documentation](https://www.opicalc.com/developers/docs) · [Data handling](https://www.opicalc.com/developers/data-handling) · [Support](mailto:hello@opicalc.com)
