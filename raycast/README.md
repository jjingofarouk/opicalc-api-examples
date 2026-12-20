# OpiCalc Reference for Raycast

Search the OpiCalc drug reference catalog using a personal API key stored in
Raycast password preferences. Use non-identifying reference terms. Results
depend on the API plan and should be checked against current clinical sources.

Run `npm ci` and `npm run build` to validate. Before submitting to the Raycast
Store, replace `REPLACE_WITH_RAYCAST_HANDLE` in package.json with the actual
Raycast Store author handle. Then run `npm run publish` and review the generated
pull request. The handle is intentionally unset until the owner confirms it.

[API documentation](https://www.opicalc.com/developers/docs) · [Raycast publishing](https://developers.raycast.com/basics/publish-an-extension)
