# OpiCalc in Make

This scenario blueprint contains a public health check and an authenticated
drug-name search using Make's HTTP module. It is a hand-authored example using
the legacy HTTP v3 module format. Import into a test scenario and review the
modules before running. Import and execution in Make have not been verified.

1. Download `opicalc-health-and-drug-search.blueprint.json`.
2. In a new Make scenario, use the scenario menu to import the blueprint.
3. Open the second HTTP module and configure Bearer authentication with your
   OpiCalc API key. Prefer the HTTP module's secure credentials facility. If
   Make offers to upgrade the legacy module, review the configuration after
   upgrading. Never share a blueprint containing a key.
4. Run once and inspect both responses. The health request is public. Search
   requires a key and follows your API plan's usage rules.

Get a key at https://www.opicalc.com/developers?utm_source=make&utm_medium=workflow&utm_campaign=api_examples#dashboard
and consult https://www.opicalc.com/developers/docs for API details. Contact
hello@opicalc.com for integration support.
