# Publishing the Python integrations

The GitHub Actions workflow `publish-python-integrations.yml` builds one selected package per manual run. It uses PyPI Trusted Publishing and requires no stored PyPI password.

For each new project, configure a pending publisher in your PyPI account. For an existing project, add a publisher in its publishing settings. Use these values.

- Owner: `jjingofarouk`
- Repository: `opicalc-api-examples`
- Workflow: `publish-python-integrations.yml`
- Environment: `pypi`
- Projects: `langchain-opicalc`, `llama-index-tools-opicalc`, `opicalc-airflow-provider`

Create the GitHub environment `pypi` and configure any desired protection rules. Then run the workflow from the Actions tab on main, selecting one package at a time. Confirm the project and version on PyPI after each run. A version already published cannot be overwritten.

See [PyPI Trusted Publishing](https://docs.pypi.org/trusted-publishers/) and [GitHub setup](https://docs.pypi.org/trusted-publishers/using-a-publisher/).
