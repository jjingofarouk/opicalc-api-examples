# OpiCalc Go SDK

A standard-library Go client for structured drug references, interaction lookups, supported clinical calculations and guideline search. Requires Go 1.22 or later.

```bash
go get github.com/jjingofarouk/opicalc-api-examples/go-sdk@v1.0.0
```

Create a key at the [developer portal](https://www.opicalc.com/developers?utm_source=go_sdk&utm_medium=package_referral&utm_campaign=go_sdk#dashboard) and set `OPICALC_API_KEY` in your server environment.

```go
package main

import (
 "context"
 "encoding/json"
 "log"
 "os"

 opicalc "github.com/jjingofarouk/opicalc-api-examples/go-sdk"
)

func main() {
 client, err := opicalc.New(os.Getenv("OPICALC_API_KEY"))
 if err != nil { log.Fatal(err) }
 result, err := client.SearchDrugs(context.Background(), "amoxicillin")
 if err != nil { log.Fatal(err) }
 json.NewEncoder(os.Stdout).Encode(result)
}
```

Other methods include `Drug`, `Interaction`, `Compute` and `Guidelines`. Some endpoints require a paid plan. Errors can be inspected with `errors.As` into `*opicalc.APIError` for status, request ID and retry information.

Use synthetic inputs for evaluation and keep keys out of source control. A missing interaction match does not establish safety. Review the [API documentation](https://www.opicalc.com/developers/docs) and [data handling](https://www.opicalc.com/developers/data-handling) before integrating. Clinical use requires appropriate independent review.
