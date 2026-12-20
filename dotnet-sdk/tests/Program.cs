using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;
using OpiCalc;

var handler = new TestHandler();
using var http = new HttpClient(handler);
var client = new Client("test-key", http, "https://example.test/api/v1");
await client.SearchDrugsAsync("amoxicillin");
if (handler.Path != "/api/v1/drugs/search?q=amoxicillin" || handler.Auth != "Bearer test-key") throw new Exception("Search request mismatch");
await client.ComputeAsync("egfr-ckd-epi-2021", new Dictionary<string, object> { ["age_years"] = 58 });
if (handler.Path != "/api/v1/calculators/compute" || !handler.Body.Contains("\"age_years\":58")) throw new Exception("Compute request mismatch: " + handler.Body);
handler.Status = HttpStatusCode.TooManyRequests;
try { await client.DrugAsync("amoxicillin"); throw new Exception("Expected API error"); }
catch (OpiCalcException e) when (e.Status == 429 && e.RequestId == "test-id") { }
Console.WriteLine("All .NET SDK checks passed.");

sealed class TestHandler : HttpMessageHandler
{
    public string Path = "", Auth = "", Body = "";
    public HttpStatusCode Status = HttpStatusCode.OK;
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
    {
        Path = request.RequestUri.PathAndQuery;
        Auth = request.Headers.Authorization?.ToString() ?? "";
        Body = request.Content == null ? "" : await request.Content.ReadAsStringAsync();
        var response = new HttpResponseMessage(Status) { Content = new StringContent("{}") };
        response.Headers.Add("X-Request-Id", "test-id");
        return response;
    }
}
