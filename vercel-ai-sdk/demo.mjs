import { generateText, isStepCount } from 'ai';
import { createOpiCalcTools } from './tools.mjs';

if (!process.env.OPICALC_API_KEY || !process.env.AI_GATEWAY_API_KEY || !process.env.OPICALC_MODEL) {
  console.error('Set OPICALC_API_KEY, AI_GATEWAY_API_KEY and OPICALC_MODEL on the server.');
  process.exitCode = 1;
} else {
  const result = await generateText({
    model: process.env.OPICALC_MODEL,
    tools: createOpiCalcTools({ apiKey: process.env.OPICALC_API_KEY }),
    stopWhen: isStepCount(3),
    system: 'Use reference tools for lookup. State limitations and avoid individualized treatment advice.',
    prompt: 'Look up the reference interaction between warfarin and aspirin.',
  });
  console.log(result.text);
}
