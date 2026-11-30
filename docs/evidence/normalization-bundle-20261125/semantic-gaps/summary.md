# Oracle check report

Run a96de2c2d45c. Inputs: 1 source files, 2 oracle files, 0 ordinary test files, 4 authored mutants, seed 20261125, pool threads; a partial run (--only or --sample).

4 mutants (4 authored). 4 killed by a law on a reproducible route, 0 crashed production, **0 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/code-rendering.oracle.test.ts: 1 test, 625 skipped
oracle-gaps: baseline pass oracles/source-token-consumers.oracle.test.ts: 4 tests, 12 skipped
oracle-gaps: baseline all 2 oracle files pass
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
| source token relationships | 3 |
| block controls | 1 |