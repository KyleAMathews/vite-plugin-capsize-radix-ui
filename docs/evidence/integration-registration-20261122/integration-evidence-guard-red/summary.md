# Oracle check report

Run 767efa85da39. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261122, pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/integration.oracle.test.ts: 1 of 1 test failed
  failing: ` integration-role-fidelity > calibration: native control evidence guard `: ` Error: integration-role-fidelity: calibration "native control evidence guard" on constructed history: numeric ready (seed 298633199): but the check passed it. It must report law "role fidelity". `
  replay: vitest run --config oracles/integration-control-evidence.vitest.config.ts oracles/integration.oracle.test.ts -t '^integration-role-fidelity(?: | > )calibration: native control evidence guard$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/integration.oracle.test.ts ` fails with no mutant active at ` integration-role-fidelity > calibration: native control evidence guard `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn createRadixThemeOptions (src/typography/radix.ts)

- **blocked**, line 17: `` { status: `unverified` as const, missingSizes: typography... `` → ` undefined `
  - Key: `` src/typography/radix.ts#createRadixThemeOptions:return-undefined:return { status : `unverified` as const , missingSizes : typography . referenceStatus . missingSizes , } ``; rerun: `--only typography/radix.ts:M4`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/integration.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|