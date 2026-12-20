const DEFAULT_BASE_URL = 'https://www.opicalc.com/api/v1';
const PROTOCOL_VERSION = '2024-11-05';

export const TOOLS = [
  {
    name: 'search_drugs',
    description: 'Search structured clinical drug data by name.',
    inputSchema: {
      type: 'object',
      required: ['q'],
      properties: {
        q: { type: 'string', description: 'Drug name query (minimum 2 characters).' },
        limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Max results (default 10).' },
      },
    },
  },
  {
    name: 'get_structured_clinical_drug_data',
    description: 'Fetch structured clinical drug data by slug. Access depends on the API plan. Use fields to trim the response.',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Drug slug from search_drugs (e.g. "amoxicillin").' },
        fields: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of top-level drug data fields to return (e.g. ["dosing", "warnings"]).',
        },
      },
    },
  },
  {
    name: 'check_drug_interaction',
    description: 'Check whether two drugs have a documented pairwise interaction.',
    inputSchema: {
      type: 'object',
      required: ['drug1', 'drug2'],
      properties: {
        drug1: { type: 'string', description: 'First drug name.' },
        drug2: { type: 'string', description: 'Second drug name.' },
      },
    },
  },
  {
    name: 'get_interactions_for_drug',
    description: 'List documented interactions for a single drug.',
    inputSchema: {
      type: 'object',
      required: ['drug'],
      properties: {
        drug: { type: 'string', description: 'Drug name.' },
        limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Max interactions to return (default 10).' },
      },
    },
  },
  {
    name: 'screen_medication_list',
    description: 'Screen 2 to 20 drugs pairwise in a single request (Paid/Credits tier).',
    inputSchema: {
      type: 'object',
      required: ['drugs'],
      properties: {
        drugs: {
          type: 'array',
          minItems: 2,
          maxItems: 20,
          items: { type: 'string' },
          description: 'Array of 2 to 20 unique drug names.',
        },
      },
    },
  },
  {
    name: 'search_calculators',
    description: 'Search clinical calculator definitions by keyword or specialty.',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Search query.' },
        specialty: { type: 'string', description: 'Specialty slug (e.g. "nephrology", "cardiology").' },
        computable_only: { type: 'boolean', description: 'Only return calculators supported by compute_calculator.' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
        offset: { type: 'integer', minimum: 0 },
      },
    },
  },
  {
    name: 'get_calculator_schema',
    description: 'Get the required input fields, units, and citation for a computable clinical calculator.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string', description: 'Calculator ID (e.g. "egfr-ckd-epi-2021", "meld-na").' },
      },
    },
  },
  {
    name: 'compute_calculator',
    description: 'Compute a supported clinical calculator and return the result and reference information.',
    inputSchema: {
      type: 'object',
      required: ['calculator', 'inputs'],
      properties: {
        calculator: { type: 'string', description: 'Calculator ID from search_calculators(computable_only=true).' },
        inputs: { type: 'object', additionalProperties: true, description: 'Input parameters matching the calculator schema.' },
      },
    },
  },
  {
    name: 'search_clinical_guidelines',
    description: 'Search national and society clinical guidelines by disease, source, or country (Paid/Credits tier).',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Disease, title, or issuing body.' },
        country: { type: 'string', description: 'Country name or slug.' },
        limit: { type: 'integer', minimum: 1, maximum: 50 },
      },
    },
  },
  {
    name: 'compare_drug_data',
    description: 'Compare two structured drug records. Access depends on the API plan.',
    inputSchema: {
      type: 'object', required: ['drug1', 'drug2'],
      properties: {
        drug1: { type: 'string' }, drug2: { type: 'string' },
        fields: { type: 'string', description: 'Optional comma-separated drug data fields.' },
      },
    },
  },
  {
    name: 'convert_lab_units',
    description: 'Convert a laboratory value between supported units for an analyte.',
    inputSchema: {
      type: 'object', required: ['analyte', 'value', 'from', 'to'],
      properties: {
        analyte: { type: 'string' }, value: { type: 'number' },
        from: { type: 'string' }, to: { type: 'string' },
      },
    },
  },
  {
    name: 'get_clinical_guideline',
    description: 'Retrieve a structured guideline record by ID. Access depends on the API plan.',
    inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string' } } },
  },
];

export function createMcpServer({ apiKey = '', baseUrl = DEFAULT_BASE_URL, fetchImpl = globalThis.fetch } = {}) {
  const cleanBase = String(baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');

  async function apiCall(method, path, { query, body } = {}) {
    if (!apiKey) {
      throw new Error('OPICALC_API_KEY is not set. Create a free key at https://www.opicalc.com/developers.');
    }
    const url = new URL(`${cleanBase}${path}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
      }
    }
    const headers = { Accept: 'application/json', Authorization: `Bearer ${apiKey}` };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetchImpl(url.toString(), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      const code = data?.error?.code || 'api_error';
      throw new Error(`${code}: ${msg}`);
    }
    return data;
  }

  async function callTool(name, args = {}) {
    switch (name) {
      case 'search_drugs':
        return apiCall('GET', '/drugs/search', { query: { q: args.q, limit: args.limit } });
      // Keep the original tool name callable for existing MCP clients.
      case 'get_drug_monograph':
      case 'get_structured_clinical_drug_data':
        return apiCall('GET', `/drugs/${encodeURIComponent(args.slug)}`, {
          query: { fields: Array.isArray(args.fields) ? args.fields.join(',') : args.fields },
        });
      case 'check_drug_interaction':
        return apiCall('GET', '/drugs/interactions', { query: { drug1: args.drug1, drug2: args.drug2 } });
      case 'get_interactions_for_drug':
        return apiCall('GET', '/drugs/interactions', { query: { drug: args.drug, limit: args.limit } });
      case 'screen_medication_list':
        return apiCall('POST', '/drugs/interactions/batch', { body: { drugs: args.drugs } });
      case 'search_calculators':
        return apiCall('GET', '/calculators', {
          query: {
            q: args.q,
            specialty: args.specialty,
            computable_only: args.computable_only === true ? 'true' : undefined,
            limit: args.limit,
            offset: args.offset,
          },
        });
      case 'get_calculator_schema':
        return apiCall('GET', `/calculators/${encodeURIComponent(args.id)}`);
      case 'compute_calculator':
        return apiCall('POST', '/calculators/compute', {
          body: { calculator: args.calculator, inputs: args.inputs },
        });
      case 'search_clinical_guidelines':
        return apiCall('GET', '/guidelines', {
          query: { q: args.q, country: args.country, limit: args.limit },
        });
      case 'compare_drug_data':
        return apiCall('GET', '/drugs/compare', { query: { drug1: args.drug1, drug2: args.drug2, fields: args.fields } });
      case 'convert_lab_units':
        return apiCall('GET', '/labs/convert', { query: { analyte: args.analyte, value: args.value, from: args.from, to: args.to } });
      case 'get_clinical_guideline':
        return apiCall('GET', `/guidelines/${encodeURIComponent(args.id)}`);
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  async function handleMessage(msg) {
    if (!msg || typeof msg !== 'object') {
      return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
    }

    const { id, method, params } = msg;
    const isNotification = id === undefined || id === null;

    if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
      return null;
    }

    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: 'opicalc-mcp', version: '1.0.1' },
        },
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    }

    if (method === 'tools/call') {
      try {
        const result = await callTool(params?.name, params?.arguments || {});
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: err?.message || 'Tool execution failed' }],
          },
        };
      }
    }

    if (isNotification) return null;
    return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
  }

  return { handleMessage, callTool, tools: TOOLS };
}
