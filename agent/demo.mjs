import { executeClinicalReferenceTool } from './clinical-agent-tools.mjs';

if (!process.env.OPICALC_API_KEY) {
  console.error('Set OPICALC_API_KEY to your sandbox key.');
  process.exitCode = 1;
} else {
  try {
    const result = await executeClinicalReferenceTool('search_drug_reference', { query: 'aspirin' }, {
      apiKey: process.env.OPICALC_API_KEY,
    });
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
