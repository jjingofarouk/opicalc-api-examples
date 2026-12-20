use opicalc::OpiCalc;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api = OpiCalc::new(std::env::var("OPICALC_API_KEY")?)?;
    let result = api.search_drugs("amoxicillin", 10).await?;
    println!("{}", result["count"]);
    Ok(())
}
