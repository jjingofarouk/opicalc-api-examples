# Registry publishing

The manual workflows in `.github/workflows/` prepare trusted publishing for the SDKs in this repository. They do not publish on ordinary commits. Configure the matching publisher in each registry and create the GitHub environment `registry-publish` before running a workflow.

## RubyGems

Create a pending trusted publisher for gem `opicalc` with repository `jjingofarouk/opicalc-api-examples`, workflow `publish-ruby.yml` and environment `registry-publish`. Set the repository variable `RUBYGEMS_OWNER_ID` to the RubyGems account ID shown on the pending publisher page. Run the workflow manually. See [RubyGems guidance](https://guides.rubygems.org/trusted-publishing/).

## NuGet

Configure a trusted publishing policy for `OpiCalc.Client` with owner `jjingofarouk`, repository `opicalc-api-examples`, workflow `publish-nuget.yml` and environment `registry-publish`. Set repository variable `NUGET_USER` to the NuGet profile username. Run the workflow manually. See [NuGet guidance](https://learn.microsoft.com/en-us/nuget/nuget-org/trusted-publishing).

## crates.io

The first release requires an authenticated manual `cargo publish` from `rust-sdk`. Verify ownership of the name and run `cargo publish --dry-run` first. Once published, configure trusted publishing for `jjingofarouk/opicalc-api-examples`, `publish-rust.yml` and environment `registry-publish`. Subsequent versions can use the manual workflow. See [Cargo publishing](https://doc.rust-lang.org/cargo/reference/publishing.html).

## pub.dev

Publish the first version from `dart-sdk` using `dart pub publish` with the intended Google account. After the package exists, configure automated publishing in the package admin page if desired. Automated releases require a matching Git tag and workflow. See [Dart publishing](https://dart.dev/tools/pub/automated-publishing).

Check each registry after publishing. GitHub Actions may be unavailable while the account billing lock remains in place.
