# Oracle check report

Run 2d36d2f909e5. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 2 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

2 mutants (2 authored). 0 killed by a law on a reproducible route, 0 crashed production, **2 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/native-input.oracle.test.ts: 2 tests, 419 skipped
oracle-gaps: baseline all 1 oracle file pass
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### authored mutants (src/typography/native-inputs.ts)

- **not-observed**, line 74: ` Crop the upper40% of native editor paint while preserving... ` (authored by Codex; self-generated after reviewing paint comparisons)
  - Key: ` src/typography/native-inputs.ts#authored:native-input-crops-upper-paint `; rerun: `--only authored:native-input-crops-upper-paint`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 144: ` Leave fixed-root native inputs with stale correction when... ` (authored by Codex; review-generated lifecycle fault)
  - Key: ` src/typography/native-inputs.ts#authored:native-input-loses-responsive-refresh `; rerun: `--only authored:native-input-loses-responsive-refresh`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|