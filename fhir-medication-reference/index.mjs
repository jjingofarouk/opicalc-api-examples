// Map only explicitly approved medication codes. Never forward FHIR resources.
export function medicationNames(bundle, approvedCodes) {
  if (bundle?.resourceType !== 'Bundle' || !Array.isArray(bundle.entry)) {
    throw new Error('Expected a FHIR Bundle with entries.');
  }
  if (!(approvedCodes instanceof Map)) throw new Error('Provide an approved code mapping.');
  const names = new Set();
  let unmapped = 0;
  for (const entry of bundle.entry) {
    const resource = entry?.resource;
    if (resource?.resourceType !== 'MedicationRequest') continue;
    const codings = resource.medicationCodeableConcept?.coding;
    const coding = Array.isArray(codings) && codings.find(c =>
      typeof c?.system === 'string' && typeof c?.code === 'string' &&
      approvedCodes.has(c.system + '|' + c.code));
    const name = coding && approvedCodes.get(coding.system + '|' + coding.code);
    if (typeof name !== 'string' || !/^[a-zA-Z][a-zA-Z0-9 -]{0,79}$/.test(name)) {
      unmapped++;
      continue;
    }
    names.add(name.toLowerCase());
  }
  if (names.size > 20) throw new Error('At most 20 distinct medications can be screened.');
  return { drugs: [...names], unmapped };
}

export async function lookupInteractions(bundle, approvedCodes, apiKey, fetchImpl = fetch) {
  const { drugs, unmapped } = medicationNames(bundle, approvedCodes);
  if (drugs.length < 2) throw new Error('At least two mapped medications are required.');
  if (!apiKey) throw new Error('Set OPICALC_API_KEY to an eligible API key.');
  const response = await fetchImpl('https://www.opicalc.com/api/v1/drugs/interactions/batch', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ drugs }),
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.message || 'API returned HTTP ' + response.status);
  return { data, unmapped, limitation: 'Review mappings and reference results. Missing matches do not establish safety.' };
}
