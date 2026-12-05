import { SPEC_VERSION } from './constants';

// Spec 9 (2.10): earlier spec versions whose configurations give exactly the same results as
// the current one. Files and saved experiments from these versions are accepted and re-stamped
// with the current version; any other version is refused, because its run would not be
// reproduced exactly. Add a version here only when its changelog entry says "No change to any
// simulated result" for every version after it.
export const RESULT_COMPATIBLE_SPEC_VERSIONS: readonly string[] = ['2.9', SPEC_VERSION];

export function isResultCompatibleSpecVersion(version: unknown): boolean {
  return typeof version === 'string' && RESULT_COMPATIBLE_SPEC_VERSIONS.includes(version);
}

/**
 * Returns the input with a compatible `specVersion` replaced by the current one, so the strict
 * schema accepts it. Anything else is returned unchanged for the schema to judge.
 */
export function withCurrentSpecVersion(data: unknown): unknown {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return data;
  if (!('specVersion' in data) || !isResultCompatibleSpecVersion(data.specVersion)) return data;
  return { ...data, specVersion: SPEC_VERSION };
}
