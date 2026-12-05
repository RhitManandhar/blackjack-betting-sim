import type { ReactNode } from 'react';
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

// How the simulator works (plan Phase 10, task 3; spec 10.11): the rules in use, the exact
// strategy definitions, how results should be read and their limits, and the disclaimer.

const CARD =
  'rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900';
const MUTED = 'text-slate-600 dark:text-slate-400';
const TH = 'border-b border-slate-200 px-2 py-1.5 text-left font-medium dark:border-slate-700';
const TD = 'border-b border-slate-100 px-2 py-1.5 align-top dark:border-slate-800';

function Section({
  id,
  title,
  children,
}: {
  readonly id: string;
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={CARD}>
      <h3 id={id} className="text-base font-semibold">
        {title}
      </h3>
      <div className="mt-2 space-y-2 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

function Table({
  caption,
  headings,
  rows,
}: {
  readonly caption: string;
  readonly headings: readonly string[];
  readonly rows: readonly (readonly string[])[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className={TH}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className={`${TD} font-normal`}>
                    {cell}
                  </th>
                ) : (
                  <td key={index} className={TD}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MethodologyPage({ onBack }: { readonly onBack: () => void }) {
  return (
    <article aria-labelledby="methodology-title" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="methodology-title" className="text-lg font-semibold">
            How the simulator works
          </h2>
          <p className={`mt-1 text-sm ${MUTED}`}>
            Specification version {METHODOLOGY_SPEC_VERSION}. Exports record the same version.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700"
        >
          Back to the simulator
        </button>
      </div>

      <p
        role="note"
        className="rounded-lg bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 dark:bg-amber-950 dark:text-amber-200"
      >
        <strong className="font-semibold">The house edge does not change.</strong> {DISCLAIMER}
      </p>

      <Section id="method-what" title="What a run does">
        <p>
          A run is a Monte Carlo experiment. It plays many <em>simulations</em>. In each one, every
          selected betting system starts from the same bankroll and plays its own shoe, shuffled
          from the same seed, so the systems face the same cards for as long as their decisions stay
          the same. A system's decisions change only when it cannot afford a double or split that
          another can. The systems never affect each other.
        </p>
        <p>
          The player always uses perfect basic strategy for the selected rules. A betting system
          chooses only the size of the next starting bet; it never changes how a hand is played. A
          system moves once per round, judged by the round's net result: above zero is a win, below
          zero a loss and exactly zero a push. That holds for blackjacks, doubles, splits and
          surrender alike.
        </p>
        <p>
          Every simulation, and every system within it, is seeded from the experiment seed, so the
          same settings and seed always give the same results, whatever the number of workers. The
          seed is saved with every export.
        </p>
        <p className={MUTED}>{DEFAULTS_TEXT}</p>
      </Section>

      <Section id="method-rules" title="Table rules">
        <p>
          The rules in use are always listed on the setup screen and in every export. These are the
          options and their defaults.
        </p>
        <Table
          caption="Table rule options"
          headings={['Setting', 'Default', 'Options']}
          rows={ruleRows().map((row) => [row.setting, row.defaultValue, row.options])}
        />
        <p>
          The cards come from a real shoe, dealt without replacement and reshuffled when the cut
          card is reached. A blackjack paying 3:2 or 6:5 on an odd bet is rounded down to the cent,
          by a fixed and tested rule. All money is counted in whole cents.
        </p>
        <p>
          Basic strategy is not copied from a chart. For every rule set, an exact expected-value
          solver builds the decision tables, which are then checked against published charts. When
          the bankroll cannot cover a double or split that basic strategy calls for, the player
          takes the best remaining action, and the result counts it as an unavailable action.
        </p>
      </Section>

      <Section id="method-strategies" title="Betting systems">
        <p>
          Bets are counted in units of the starting bet, which defaults to the table minimum and is
          never below it. Each system has a version identifier that is saved with every result.
        </p>
        <ul className="space-y-3">
          {strategyDescriptions().map((strategy) => (
            <li key={strategy.id}>
              <p>
                <strong className="font-semibold">{strategy.name}</strong>{' '}
                <code className={`text-xs ${MUTED}`}>{strategy.version}</code>
              </p>
              <p>{strategy.rule}</p>
              <p className={MUTED}>Main risk: {strategy.mainRisk}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="method-stopping" title="Targets and stopping">
        <p>
          Profit targets are multiples of the starting bankroll ({targetList()}) and measure net
          profit. With no target, systems play until the round limit or until they stop. With a
          single target, a system stops on reaching it. When comparing all four targets, each system
          plays on to the largest, and the round where it first reached each target is recorded.
          Profits in that mode are therefore capped at that largest target, and the results say so.
        </p>
        <p>
          A bet is never quietly reduced. Each system stops on its own for one of these reasons, and
          a simulation ends once every system has stopped:
        </p>
        <Table
          caption="Stop reasons"
          headings={['Stop reason', 'Meaning']}
          rows={stopReasonRows().map((row) => [row.label, row.meaning])}
        />
        <p>
          After a system stops, its profit is frozen. Charts over rounds carry that frozen profit
          forward, so a stopped system's line stays flat. Stopping all work with Stop All marks the
          run as cancelled, and its results cover only the simulations that finished.
        </p>
      </Section>

      <Section id="method-reading" title="Reading the results">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Every percentage and average is shown next to the number of simulations it comes from.{' '}
            {SMALL_SAMPLE_TEXT}
          </li>
          <li>
            Shares use 95% Wilson intervals, and averages use 95% normal intervals. When two
            systems' intervals overlap, the difference between them is called <em>inconclusive</em>.
            It may only be noise.
          </li>
          <li>
            Profit in money mostly follows how much a system bets. Return per unit wagered (total
            profit divided by everything wagered, doubles and splits included) is shown beside it.
            It should sit near minus the house edge for every system.
          </li>
          <li>
            Rankings answer one question at a time, such as the best return per unit wagered or the
            best chance of reaching a target. They are always the best under the selected settings,
            never a best system in general.
          </li>
          <li>
            Final percentiles are exact, from one stored value per simulation. Percentiles at
            checkpoint rounds come from bins 1% of the bankroll wide, so they are labelled
            approximate.
          </li>
          <li>
            A simulation is a sample, not a forecast. Rare events such as long losing runs may not
            appear at all in a small run, and they are often what decides a progression's results.
          </li>
        </ul>
      </Section>

      <Section id="method-limits" title="Limits">
        <p>
          The limits keep a run within reach of an ordinary laptop. The setup screen shows the
          estimated total work and running time before a run starts.
        </p>
        <Table
          caption="Run limits"
          headings={['Limit', 'Value']}
          rows={limitRows().map((row) => [row.limit, row.value])}
        />
      </Section>

      <Section id="method-validation" title="How it was checked">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            The generated basic-strategy tables match published charts (60 rule sets, checked on
            every change).
          </li>
          <li>
            Every deck count and rule option was checked with 50 million rounds of flat betting, and
            each gave a house edge whose 99% interval contains the published value (38 rule sets;
            Wizard of Odds house-edge calculator). An option is offered only after it passes.
          </li>
          <li>
            Every system's return per unit of starting bet matches the published house edge. Flat
            betting's mix of wins, pushes and losses matches a published table.
          </li>
          <li>
            Golden examples from the specification are part of the test suite, so every betting
            system and settlement rule is tested exactly. The same settings give the same results on
            1, 2, 3 or 4 workers.
          </li>
        </ul>
      </Section>
    </article>
  );
}
