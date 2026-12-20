import { createOpiCalcTools } from './tools.mjs';

if (!process.env.OPICALC_API_KEY) {
  console.error('Set OPICALC_API_KEY in the server environment.');
  process.exitCode = 1;
} else {
  const tools = createOpiCalcTools({ apiKey: process.env.OPICALC_API_KEY });
  console.log(await tools.searchDrugReference.execute({ query: 'amoxicillin' }));
}
