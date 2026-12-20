# OpiCalc API collection for Bruno

[Fetch in Bruno](https://fetch.usebruno.com?url=https://github.com/jjingofarouk/opicalc-api-examples.git) and select the `bruno` collection.

Open this `bruno` directory as a collection in Bruno. Select the Sandbox environment and set its secret `apiKey` to your own key from the [developer portal](https://www.opicalc.com/developers?utm_source=bruno&utm_medium=developer_referral&utm_campaign=bruno_collection#dashboard). Never commit a key.

Start with Health check, Search drug names and Check a drug pair. Some requests require an eligible paid plan or credits. All example inputs are synthetic. A missing interaction match does not establish safety.

The requests are generated from the repository's Postman collection with `node scripts/generate-bruno.mjs` from the repository root. See the [API reference](https://www.opicalc.com/developers/docs?utm_source=bruno&utm_medium=developer_referral&utm_campaign=bruno_collection) for current endpoint details.
