import { SMALL_SAMPLE_THRESHOLD } from '../../engine/statistics/summary';
import { DEFAULTS, LIMITS, SPEC_VERSION } from '../../shared/constants';
import { formatCentsGrouped } from '../../shared/money';
import { STRATEGIES, STRATEGY_IDS, type StrategyId } from '../../shared/strategies';
import { TARGET_IDS, TARGET_MULTIPLES } from '../../shared/targets';
import { STOP_LABELS } from '../results/charts/panelChart';
import { DECK_OPTIONS, PENETRATION_OPTIONS, SPLIT_HAND_OPTIONS } from '../experiment/ruleOptions';

// Text of the methodology page (plan Phase 10, task 3; spec 10.11). Every number that the app
// also uses (limits, defaults, strategy rules, rule options) is read from the code, so the page
// cannot drift from what the simulator does.

const count = new Intl.NumberFormat('en-AU');

export const METHODOLOGY_SPEC_VERSION = SPEC_VERSION;

export const DISCLAIMER =
  'No betting system changes the house edge. Every bet in blackjack has the same expected return per unit wagered whatever bets came before it, so a system can only change how results are spread: how often a simulation ends up, how far it can fall and how fast the bankroll is used. This simulator is for study only. It takes no real money and is not advice to gamble.';

export interface StrategyDescription {
  readonly id: StrategyId;
  readonly name: string;
  readonly version: string;
  readonly rule: string;
  readonly mainRisk: string;
}

/** Every registered strategy, in setup-screen order. Paroli's streak length is a setting. */
export function strategyDescriptions(): StrategyDescription[] {
  return STRATEGY_IDS.map((id) => {
    const info = STRATEGIES[id];
    return {
      id,
      name: info.name,
      version: info.version,
      rule: info.rule.replace(
        '{N}',
        `N (a setting from ${String(LIMITS.minParoliStreak)} to ${String(LIMITS.maxParoliStreak)}, default ${String(DEFAULTS.paroliStreakLength)})`,
      ),
      mainRisk: info.mainRisk,
    };
  });
}

export interface RuleRow {
  readonly setting: string;
  readonly defaultValue: string;
  readonly options: string;
}

export function ruleRows(): RuleRow[] {
  const minPenetration = PENETRATION_OPTIONS[0] ?? 0;
  const maxPenetration = PENETRATION_OPTIONS.at(-1) ?? 0;
  return [
    { setting: 'Decks', defaultValue: '6', options: DECK_OPTIONS.join(', ') },
    { setting: 'Soft 17', defaultValue: 'Dealer stands', options: 'Stands or hits' },
    { setting: 'Blackjack pays', defaultValue: '3:2', options: '3:2 or 6:5' },
    { setting: 'Double after split', defaultValue: 'Allowed', options: 'Allowed or not' },
    {
      setting: 'Doubling allowed on',
      defaultValue: 'Any first two cards',
      options: 'Any first two cards; hard 9–11; hard 10–11',
    },
    { setting: 'Late surrender', defaultValue: 'Off', options: 'On or off' },
    {
      setting: 'Maximum hands after splitting',
      defaultValue: '4',
      options: SPLIT_HAND_OPTIONS.join(', '),
    },
    {
      setting: 'Split aces',
      defaultValue: 'One card each, no re-split',
      options: 'Re-splitting aces can be allowed',
    },
    {
      setting: 'Shoe penetration (reshuffle point)',
      defaultValue: '75%',
      options: `${String(minPenetration)}–${String(maxPenetration)}% in steps of 5`,
    },
    {
      setting: 'Dealer hole card',
      defaultValue: 'American: dealer peeks with an ace or 10-value card up',
      options: 'Fixed',
    },
    { setting: 'Insurance and even money', defaultValue: 'Never taken', options: 'Fixed' },
  ];
}

export function targetList(): string {
  return TARGET_IDS.map((id) => TARGET_MULTIPLES[id].label).join(', ');
}

export function stopReasonRows(): { readonly label: string; readonly meaning: string }[] {
  return [
    {
      label: STOP_LABELS.target_reached,
      meaning: 'Net profit reached the selected target.',
    },
    {
      label: STOP_LABELS.bust,
      meaning:
        'The bankroll cannot cover the next bet the system requires. Money may be left, but less than that bet.',
    },
    {
      label: STOP_LABELS.blocked_table_max,
      meaning: 'The next bet the system requires is above the table maximum.',
    },
    { label: STOP_LABELS.round_limit, meaning: 'The strategy played the full number of rounds.' },
  ];
}

export function limitRows(): { readonly limit: string; readonly value: string }[] {
  return [
    { limit: 'Simulations per experiment', value: count.format(LIMITS.maxSimulations) },
    { limit: 'Rounds per simulation', value: count.format(LIMITS.maxRoundLimit) },
    {
      limit: 'Total rounds (simulations × strategies × rounds)',
      value: `about ${count.format(LIMITS.totalRoundsBudget)}`,
    },
    { limit: 'Simulations drawn side by side', value: String(LIMITS.maxDisplayedSimulations) },
    { limit: 'Round checkpoints', value: String(LIMITS.maxCheckpoints) },
    { limit: 'Background workers', value: `1 to ${String(LIMITS.maxWorkers)}` },
  ];
}

export const DEFAULTS_TEXT = `Defaults: bankroll ${formatCentsGrouped(DEFAULTS.startingBankroll)}, table minimum and base bet ${formatCentsGrouped(DEFAULTS.tableMinimum)}, no table maximum, ${count.format(DEFAULTS.simulations)} simulations of up to ${count.format(DEFAULTS.roundLimit)} rounds, amounts in AUD.`;

export const SMALL_SAMPLE_TEXT = `With fewer than ${String(SMALL_SAMPLE_THRESHOLD)} finished simulations the results carry a small-sample warning.`;
