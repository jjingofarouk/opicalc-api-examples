# OpiCalc tools for agent frameworks

These server-side tools expose drug-reference search, recorded interaction lookup and guideline search to AutoGen, Agno and Strands. The shared client also provides supported score computation for application code. The examples use the hosted OpiCalc API and require an account and API key.

## AutoGen

Install `autogen-core`, set `OPICALC_API_KEY` in your server environment, and import `get_tools` from `autogen_tools`. Pass `get_tools()` to the tools argument of an AutoGen AssistantAgent.

Keep these files together on the Python import path. Do not send patient identifiers or expose the key to a browser or model prompt. API access depends on the plan. Verify clinical outputs independently before patient care. An absent interaction match does not establish safety.

Run the mocked client tests with `python -m unittest test_reference.py`. Framework tests require the respective packages and run without an LLM or live API key.

[Developer documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=agent_framework_tools)

## Agno

Install `agno` and pass `agno_tools.get_tools()` to an Agno Agent's `tools` argument. Agno accepts ordinary typed Python functions.

## Strands Agents

Install `strands-agents` and pass `strands_tools.get_tools()` to the Strands Agent's `tools` argument. These wrappers use the framework's tool decorator.

Set the key in the server environment for either framework. No model provider is required to run the mocked tests.
