import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif
final class StubProtocol: URLProtocol {
 override class func canInit(with request: URLRequest) -> Bool { true }
 override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
 override func startLoading() {
  precondition(request.value(forHTTPHeaderField: "Authorization") == "Bearer test-key")
  let url = request.url!
  precondition(url.path.hasPrefix("/api/v1/"))
  if url.path.hasSuffix("/calculators/compute") {
   precondition(request.httpMethod == "POST")
  }
  let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: nil)!
  client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
  client?.urlProtocol(self, didLoad: Data("{\"ok\":true}".utf8))
  client?.urlProtocolDidFinishLoading(self)
 }
 override func stopLoading() {}
}
@main struct Smoke {
 static func main() async throws {
  do { _ = try OpiCalcClient(apiKey: " "); fatalError("key validation") } catch OpiCalcError.missingKey {}
  let config = URLSessionConfiguration.ephemeral
  config.protocolClasses = [StubProtocol.self]
  let session = URLSession(configuration: config)
  defer { session.invalidateAndCancel() }
  let c = try OpiCalcClient(apiKey: "test-key", base: URL(string: "https://example.test/api/v1")!, session: session)
  let results = try await [c.searchDrugs("amoxicillin"), c.interaction("aspirin", "warfarin"), c.compute("egfr-ckd-epi-2021", inputs: ["age_years": 58]), c.guidelines("hypertension", country: "uganda")]
  precondition(results.allSatisfy { String(decoding: $0, as: UTF8.self) == "{\"ok\":true}" })
  print("Swift client smoke tests passed")
 }
}
