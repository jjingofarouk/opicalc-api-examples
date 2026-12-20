const { version, dependencies } = require('./package.json');
const BASE = 'https://www.opicalc.com/api/v1';

async function get(z, bundle, path, params = {}) {
  const response = await z.request({
    url: BASE + path,
    params,
    headers: { Authorization: 'Bearer ' + bundle.authData.apiKey, Accept: 'application/json' },
    redirect: 'error',
  });
  response.throwForStatus();
  return response.json;
}

const authentication = {
  type: 'custom',
  fields: [{ key: 'apiKey', label: 'OpiCalc API Key', type: 'password', required: true,
    helpText: 'Create a key at https://www.opicalc.com/developers.' }],
  test: (z, bundle) => get(z, bundle, '/usage'),
  connectionLabel: 'OpiCalc {{json.plan_label}}',
};

const drugSearch = {
  key: 'drugReference',
  noun: 'Drug Reference',
  display: { label: 'Find Drug References', description: 'Find structured drug reference entries by name.' },
  operation: {
    inputFields: [{ key: 'query', label: 'Drug Name', type: 'string', required: true,
      helpText: 'Enter a reference term only. Do not include patient information.' }],
    perform: async (z, bundle) => {
      const data = await get(z, bundle, '/drugs/search', { q: bundle.inputData.query, limit: 10 });
      return (data.data || []).map(item => ({ id: item.slug, ...item }));
    },
    sample: { id: 'amoxicillin', name: 'Amoxicillin', slug: 'amoxicillin' },
    outputFields: [{ key: 'id', label: 'Reference ID' }, { key: 'name', label: 'Drug Name' },
      { key: 'slug', label: 'Slug' }, { key: 'web_url', label: 'Reference URL' }],
  },
};

const interactionLookup = {
  key: 'interactionLookup',
  noun: 'Interaction Reference',
  display: { label: 'Look Up Drug Interaction', description: 'Retrieve the reference match for two drug names.' },
  operation: {
    inputFields: [
      { key: 'drug1', label: 'First Drug', type: 'string', required: true },
      { key: 'drug2', label: 'Second Drug', type: 'string', required: true },
    ],
    perform: async (z, bundle) => {
      const { drug1, drug2 } = bundle.inputData;
      const data = await get(z, bundle, '/drugs/interactions', { drug1, drug2 });
      return { id: [drug1, drug2].sort().join('|'), ...data };
    },
    sample: { id: 'aspirin|warfarin', drug1: 'warfarin', drug2: 'aspirin', has_interaction: false },
    outputFields: [{ key: 'id', label: 'Lookup ID' }, { key: 'drug1', label: 'First Drug' },
      { key: 'drug2', label: 'Second Drug' }, { key: 'has_interaction', label: 'Reference Match', type: 'boolean' }],
  },
};

module.exports = {
  version,
  platformVersion: dependencies['zapier-platform-core'],
  authentication,
  flags: { cleanInputData: false },
  searches: { [drugSearch.key]: drugSearch },
  creates: { [interactionLookup.key]: interactionLookup },
};
