// Server-side tool definitions for an OpenAI-compatible function-calling client.
// Keep the API key in your server environment. Never pass it to the model.
const string = (description, minLength = 1, maxLength = 100) => ({
  type: 'string', description, minLength, maxLength,
});

function tool(name, description, properties) {
  return {
    type: 'function',
    function: {
      name, description, strict: true,
      parameters: {
        type: 'object', properties, required: Object.keys(properties), additionalProperties: false,
      },
    },
  };
}

export const clinicalReferenceTools = [
  tool('search_drug_reference', 'Find drug names and slugs in the OpiCalc reference catalog.', {
    query: string('Drug name to search for.', 2),
  }),
  tool('read_drug_reference', 'Read a structured drug reference by its returned slug. Requires an eligible plan.', {
    slug: string('Slug returned by search_drug_reference.', 1, 120),
  }),
  tool('lookup_medication_interaction', 'Look for a reference match for a drug pair. No match does not establish safety.', {
    drug1: string('First drug name.'), drug2: string('Second drug name.'),
  }),
];

const fields = new Map([
  ['search_drug_reference', ['query']],
  ['read_drug_reference', ['slug']],
  ['lookup_medication_interaction', ['drug1', 'drug2']],
]);

export async function executeClinicalReferenceTool(name, args, { apiKey, fetchImpl = fetch } = {}) {
  const required = fields.get(name);
  if (!required || !args || typeof args !== 'object' || Array.isArray(args) ||
      Object.keys(args).some(key => !required.includes(key))) throw new Error('Invalid tool call.');
  const values = {};
  for (const key of required) {
    if (typeof args[key] !== 'string' || !args[key].trim() || args[key].length > (key === 'slug' ? 120 : 100)) {
      throw new Error('Invalid tool arguments.');
    }
    values[key] = args[key].trim();
  }
  if (name === 'search_drug_reference' && values.query.length < 2) throw new Error('Search needs two characters.');
  if (name === 'read_drug_reference' && !/^[a-z0-9][a-z0-9-]*$/.test(values.slug)) {
    throw new Error('Invalid drug slug.');
  }
  if (typeof apiKey !== 'string' || !apiKey.trim()) throw new Error('An OpiCalc API key is required.');
  const url = new URL('https://www.opicalc.com/api/v1/drugs/');
  if (name === 'search_drug_reference') {
    url.pathname += 'search';
    url.searchParams.set('q', values.query);
  } else if (name === 'read_drug_reference') {
    url.pathname += values.slug;
  } else {
    url.pathname += 'interactions';
    url.searchParams.set('drug1', values.drug1);
    url.searchParams.set('drug2', values.drug2);
  }
  const response = await fetchImpl(url, {
    headers: { Authorization: 'Bearer ' + apiKey.trim(), Accept: 'application/json' },
    redirect: 'error', signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('OpiCalc request failed (HTTP ' + response.status + ').');
  const data = await response.json();
  return name === 'lookup_medication_interaction'
    ? { data, limitation: 'A missing match does not establish that a drug combination is safe.' }
    : { data };
}
