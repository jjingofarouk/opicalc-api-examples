import XCTest
@testable import OpiCalcClient
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

final class Stub: URLProtocol {
    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        let url = request.url!
        guard request.value(forHTTPHeaderField: "Authorization") == "Bearer test-key" else {
            client?.urlProtocol(self, didFailWithError: URLError(.userAuthenticationRequired))
            return
        }
        let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: nil)!
        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: Data("{\"ok\":true}".utf8))
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

final class OpiCalcClientTests: XCTestCase {
    func testMissingKey() { XCTAssertThrowsError(try OpiCalcClient(apiKey: " ")) }
    func testRequests() async throws {
        let config = URLSessionConfiguration.ephemeral
        config.protocolClasses = [Stub.self]
        let session = URLSession(configuration: config)
        defer { session.invalidateAndCancel() }
        let client = try OpiCalcClient(apiKey: "test-key", base: URL(string: "https://example.test/api/v1")!, session: session)
        let a = try await client.searchDrugs("amoxicillin")
        let b = try await client.interaction("aspirin", "warfarin")
        let c = try await client.compute("egfr-ckd-epi-2021", inputs: ["age_years": 58])
        let d = try await client.guidelines("hypertension", country: "uganda")
        for result in [a,b,c,d] { XCTAssertEqual(String(decoding: result, as: UTF8.self), "{\"ok\":true}") }
    }
}
