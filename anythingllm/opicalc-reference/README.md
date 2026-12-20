# OpiCalc Reference for AnythingLLM

A custom agent skill for read-only drug and guideline reference searches.

Copy the `opicalc-reference` directory into `plugins/agent-skills` under your AnythingLLM storage directory. Reload the interface, enable the skill in Agent Skills, and enter a scoped OpiCalc key in its settings. Configure access for the intended workspace. Use reference topics only and keep patient identifiers out of queries. Results depend on your API plan. Review source guidance before clinical use.

Try asking the agent to find drug references for amoxicillin or guidelines on hypertension. See [API documentation](https://www.opicalc.com/developers/docs) and [data handling](https://www.opicalc.com/developers/data-handling).

The source includes mocked handler tests. Installation in a running AnythingLLM instance and authenticated API requests still require verification.
