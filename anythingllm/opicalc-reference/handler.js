'use strict';

module.exports.runtime = {
  handler: async function ({ resource, query } = {}) {
    try {
      const key = this.runtimeArgs?.OPICALC_API_KEY;
      if (!key) return 'OpiCalc configuration error: add an API key in the skill settings.';
      const paths = { drugs: '/drugs/search', guidelines: '/guidelines' };
      if (!Object.hasOwn(paths, resource)) return 'OpiCalc error: resource must be drugs or guidelines.';
      if (typeof query !== 'string' || !query.trim() || query.length > 120)
        return 'OpiCalc error: provide a short, non-identifying reference query.';
      const url = new URL('https://www.opicalc.com/api/v1' + paths[resource]);
      url.searchParams.set('q', query.trim());
      const response = await fetch(url, {
        headers: { 'X-API-Key': key, 'User-Agent': 'OpiCalc-AnythingLLM/1.0.0' },
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) return 'OpiCalc returned HTTP ' + response.status + '. Check the key and plan.';
      return JSON.stringify({ resource, results: await response.json() });
    } catch {
      return 'OpiCalc request failed. Check connectivity and skill configuration.';
    }
  },
};
