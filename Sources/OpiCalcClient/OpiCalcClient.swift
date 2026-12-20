import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

public enum OpiCalcError: Error {
    case missingKey
    case invalidInput
    case invalidResponse
    case http(status: Int, requestID: String?, retryAfter: String?)
}

private struct ComputePayload<T: Encodable>: Encodable { let calculator: String; let inputs: T }

/// Server-side client. Keep API keys on your server, never in a distributed app.
public struct OpiCalcClient {
    private let key: String
    private let base: URL
    private let session: URLSession

    public init(apiKey: String, session: URLSession = .shared) throws {
        try self.init(apiKey: apiKey, base: URL(string: "https://www.opicalc.com/api/v1")!, session: session)
    }

    internal init(apiKey: String, base: URL, session: URLSession) throws {
        let trimmed = apiKey.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { throw OpiCalcError.missingKey }
        self.key = trimmed
        self.base = base
        self.session = session
    }

    private func request(_ path: String, query: [URLQueryItem] = [], body: Data? = nil) async throws -> Data {
        guard var parts = URLComponents(url: base.appendingPathComponent(path), resolvingAgainstBaseURL: false)
        else { throw OpiCalcError.invalidInput }
        if !query.isEmpty { parts.queryItems = query }
        guard let url = parts.url else { throw OpiCalcError.invalidInput }
        var req = URLRequest(url: url, timeoutInterval: 15)
        req.setValue("Bearer " + key, forHTTPHeaderField: "Authorization")
        req.setValue("application/json", forHTTPHeaderField: "Accept")
        if let body = body {
            req.httpMethod = "POST"
            req.httpBody = body
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }
        let (data, response) = try await session.data(for: req)
        guard let http = response as? HTTPURLResponse else { throw OpiCalcError.invalidResponse }
        guard (200..<300).contains(http.statusCode) else {
            throw OpiCalcError.http(status: http.statusCode,
                requestID: http.value(forHTTPHeaderField: "X-Request-Id"),
                retryAfter: http.value(forHTTPHeaderField: "Retry-After"))
        }
        return data
    }

    /// Returns the API's JSON response for a drug search.
    public func searchDrugs(_ query: String) async throws -> Data {
        guard query.trimmingCharacters(in: .whitespacesAndNewlines).count >= 2 else { throw OpiCalcError.invalidInput }
        return try await request("drugs/search", query: [.init(name: "q", value: query)])
    }

    /// Looks up an interaction. An absent match does not establish clinical safety.
    public func interaction(_ first: String, _ second: String) async throws -> Data {
        guard !first.isEmpty, !second.isEmpty else { throw OpiCalcError.invalidInput }
        return try await request("drugs/interactions", query: [
            .init(name: "drug1", value: first), .init(name: "drug2", value: second)])
    }

    /// Computes a supported calculator using the input fields in its definition.
    public func compute<Input: Encodable>(_ calculator: String, inputs: Input) async throws -> Data {
        guard !calculator.isEmpty else { throw OpiCalcError.invalidInput }
        let body = try JSONEncoder().encode(ComputePayload(calculator: calculator, inputs: inputs))
        return try await request("calculators/compute", body: body)
    }

    public func guidelines(_ query: String, country: String? = nil) async throws -> Data {
        var items = [URLQueryItem(name: "q", value: query)]
        if let country = country { items.append(.init(name: "country", value: country)) }
        return try await request("guidelines", query: items)
    }
}
