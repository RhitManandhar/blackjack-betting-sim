import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ExperimentPage } from './features/experiment/ExperimentPage';
import { MethodologyPage } from './features/methodology/MethodologyPage';

// The performance check (plan Phase 9) is opened with /?benchmark and loaded only then.
const BenchmarkPage = lazy(async () => ({
  default: (await import('./features/benchmark/BenchmarkPage')).BenchmarkPage,
}));
const showBenchmark = new URLSearchParams(window.location.search).has('benchmark');

// The methodology page (spec 10.11) is a view, not a reload: the experiment page stays mounted
// underneath, so a running experiment or its results are never lost. ?methodology opens it
// directly, and the browser's Back button returns to the simulator.
const METHODOLOGY_PARAM = 'methodology';

function methodologyInUrl(): boolean {
  return new URLSearchParams(window.location.search).has(METHODOLOGY_PARAM);
}

export function App() {
  const [showMethodology, setShowMethodology] = useState(methodologyInUrl);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const methodologyRef = useRef<HTMLDivElement>(null);
  const focusAfterChange = useRef(false);
  // True when this tab's history holds the simulator entry just before the methodology one.
  const openedHere = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      openedHere.current = false;
      focusAfterChange.current = true;
      setShowMethodology(methodologyInUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  useEffect(() => {
    if (!focusAfterChange.current) return;
    focusAfterChange.current = false;
    if (showMethodology) methodologyRef.current?.focus();
    else openButtonRef.current?.focus();
  }, [showMethodology]);

  const changeView = (open: boolean) => {
    if (!open && openedHere.current) {
      // Step back instead of adding an entry, so the browser's Back button stays meaningful.
      window.history.back();
      return;
    }
    const url = new URL(window.location.href);
    if (open) url.searchParams.set(METHODOLOGY_PARAM, '');
    else url.searchParams.delete(METHODOLOGY_PARAM);
    window.history.pushState(null, '', url);
    openedHere.current = open;
    focusAfterChange.current = true;
    setShowMethodology(open);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-5xl flex-wrap items-start justify-between gap-3 px-4 py-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold">Blackjack Betting Simulator</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Compares betting systems while the player uses perfect basic strategy. No betting
              system changes the house edge; systems only reshape how results are spread. No real
              money.
            </p>
          </div>
          {!showBenchmark && !showMethodology && (
            <button
              ref={openButtonRef}
              type="button"
              onClick={() => {
                changeView(true);
              }}
              className="shrink-0 rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700"
            >
              How it works
            </button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        {showBenchmark ? (
          <Suspense fallback={<p className="text-sm">Loading the performance check…</p>}>
            <BenchmarkPage />
          </Suspense>
        ) : (
          <>
            <div hidden={showMethodology}>
              <ExperimentPage />
            </div>
            {showMethodology && (
              <div ref={methodologyRef} tabIndex={-1} className="outline-none">
                <MethodologyPage
                  onBack={() => {
                    changeView(false);
                  }}
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
