import { tool } from 'ai';
import { z } from 'zod';
import { OpiCalc } from '@opicalc/opicalc';

// Create this on the server. The key is never included in tool inputs.
export function createOpiCalcTools({ apiKey, client } = {}) {
  if (!client && !apiKey?.trim()) throw new Error('OPICALC_API_KEY is required.');
  const api = client ?? new OpiCalc({ apiKey: apiKey.trim() });
  const drugName = z.string().trim().min(2).max(100);
  return {
    searchDrugReference: tool({
      description: 'Search the structured clinical drug catalog by drug name.',
      inputSchema: z.object({ query: drugName }),
      execute: async ({ query }) => api.drugs.search(query, { limit: 5 }),
    }),
    lookupDrugInteraction: tool({
      description: 'Look up a drug pair. No match does not establish that a combination is safe.',
      inputSchema: z.object({ drug1: drugName, drug2: drugName }),
      execute: async ({ drug1, drug2 }) => ({
        reference: await api.interactions.check(drug1, drug2),
        limitation: 'A missing match does not establish safety.',
      }),
    }),
    searchClinicalGuidelines: tool({
      description: 'Search clinical guidelines on an explicitly named topic. Requires eligible API access.',
      inputSchema: z.object({ query: z.string().trim().min(2).max(100) }),
      execute: async ({ query }) => api.guidelines.search({ q: query, limit: 5 }),
    }),
  };
}
