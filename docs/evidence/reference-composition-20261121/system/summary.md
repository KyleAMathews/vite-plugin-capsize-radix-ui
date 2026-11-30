# Oracle check report

Run a95937837584. Inputs: 5 source files, 16 oracle files, 1 ordinary test files, 12 authored mutants, seed 20261121, pool threads; a partial run (--only or --sample).

31 mutants (12 authored). 31 killed by a law on a reproducible route, 0 crashed production, **0 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/geometry.oracle.test.ts: 821 tests
oracle-gaps: baseline pass oracles/integration-composition.oracle.test.ts: 126 tests
oracle-gaps: baseline pass oracles/integration-config.oracle.test.ts: 45 tests
oracle-gaps: baseline pass oracles/integration-spacing.oracle.test.ts: 21 tests
oracle-gaps: baseline pass oracles/integration.oracle.test.ts: 990 tests
oracle-gaps: baseline pass oracles/prose.oracle.test.ts: 12 tests
oracle-gaps: baseline pass oracles/reference-composition.oracle.test.ts: 139 tests
oracle-gaps: baseline pass oracles/spacing-budget.oracle.test.ts: 22 tests
oracle-gaps: baseline pass oracles/theme-style.oracle.test.ts: 1028 tests
oracle-gaps: baseline pass oracles/typography-surface.oracle.test.ts: 72 tests
oracle-gaps: baseline pass oracles/typography.oracle.test.ts: 168 tests
oracle-gaps: baseline all 11 oracle files pass
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

None.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| native reference composition | 13 |
| spacing budget | 10 |
| reference composition | 6 |
| exterior profiles | 2 |
| reference scale | 1 |
| exterior profile | 1 |
| prose relationships | 1 |