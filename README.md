# Blackjack Betting Simulator

**Live site:** <https://blackjack-betting-sim.manandharhit.workers.dev/>

A browser-only Monte Carlo simulator that compares betting systems in blackjack. You choose the table rules, bankroll, limits, stop conditions and betting systems. Thousands of seeded simulations run in background Web Workers while a live dashboard shows progress, and the results can be downloaded as a standalone HTML report and two CSV files.

The player always uses perfect basic strategy for the selected rules. A betting system decides only how much to bet at the start of each round.

> **No betting system changes the house edge.** Systems only reshape how results are spread: how often a run ends ahead, how deep it can fall, how fast the bankroll is used. This is a study tool. It takes no real money and is not advice to gamble.

There is no backend, account or database. Everything runs in the browser, and the site is hosted as static files on Cloudflare.

## What it does

- **Table rules:** 1, 2, 4, 6 or 8 decks, dealer stands or hits soft 17, blackjack 3:2 or 6:5, double after split, doubling restrictions, late surrender, up to 4 split hands, re-split aces and shoe penetration from 50% to 90%. Every option passed two correctness gates before it was offered ([docs/validation.md](docs/validation.md)).
- **Betting systems:** Flat, Martingale, Paroli (classic 1-2-4), Paroli (1-3-2-6) and Oscar's Grind (blackjack-adapted). Each has an exact written rule and a version identifier saved with every result.
- **Fair comparisons:** within a simulation every system plays its own shoe shuffled from the same seed, so they all face the same cards. The same settings and seed always give the same results, on any number of workers.
- **Results:** profit distribution, return per unit wagered, target hit rates, drawdowns, bet progression and bust rates, all with 95% intervals. Rankings are by goal and always "best under this selected configuration".
- **Exports:** a self-contained interactive HTML report that works offline, a summary CSV, a per-simulation CSV and the settings as JSON.
- **How it works:** the in-app methodology page (the header button, or `?methodology`) explains the rules, every strategy, how to read the statistics and the limits.

## Run it locally

You need Node 24 (see `.nvmrc`).

```sh
npm ci
npm run dev        # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-checks and builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm test` | Unit and integration tests, including the basic-strategy chart gate (about 25 s) |
| `npm run test:watch` | Tests in watch mode |
| `npm run lint` | ESLint with no warnings allowed, including the engine-boundary and accessibility rules |
| `npm run typecheck` | TypeScript for the app, the engine (no DOM), the worker and the Node scripts |
| `npm run format` / `format:check` | Prettier (Markdown is excluded so the spec's tables stay hand-aligned) |

A change is ready when `lint`, `typecheck`, `test`, `format:check` and `build` all pass. CI runs exactly these on every pull request and on `main`.

### Long-running checks (never in CI)

| Script | Time | What it checks | Results |
| --- | --- | --- | --- |
| `npm run bench:houseedge` | about 7 min | 50 million flat-betting rounds per rule set must reproduce the published house edge within a 99% interval (38 rule sets; `-- t2` for Tiers 2–3 only; `HOUSE_EDGE_ROUNDS` changes the count) | [docs/validation.md](docs/validation.md) |
| `npm run bench:crosscheck` | about 1 min | Every system's return per unit bet matches the house edge; flat betting's outcome frequencies match a published table | [docs/validation.md](docs/validation.md) |
| `npm run bench:perf` | 15–20 min | Speed, responsiveness and memory for 500 to 50,000 simulations on 1–4 workers (`bench:perf:quick` for a short grid) | [docs/performance.md](docs/performance.md) |

The in-browser version of the performance check is at `/?benchmark`.

## How it is built

TypeScript (strict), React, Vite, Tailwind CSS, Apache ECharts, Zod and Vitest.

```
src/
  engine/       pure, deterministic simulation code: no DOM, no React, no Math.random
    blackjack/        cards, shoe, hands, dealer play, settlement
    basic-strategy/   exact expected-value solver and cached strategy tables
    betting/          the strategy interface and the five systems
    simulation/       seeded generator and the simulation runner
    statistics/       exact integer sums, percentiles, histograms, intervals, rankings
  workers/      Web Worker entry and typed, validated message contracts
  features/
    experiment/   setup form, validation, run controller, worker pool
    results/      dashboard, charts, tables, rankings and exports
    methodology/  the "How it works" page
    benchmark/    the /?benchmark performance page
  shared/       money helpers, Zod schemas, constants, strategy text
scripts/        house-edge gate, cross-checks and performance benchmark (Node)
docs/           specification, plan, validation and performance records
```

Some rules hold throughout the code:

- **Money is integer cents.** Payout rounding is explicit and tested (a 3:2 blackjack on an odd amount rounds down to the cent).
- **The engine is deterministic and pure.** Lint rules (`eslint/boundaries.js`, tested in `eslint/boundaries.test.ts`) and a separate type-check without DOM types (`tsconfig.engine.json`) keep browser APIs, randomness and UI code out of `src/engine`.
- **Workers send only compact progress and whole chunk results.** Never one message per hand. Chunks are sized from measured speed, and results never depend on chunk size or worker count.
- **Statistics come from exact sums.** Merge order cannot change a result, and no per-hand data is stored.

### Documents

- [docs/spec.md](docs/spec.md): the simulation specification. It is the source of truth for behaviour, with worked examples used as golden test data and a changelog. Any change in behaviour bumps its version.
- [docs/project-plan-v2.md](docs/project-plan-v2.md): the roadmap, user experience and hosting plan.
- [docs/validation.md](docs/validation.md): chart and house-edge sources, gate results and cross-checks.
- [docs/performance.md](docs/performance.md): benchmarks, final limits, the accessibility review and the manual browser checklist.
- [CLAUDE.md](CLAUDE.md): working rules for AI-assisted development in this repository.

## Deployment

The site is static: `npm run build` writes `dist/`, and Cloudflare serves it as static assets from a Worker with no script ([wrangler.jsonc](wrangler.jsonc)). Unknown paths fall back to `index.html`.

The GitHub repository is connected to Cloudflare's Git integration:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run build` |
| Output | `dist/` (set in `wrangler.jsonc`) |
| Node version | 24 (from `.nvmrc`) |
| Other branches | Preview deployments with their own URL (the `previews` block in `wrangler.jsonc`) |

Each merge to `main` deploys to production at <https://blackjack-betting-sim.manandharhit.workers.dev/>. There are no secrets or environment variables.

## Limits

At most 50,000 simulations per experiment and 10,000 rounds per simulation, 1–4 workers, and a warning above about 100 million rounds in total. The setup screen estimates the running time before a run starts. On an M2 Pro laptop, the benchmark ran 50,000 simulations of the default experiment (5 systems × 1,000 rounds, 88 million rounds) in about 20 seconds on 4 workers in Node. Chrome measured about twice that speed per worker, and Safari about the same as Node. See [docs/performance.md](docs/performance.md).
