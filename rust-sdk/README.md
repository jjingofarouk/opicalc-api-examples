# OpiCalc Rust SDK

An asynchronous Rust client for the [OpiCalc API](https://www.opicalc.com/developers). It supports drug reference search and retrieval, interaction lookup, comparisons, calculator search and computation, and guideline search. Access depends on the API plan.

## Setup

Create an API key at https://www.opicalc.com/developers. Set `OPICALC_API_KEY` in your server environment. Keep keys out of source code and client applications.

```rust
use opicalc::OpiCalc;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api = OpiCalc::new(std::env::var("OPICALC_API_KEY")?)?;
    let data = api.search_drugs("amoxicillin", 10).await?;
    println!("{}", data["count"]);
    Ok(())
}
```

The example requires Tokio with the `macros` and `rt-multi-thread` features. See the [API reference](https://www.opicalc.com/developers/docs) for calculator inputs and response schemas.

Results require independent clinical review. An absent interaction match does not establish safety. Do not send patient identifiers.

## Development

Run `cargo test` and `cargo publish --dry-run`. Unit tests check request construction and input validation without contacting the API.

Support is available at hello@opicalc.com. See https://www.opicalc.com/developers/data-handling for API data handling.
