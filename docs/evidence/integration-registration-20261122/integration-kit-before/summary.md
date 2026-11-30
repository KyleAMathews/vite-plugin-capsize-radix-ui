# Oracle check report

Run 78edd02445e7. Inputs: 3 source files, 1 oracle files, 0 ordinary test files, 5 authored mutants, seed 20261122, pool threads; a partial run (--only or --sample).

3 mutants (3 authored). 0 killed by a law on a reproducible route, 0 crashed production, **3 gaps**.

## Baseline

Provisional: 3 mutants are blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/integration.oracle.test.ts: 2 of 252 tests failed
  failing: ` integration-role-fidelity > fixed seed 20261121: distinct body and heading fonts `: ` OracleViolation: integration-role-fidelity violated at checkpoint "rendered" (law: role fidelity). `
  law: ` role fidelity ` at ` rendered `: ` radix control button differs: {"above":null,"below":null,"lowercase":null,"family":"work-sans","size":12,"weight":"500","lineHeight":9.6,"referenceLineHeight":9.6,"adjust":"cap-height 0.727539","height":16.71875,"color":"rgb(255, 255, 255)","paddingTop":0,"paddingBottom":0} `
  counterexample: ` {"bodyWeight":400,"headingWeight":400,"bodyColor":"rgb(31, 40, 60)","headingColor":"rgb(30, 50, 70)","base":12,"ratio":1.2,"leading":0.8,"heading":0.8,"normal":false,"missing":false,"above":1,"below":0,"bleed":0,"density":0.5,"gap":0,"margin":0,"font":"work-sans","headingFont":"inter","codeFont":"source-code-pro","width":519,"responsive":false,"portal":false,"updates":0} `
  replay: vitest run --config oracles/integration-registration.vitest.config.ts oracles/integration.oracle.test.ts -t '^integration-role-fidelity(?: | > )fixed seed 20261121: distinct body and heading fonts$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/integration.oracle.test.ts ` fails with no mutant active at ` integration-role-fidelity > fixed seed 20261121: distinct body and heading fonts `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### authored mutants (src/typography/integration-spacing.ts)

- **blocked**, line 3: ` Original defect: fixed native spacing ignores body rhythm. ` (authored by Codex, self-generated semantic fault, 2026-11-21)
  - Key: ` src/typography/integration-spacing.ts#authored:integration-fixed-gap `; rerun: `--only authored:integration-fixed-gap`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/integration.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

### authored mutants (src/typography/mui.ts)

- **blocked**, line 186: ` Give MUI Radix's smallest coefficient instead of its own8... ` (authored by Codex, self-generated semantic fault, 2026-11-21)
  - Key: ` src/typography/mui.ts#authored:integration-wrong-mui-unit `; rerun: `--only authored:integration-wrong-mui-unit`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/integration.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

### authored mutants (src/typography/radix.ts)

- **blocked**, line 24: ` Lose active Radix typography in portalled content. ` (authored by Codex, self-generated semantic fault, 2026-11-21)
  - Key: ` src/typography/radix.ts#authored:integration-lost-portal-scope `; rerun: `--only authored:integration-lost-portal-scope`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/integration.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|