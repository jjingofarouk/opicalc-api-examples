# OpiCalc Ruby SDK

Server-side Ruby client for structured clinical drug data, interaction lookup, supported calculations and guideline search. Requires Ruby 2.6 or later and an OpiCalc API key.

## Install from source

From this directory, run `gem build opicalc.gemspec`, then `gem install --local opicalc-1.0.0.gem`. The gem can also be installed from the GitHub release asset when available.

Create a sandbox key in the [developer portal](https://www.opicalc.com/developers?utm_source=ruby_sdk&utm_medium=package_referral&utm_campaign=ruby_sdk#dashboard) and set `OPICALC_API_KEY` in your server environment.

```ruby
require 'opicalc'

api = OpiCalc::Client.new(api_key: ENV.fetch('OPICALC_API_KEY'))
puts api.search_drugs('amoxicillin')
puts api.interaction('warfarin', 'aspirin')
puts api.compute('egfr-ckd-epi-2021', {
  creatinine_mg_dl: 1.2, age_years: 58, sex: 'female'
})
```

Full drug records, batch interaction screening and guidelines require an eligible plan or credits. Other methods include `drug(slug, fields:)`, `screen_interactions(drugs)`, `guidelines(query:, country:)` and `usage`.

Handle `OpiCalc::APIError` using its `status`, `code`, `request_id` and `retry_after` fields. Requests use a fixed HTTPS host and do not follow redirects. Keep keys on the server and use synthetic inputs for testing. A missing interaction match does not establish clinical safety. Review results independently before clinical use.

## Tests

Run `ruby test/client_test.rb` from this directory. Tests use a fake HTTP response and do not require an API key.

The client code is MIT licensed. API access and data are subject to OpiCalc service terms. See https://www.opicalc.com/developers/docs and contact hello@opicalc.com for support.
