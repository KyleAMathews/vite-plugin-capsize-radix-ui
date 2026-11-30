# Oracle check report

Run 621be6cdec50. Inputs: 3 source files, 3 oracle files, 0 ordinary test files, 22 authored mutants, seed 20261121, pool threads; a partial run (--only or --sample).

22 mutants (22 authored). 22 killed by a law on a reproducible route, 0 crashed production, **0 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/code-anchors.oracle.test.ts: 59 tests
oracle-gaps: baseline pass oracles/code-reference.oracle.test.ts: 24 tests
oracle-gaps: baseline pass oracles/code-rendering.oracle.test.ts: 28 tests, 533 skipped
oracle-gaps: baseline all 3 oracle files pass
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
| lowercase matching | 9 |
| block controls | 8 |
| block reference | 3 |
| inline leading | 2 |
| anchor resolution | 1 |
| block scrolling | 1 |