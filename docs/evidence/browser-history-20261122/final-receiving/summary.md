# Oracle check report

Run 6f6be37fbb9d. Inputs: 2 source files, 5 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261122, pool threads; a partial run (--only or --sample).

2 mutants (0 authored). 1 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/browser-history-drivers.oracle.test.ts: 72 tests
oracle-gaps: baseline pass oracles/browser-history-host.oracle.test.ts: 33 tests
oracle-gaps: baseline pass oracles/browser-history-isolation.oracle.test.ts: 12 tests
oracle-gaps: baseline pass oracles/browser-history-receiving.oracle.test.ts: 24 tests
oracle-gaps: baseline pass oracles/browser-history-resources.oracle.test.ts: 84 tests
oracle-gaps: baseline all 5 oracle files pass
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn read (oracles/composition-browser-driver.ts)

- **unreached**, line 112: `` document.querySelector(`#managed article`) `` → ` undefined `
  - Key: `` oracles/composition-browser-driver.ts#read:value-undefined:const root = ( id === `managed` ? document . querySelector ( `#managed article` ) : document . getElementById ( id ) ) ! , rect = root . getBoundingClientRect ( ) ``; rerun: `--only oracles/composition-browser-driver.ts:M61`
  - Add an owner test that runs line 112 and asserts on its result.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| failure fidelity | 1 |