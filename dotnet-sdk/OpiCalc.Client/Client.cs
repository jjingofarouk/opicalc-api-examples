using System;
using System.Collections.Generic;
using System.IO;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Runtime.Serialization.Json;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;

namespace OpiCalc
{
    /// <summary>HTTP status and request information returned by the API.</summary>
    public sealed class OpiCalcException : Exception
    {
        public int Status { get; }
        public string RequestId { get; }
        public string RetryAfter { get; }
        internal OpiCalcException(int status, string requestId, string retryAfter)
            : base("OpiCalc returned HTTP " + status + ".")
        {
            Status = status;
            RequestId = requestId;
            RetryAfter = retryAfter;
        }
    }

    /// <summary>Server-side client for the OpiCalc Clinical and Drug API.</summary>
    public sealed class Client
    {
        private const string BaseUrl = "https://www.opicalc.com/api/v1";
        private static readonly HttpClient DefaultHttp = new HttpClient(new HttpClientHandler
        {
            AllowAutoRedirect = false
        }) { Timeout = TimeSpan.FromSeconds(15) };
        private readonly string key;
        private readonly HttpClient http;
        private readonly string baseUrl;
        private static readonly Regex Slug = new Regex("^[a-z0-9][a-z0-9-]*$", RegexOptions.CultureInvariant);

        public Client(string apiKey) : this(apiKey, DefaultHttp, BaseUrl) { }

        // Test assembly can supply a handler without changing the production endpoint.
        internal Client(string apiKey, HttpClient httpClient, string endpoint)
        {
            if (string.IsNullOrWhiteSpace(apiKey)) throw new ArgumentException("API key is required.", nameof(apiKey));
            key = apiKey.Trim();
            http = httpClient ?? throw new ArgumentNullException(nameof(httpClient));
            baseUrl = endpoint.TrimEnd('/');
        }

        private async Task<string> RequestAsync(HttpMethod method, string path, string body, CancellationToken cancellationToken)
        {
            using var request = new HttpRequestMessage(method, baseUrl + path);
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", key);
            request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
            if (body != null) request.Content = new StringContent(body, Encoding.UTF8, "application/json");
            using var response = await http.SendAsync(request, cancellationToken).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode)
            {
                string id = response.Headers.TryGetValues("X-Request-Id", out var ids) ? string.Join(",", ids) : "";
                string retry = response.Headers.RetryAfter?.ToString() ?? "";
                throw new OpiCalcException((int)response.StatusCode, id, retry);
            }
            return await response.Content.ReadAsStringAsync().ConfigureAwait(false);
        }

        public Task<string> SearchDrugsAsync(string query, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(query) || query.Trim().Length < 2)
                throw new ArgumentException("Search needs two characters.", nameof(query));
            return RequestAsync(HttpMethod.Get, "/drugs/search?q=" + Uri.EscapeDataString(query), null, cancellationToken);
        }

        public Task<string> DrugAsync(string slug, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrEmpty(slug) || slug.Length > 120 || !Slug.IsMatch(slug))
                throw new ArgumentException("Invalid drug slug.", nameof(slug));
            return RequestAsync(HttpMethod.Get, "/drugs/" + slug, null, cancellationToken);
        }

        public Task<string> InteractionAsync(string drug1, string drug2, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(drug1) || string.IsNullOrWhiteSpace(drug2))
                throw new ArgumentException("Two drug names are required.");
            return RequestAsync(HttpMethod.Get, "/drugs/interactions?drug1=" + Uri.EscapeDataString(drug1)
                + "&drug2=" + Uri.EscapeDataString(drug2), null, cancellationToken);
        }

        public Task<string> GuidelinesAsync(string query, string country = null, CancellationToken cancellationToken = default)
        {
            string path = "/guidelines?q=" + Uri.EscapeDataString(query ?? "");
            if (!string.IsNullOrEmpty(country)) path += "&country=" + Uri.EscapeDataString(country);
            return RequestAsync(HttpMethod.Get, path, null, cancellationToken);
        }

        private static string JsonScalar(object value)
        {
            if (value == null) return "null";
            if (!(value is string || value is bool || value is byte || value is short ||
                  value is int || value is long || value is float || value is double || value is decimal))
                throw new ArgumentException("Calculator inputs must be JSON scalar values.");
            if (value is double d && (double.IsNaN(d) || double.IsInfinity(d)) ||
                value is float f && (float.IsNaN(f) || float.IsInfinity(f)))
                throw new ArgumentException("Calculator inputs must be finite.");
            using var stream = new MemoryStream();
            new DataContractJsonSerializer(value.GetType()).WriteObject(stream, value);
            return Encoding.UTF8.GetString(stream.ToArray());
        }

        public Task<string> ComputeAsync(string calculator, Dictionary<string, object> inputs, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrEmpty(calculator) || !Slug.IsMatch(calculator) || inputs == null)
                throw new ArgumentException("A calculator ID and inputs are required.");
            var fields = new List<string>();
            foreach (var item in inputs)
                fields.Add(JsonScalar(item.Key) + ":" + JsonScalar(item.Value));
            string body = "{\"calculator\":" + JsonScalar(calculator) + ",\"inputs\":{" + string.Join(",", fields) + "}}";
            return RequestAsync(HttpMethod.Post, "/calculators/compute", body, cancellationToken);
        }
    }
}
