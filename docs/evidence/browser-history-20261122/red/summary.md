# Oracle check report

Run 120e5535f3e9. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261122, pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/browser-history-isolation.oracle.test.ts: 7 of 12 tests failed
  failing: ` browser-history-cancellation-isolation > fixed seed 20261122: late setup `: ` OracleViolation: browser-history-cancellation-isolation violated at checkpoint "settled" (law: history isolation). `
  law: ` history isolation ` at ` settled `: ` cancellation/closure/following value: {"cancelled":false,"oldClosed":false,"nextValue":"next-0"} `
  counterexample: ` {"stage":"setup","token":0} `
  replay: vitest run --config oracles/browser-history.vitest.config.ts oracles/browser-history-isolation.oracle.test.ts -t '^browser-history-cancellation-isolation(?: | > )fixed seed 20261122: late setup$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/browser-history-isolation.oracle.test.ts ` fails with no mutant active at ` browser-history-cancellation-isolation > fixed seed 20261122: late setup `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn initialize (oracles/composition-browser-driver.ts)

- **blocked**, line 33: ` || ` → ` && `
  - Key: `` oracles/composition-browser-driver.ts#initialize:binary-swap:const executablePath = name === `chromium` ? process . env . CHROME_PATH || `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` : name === `firefox` ? process . env . FIREFOX_PATH || `/Users/kyle.mathews/Library/Caches/ms-playwright/firefox-1555/firefox/Nightly.app/Contents/MacOS/firefox` : undefined~4 ``; rerun: `--only oracles/composition-browser-driver.ts:M8`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/browser-history-isolation.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|