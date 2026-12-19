import { lookupInteractions } from './index.mjs';

// Deliberately synthetic codes and records. Replace the mapping only after review.
const codes = new Map([
  ['urn:opicalc:example|A', 'aspirin'],
  ['urn:opicalc:example|W', 'warfarin'],
]);
const bundle = {
  resourceType: 'Bundle',
  type: 'collection',
  entry: ['A', 'W'].map(code => ({
    resource: {
      resourceType: 'MedicationRequest',
      medicationCodeableConcept: { coding: [{ system: 'urn:opicalc:example', code }] },
    },
  })),
};

try {
  console.log(JSON.stringify(await lookupInteractions(bundle, codes, process.env.OPICALC_API_KEY), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
