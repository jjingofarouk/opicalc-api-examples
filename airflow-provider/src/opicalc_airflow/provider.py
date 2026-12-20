def get_provider_info():
    return {
        "package-name": "opicalc-airflow-provider",
        "name": "OpiCalc",
        "description": "Access OpiCalc API health, usage and drug search.",
        "versions": ["1.0.0"],
        "integrations": [{
            "integration-name": "OpiCalc",
            "external-doc-url": "https://www.opicalc.com/developers/docs",
            "tags": ["healthcare", "api"],
        }],
        "connection-types": [{
            "connection-type": "opicalc",
            "hook-class-name": "opicalc_airflow.hooks.OpiCalcHook",
        }],
        "operators": [{
            "integration-name": "OpiCalc",
            "python-modules": ["opicalc_airflow.operators"],
        }],
    }
