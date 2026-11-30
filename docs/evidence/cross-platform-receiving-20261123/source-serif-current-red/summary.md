# Oracle check report

Run 968da3e03027. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 10 authored mutants, seed 20261123, pool threads; a partial run (--only or --sample).

1 mutants (1 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/integration-controls.oracle.test.ts: 1 of 1 test failed
  failing: ` integration-control-lowercase-scale > fixed seed 20261122: control font source-serif-4 `: ` OracleViolation: integration-control-lowercase-scale violated at checkpoint "controls" (law: lowercase scale). `
  law: ` lowercase scale ` at ` controls `: ` mui 3-button lowercase 7.7792887687683105 vs 7.020827169995756 `
  counterexample: ` {"controls":true,"controlStyleOrder":false,"bodyWeight":400,"headingWeight":400,"bodyColor":"rgb(31, 40, 60)","headingColor":"rgb(30, 50, 70)","base":12.003646787007652,"ratio":1.2,"leading":0.8,"heading":1.1,"normal":false,"missing":false,"above":2.4,"below":0.7,"bleed":2,"density":1,"gap":4,"margin":0,"font":"source-serif-4","headingFont":"inter","codeFont":"source-code-pro","width":1000,"res... `
  replay: vitest run --config oracles/control-normalization.vitest.config.ts oracles/integration-controls.oracle.test.ts -t '^integration-control-lowercase-scale(?: | > )fixed seed 20261122: control font source-serif-4$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/integration-controls.oracle.test.ts ` fails with no mutant active at ` integration-control-lowercase-scale > fixed seed 20261122: control font source-serif-4 `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### authored mutants (src/typography/control-layout.ts)

- **blocked**, line 6: ` Normalize control reference placement against the wrong c... ` (authored by Codex, semantic fault for native controls, 2026-11-22)
  - Key: ` src/typography/control-layout.ts#authored:control-wrong-reference-cap `; rerun: `--only authored:control-wrong-reference-cap`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/integration-controls.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|