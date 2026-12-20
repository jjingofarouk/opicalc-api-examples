# OpiCalc .NET SDK

A .NET Standard 2.1 HTTP client for drug reference search, interaction lookup, guideline search and supported clinical calculations. Responses are JSON strings so applications can use their preferred serializer.

```csharp
using OpiCalc;

var client = new Client(Environment.GetEnvironmentVariable("OPICALC_API_KEY"));
string results = await client.SearchDrugsAsync("amoxicillin");
```

The GitHub release contains a NuGet package that can be installed from a local package directory with `dotnet add package OpiCalc.Client --version 1.0.0 --source <directory>`.

Build the source with `dotnet build OpiCalc.Client/OpiCalc.Client.csproj`. Run the local HTTP-handler checks with `dotnet run --project tests`.

The package can be built with `dotnet pack OpiCalc.Client`. NuGet.org publication requires a publisher account and API key. The [developer portal](https://www.opicalc.com/developers?utm_source=dotnet_sdk&utm_medium=package_referral&utm_campaign=dotnet_sdk#dashboard) provides sandbox access.

Keep keys on the server. Some endpoints require a paid plan. A missing interaction match does not establish safety. Use synthetic inputs for evaluation and review the [API documentation](https://www.opicalc.com/developers/docs) and [data handling](https://www.opicalc.com/developers/data-handling) before integration.
