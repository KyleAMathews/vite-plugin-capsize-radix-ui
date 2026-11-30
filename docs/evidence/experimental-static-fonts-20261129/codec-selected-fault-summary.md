# Oracle check report

Run 963494861d4c. Inputs: 3 source files, 2 oracle files, 0 ordinary test files, 9 authored mutants, seed 20261129, pool threads; a partial run (--only or --sample).

9 mutants (9 authored). 8 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/woff2-concurrency.oracle.test.ts: 12 tests
oracle-gaps: baseline pass oracles/woff2-owned.oracle.test.ts: 8 tests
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

### authored mutants (src/typography/static-font-asset.ts)

- **not-observed**, line 401: ` Bypass the shared lease on final decoding. ` (authored by family codec repair (self-generated))
  - Key: ` src/typography/static-font-asset.ts#authored:codec-static-final-decode-bypass `; rerun: `--only authored:codec-static-final-decode-bypass`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| concurrent isolation | 5 |
| owned operation | 5 |