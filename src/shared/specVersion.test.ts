import { describe, expect, it } from 'vitest';
import { SPEC_VERSION } from './constants';
import {
  RESULT_COMPATIBLE_SPEC_VERSIONS,
  isResultCompatibleSpecVersion,
  withCurrentSpecVersion,
} from './specVersion';

describe('result-compatible spec versions', () => {
  it('always includes the current version', () => {
    expect(RESULT_COMPATIBLE_SPEC_VERSIONS).toContain(SPEC_VERSION);
  });

  it.each([
    { version: '2.9', expected: true },
    { version: SPEC_VERSION, expected: true },
    { version: '2.8', expected: false },
    { version: '2.0', expected: false },
    { version: '3.0', expected: false },
    { version: 2.9, expected: false },
    { version: undefined, expected: false },
  ])('$version → $expected', ({ version, expected }) => {
    expect(isResultCompatibleSpecVersion(version)).toBe(expected);
  });

  it('re-stamps a compatible version and keeps every other field', () => {
    const data = { specVersion: '2.9', simulations: 10, rules: { decks: 6 } };
    expect(withCurrentSpecVersion(data)).toEqual({ ...data, specVersion: SPEC_VERSION });
    expect(data.specVersion).toBe('2.9');
  });

  it.each([
    { name: 'an incompatible version', data: { specVersion: '2.8', simulations: 10 } },
    { name: 'no version', data: { simulations: 10 } },
    { name: 'an array', data: [1, 2] },
    { name: 'null', data: null },
    { name: 'a string', data: '2.9' },
  ])('leaves $name unchanged', ({ data }) => {
    expect(withCurrentSpecVersion(data)).toBe(data);
  });
});
