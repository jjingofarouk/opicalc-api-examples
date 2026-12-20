import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { OpiCalc } from '@opicalc/opicalc';

// Instantiate on the server. Credentials never appear in a tool schema.
export function createOpiCalcTools({ apiKey, client } = {}) {
  if (!client && !apiKey?.trim()) throw new Error('OPICALC_API_KEY is required.');
  const api = client ?? new OpiCalc({ apiKey: apiKey.trim() });
  const name = z.string().trim().min(2).max(100);
  return {
    searchDrugReference: createTool({
      id: 'opicalc-search-drug-reference',
      description: 'Search the structured clinical drug catalog by name.',
      inputSchema: z.object({ query: name }),
      execute: async ({ query }) => api.drugs.search(query, { limit: 5 }),
    }),
    lookupDrugInteraction: createTool({
      id: 'opicalc-lookup-drug-interaction',
      description: 'Look up a recorded drug interaction. No match does not establish safety.',
      inputSchema: z.object({ drug1: name, drug2: name }),
      execute: async ({ drug1, drug2 }) => ({
        reference: await api.interactions.check(drug1, drug2),
        limitation: 'A missing match does not establish safety.',
      }),
    }),
    searchClinicalGuidelines: createTool({
      id: 'opicalc-search-clinical-guidelines',
      description: 'Search clinical guidelines on a named topic. Requires eligible API access.',
      inputSchema: z.object({ query: name }),
      execute: async ({ query }) => api.guidelines.search({ q: query, limit: 5 }),
    }),
  };
}
