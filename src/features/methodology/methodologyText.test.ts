import { describe, expect, it } from 'vitest';
import { SMALL_SAMPLE_THRESHOLD } from '../../engine/statistics/summary';
import { LIMITS, SPEC_VERSION } from '../../shared/constants';
import { STRATEGIES, STRATEGY_IDS } from '../../shared/strategies';
import { DECK_OPTIONS } from '../experiment/ruleOptions';
import {
  DEFAULTS_TEXT,
  DISCLAIMER,
  METHODOLOGY_SPEC_VERSION,
  SMALL_SAMPLE_TEXT,
  limitRows,
  ruleRows,
  stopReasonRows,
  strategyDescriptions,
  targetList,
} from './methodologyText';

// Spec 10.11: the methodology page states every strategy's exact rule and version, the rules and
// limits in use, and the disclaimer. Its numbers come from the code, and these tests keep it so.

describe('methodology page text', () => {
  it('describes every registered strategy with its version, rule and main risk', () => {
    const descriptions = strategyDescriptions();
    expect(descriptions.map((entry) => entry.id)).toEqual([...STRATEGY_IDS]);
    for (const entry of descriptions) {
      expect(entry.version).toBe(STRATEGIES[entry.id].version);
      expect(entry.rule.length).toBeGreaterThan(40);
      expect(entry.rule).not.toContain('{N}');
      expect(entry.mainRisk.length).toBeGreaterThan(40);
    }
  });

  it('explains the Paroli streak setting with its range and default', () => {
    const paroli = strategyDescriptions().find((entry) => entry.id === 'paroli-classic');
    expect(paroli?.rule).toContain(
      `N (a setting from ${String(LIMITS.minParoliStreak)} to ${String(LIMITS.maxParoliStreak)}, default 3)`,
    );
  });

  it('lists every deck option and the fixed peek and insurance rules', () => {
    const rows = ruleRows();
    expect(rows.find((row) => row.setting === 'Decks')?.options).toBe(DECK_OPTIONS.join(', '));
    expect(rows.find((row) => row.setting === 'Shoe penetration (reshuffle point)')?.options).toBe(
      '50–90% in steps of 5',
    );
    expect(rows.find((row) => row.setting === 'Insurance and even money')?.defaultValue).toBe(
      'Never taken',
    );
  });

  it('states the limits the app enforces', () => {
    expect(limitRows().map((row) => row.value)).toEqual([
      '50,000',
      '10,000',
      'about 100,000,000',
      String(LIMITS.maxDisplayedSimulations),
      String(LIMITS.maxCheckpoints),
      `1 to ${String(LIMITS.maxWorkers)}`,
    ]);
  });

  it('names all four stop reasons and all four targets', () => {
    expect(stopReasonRows()).toHaveLength(4);
    expect(targetList()).toBe('0.5x, 1x, 2x, 2.5x');
  });

  it('states the defaults, sample warning, spec version and disclaimer', () => {
    expect(DEFAULTS_TEXT).toContain('bankroll 500.00');
    expect(DEFAULTS_TEXT).toContain('base bet 20.00');
    expect(SMALL_SAMPLE_TEXT).toContain(String(SMALL_SAMPLE_THRESHOLD));
    expect(METHODOLOGY_SPEC_VERSION).toBe(SPEC_VERSION);
    expect(DISCLAIMER).toContain('No betting system changes the house edge');
  });

  it('never presents a system as winning or beating the house', () => {
    const text = [
      DISCLAIMER,
      ...strategyDescriptions().flatMap((entry) => [entry.rule, entry.mainRisk]),
    ]
      .join(' ')
      .toLowerCase();
    for (const claim of [
      'guarantee',
      'beats the',
      'beat the casino',
      'winning system',
      'sure win',
    ]) {
      expect(text).not.toContain(claim);
    }
  });
});
