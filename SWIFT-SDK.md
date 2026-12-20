# OpiCalc Swift client

Add this repository as a Swift Package Manager dependency using version 1.0.0 or later, and select the OpiCalcClient product.

```swift
.package(url: "https://github.com/jjingofarouk/opicalc-api-examples.git", from: "1.0.0")
```

```swift
import OpiCalcClient

// Run on a trusted server. Never embed an API key in a distributed app.
let client = try OpiCalcClient(apiKey: apiKeyFromEnvironment)
let result = try await client.searchDrugs("amoxicillin")
let json = String(decoding: result, as: UTF8.self)
```

The client also supports interaction lookup, supported calculator computation and guideline search. Responses are raw JSON data. Keep clinical outputs subject to appropriate review. Access depends on your API plan.

Run `swift test` with a complete Swift toolchain. A toolchain-independent smoke test can also be compiled with `swiftc Sources/OpiCalcClient/OpiCalcClient.swift scripts/swift-sdk-smoke.swift -o /tmp/opicalc-smoke && /tmp/opicalc-smoke`.

API documentation and support are at https://www.opicalc.com/developers/docs and hello@opicalc.com.

Create a sandbox key in the [developer portal](https://www.opicalc.com/developers?utm_source=swift_sdk&utm_medium=package_referral&utm_campaign=swift_sdk#dashboard). Keep it in the server environment.
