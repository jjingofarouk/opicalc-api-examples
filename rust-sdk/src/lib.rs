//! Async client for the OpiCalc clinical knowledge API.
//! Keep API keys on a trusted server and verify clinical outputs independently.
use reqwest::{header::RETRY_AFTER, Method, RequestBuilder};
use serde_json::{json, Value};
use std::{error::Error, fmt, time::Duration};

const BASE: &str = "https://www.opicalc.com/api/v1/";

/// API, transport, and response errors.
#[derive(Debug)]
pub enum OpiCalcError {
    InvalidInput(&'static str),
    Transport(reqwest::Error),
    InvalidResponse,
    Api {
        status: u16,
        code: String,
        message: String,
        request_id: Option<String>,
        retry_after: Option<String>,
    },
}

impl fmt::Display for OpiCalcError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::InvalidInput(message) => write!(f, "{message}"),
            Self::Transport(error) => write!(f, "OpiCalc transport error: {error}"),
            Self::InvalidResponse => write!(f, "OpiCalc returned an invalid JSON response"),
            Self::Api {
                status,
                code,
                message,
                ..
            } => write!(f, "OpiCalc HTTP {status} {code}: {message}"),
        }
    }
}
impl Error for OpiCalcError {}
impl From<reqwest::Error> for OpiCalcError {
    fn from(error: reqwest::Error) -> Self {
        Self::Transport(error)
    }
}

/// Reusable OpiCalc API client.
pub struct OpiCalc {
    client: reqwest::Client,
    api_key: String,
    base: String,
}

impl OpiCalc {
    /// Create a client with a 30-second timeout and redirects disabled.
    pub fn new(api_key: impl Into<String>) -> Result<Self, OpiCalcError> {
        let api_key = api_key.into();
        if api_key.trim().is_empty() {
            return Err(OpiCalcError::InvalidInput(
                "An OpiCalc API key is required.",
            ));
        }
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(30))
            .redirect(reqwest::redirect::Policy::none())
            .build()?;
        Ok(Self {
            client,
            api_key,
            base: BASE.to_owned(),
        })
    }

    fn request(&self, method: Method, path: &str, authenticated: bool) -> RequestBuilder {
        let request = self
            .client
            .request(method, format!("{}{path}", self.base))
            .header("Accept", "application/json");
        if authenticated {
            request.bearer_auth(&self.api_key)
        } else {
            request
        }
    }

    async fn execute(&self, request: RequestBuilder) -> Result<Value, OpiCalcError> {
        let response = request.send().await?;
        let status = response.status();
        let retry_after = response
            .headers()
            .get(RETRY_AFTER)
            .and_then(|v| v.to_str().ok())
            .map(str::to_owned);
        let request_id = response
            .headers()
            .get("x-request-id")
            .and_then(|v| v.to_str().ok())
            .map(str::to_owned);
        let data: Value = response.json().await.unwrap_or(Value::Null);
        if !status.is_success() {
            return Err(OpiCalcError::Api {
                status: status.as_u16(),
                code: data["error"]["code"]
                    .as_str()
                    .unwrap_or("http_error")
                    .to_owned(),
                message: data["error"]["message"]
                    .as_str()
                    .unwrap_or("OpiCalc returned an HTTP error.")
                    .to_owned(),
                request_id: data["error"]["request_id"]
                    .as_str()
                    .map(str::to_owned)
                    .or(request_id),
                retry_after,
            });
        }
        if !data.is_object() {
            return Err(OpiCalcError::InvalidResponse);
        }
        Ok(data)
    }

    /// Check public API health without sending the key.
    pub async fn health(&self) -> Result<Value, OpiCalcError> {
        self.execute(self.request(Method::GET, "health", false))
            .await
    }

    pub async fn search_drugs(&self, query: &str, limit: u32) -> Result<Value, OpiCalcError> {
        self.execute(
            self.request(Method::GET, "drugs/search", true)
                .query(&[("q", query.to_owned()), ("limit", limit.to_string())]),
        )
        .await
    }

    pub async fn get_drug(&self, slug: &str) -> Result<Value, OpiCalcError> {
        if slug.is_empty()
            || !slug
                .bytes()
                .all(|c| c.is_ascii_alphanumeric() || c == b'-' || c == b'_')
        {
            return Err(OpiCalcError::InvalidInput(
                "Provide a drug slug without path characters.",
            ));
        }
        self.execute(self.request(Method::GET, &format!("drugs/{slug}"), true))
            .await
    }

    pub async fn check_interaction(
        &self,
        first: &str,
        second: &str,
    ) -> Result<Value, OpiCalcError> {
        self.execute(
            self.request(Method::GET, "drugs/interactions", true)
                .query(&[("drug1", first), ("drug2", second)]),
        )
        .await
    }

    pub async fn compare_drugs(&self, first: &str, second: &str) -> Result<Value, OpiCalcError> {
        self.execute(
            self.request(Method::GET, "drugs/compare", true)
                .query(&[("drug1", first), ("drug2", second)]),
        )
        .await
    }

    pub async fn search_calculators(&self, query: &str) -> Result<Value, OpiCalcError> {
        self.execute(
            self.request(Method::GET, "calculators", true)
                .query(&[("q", query)]),
        )
        .await
    }

    pub async fn compute(&self, calculator: &str, inputs: Value) -> Result<Value, OpiCalcError> {
        self.execute(
            self.request(Method::POST, "calculators/compute", true)
                .json(&json!({"calculator": calculator, "inputs": inputs})),
        )
        .await
    }

    pub async fn search_guidelines(
        &self,
        query: &str,
        country: Option<&str>,
    ) -> Result<Value, OpiCalcError> {
        let mut params = vec![("q", query)];
        if let Some(country) = country {
            params.push(("country", country));
        }
        self.execute(self.request(Method::GET, "guidelines", true).query(&params))
            .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn builds_authenticated_requests_without_leaking_keys_in_urls() {
        let api = OpiCalc::new("test-key").unwrap();
        let req = api
            .request(Method::GET, "drugs/search", true)
            .query(&[("q", "amoxicillin")])
            .build()
            .unwrap();
        assert_eq!(
            req.url().as_str(),
            "https://www.opicalc.com/api/v1/drugs/search?q=amoxicillin"
        );
        assert_eq!(req.headers()["authorization"], "Bearer test-key");
        let health = api.request(Method::GET, "health", false).build().unwrap();
        assert!(!health.headers().contains_key("authorization"));
    }

    #[tokio::test]
    async fn rejects_invalid_keys_and_slugs() {
        assert!(OpiCalc::new(" ").is_err());
        let api = OpiCalc::new("test-key").unwrap();
        assert!(matches!(
            api.get_drug("../other").await,
            Err(OpiCalcError::InvalidInput(_))
        ));
    }

    #[tokio::test]
    async fn builds_compute_payload() {
        let api = OpiCalc::new("test-key").unwrap();
        let req = api
            .request(Method::POST, "calculators/compute", true)
            .json(&json!({"calculator":"example", "inputs":{"age_years":58}}))
            .build()
            .unwrap();
        assert_eq!(req.method(), Method::POST);
        let body: Value = serde_json::from_slice(req.body().unwrap().as_bytes().unwrap()).unwrap();
        assert_eq!(body["inputs"]["age_years"], 58);
    }
    fn mock_server(status: &str, body: &str) -> (String, std::thread::JoinHandle<String>) {
        use std::io::{Read, Write};
        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let address = listener.local_addr().unwrap();
        let response = format!(
            "HTTP/1.1 {status}\r\nContent-Type: application/json\r\nX-Request-Id: req-1\r\nRetry-After: 10\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
            body.len()
        );
        let thread = std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            let mut buffer = [0; 8192];
            let size = stream.read(&mut buffer).unwrap();
            let request = String::from_utf8_lossy(&buffer[..size]).into_owned();
            stream.write_all(response.as_bytes()).unwrap();
            request
        });
        (format!("http://{address}/api/v1/"), thread)
    }

    #[tokio::test]
    async fn searches_and_decodes_response() {
        let (base, server) =
            mock_server("200 OK", r#"{"count":1,"data":[{"name":"Amoxicillin"}]}"#);
        let mut api = OpiCalc::new("test-key").unwrap();
        api.base = base;
        let result = api.search_drugs("amoxicillin", 10).await.unwrap();
        assert_eq!(result["count"], 1);
        let request = server.join().unwrap().to_lowercase();
        assert!(request.contains("get /api/v1/drugs/search?q=amoxicillin&limit=10"));
        assert!(request.contains("authorization: bearer test-key"));
    }

    #[tokio::test]
    async fn returns_api_error_metadata() {
        let (base, server) = mock_server(
            "429 Too Many Requests",
            r#"{"error":{"code":"rate_limited","message":"Slow down"}}"#,
        );
        let mut api = OpiCalc::new("test-key").unwrap();
        api.base = base;
        let result = api.search_drugs("example", 1).await;
        assert!(matches!(result, Err(OpiCalcError::Api {
            status: 429, code, request_id: Some(id), retry_after: Some(retry), ..
        }) if code == "rate_limited" && id == "req-1" && retry == "10"));
        server.join().unwrap();
    }
}
