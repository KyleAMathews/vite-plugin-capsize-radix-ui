# Oracle check report

Run 3d6d0eee288c. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 3 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

1 mutants (1 authored). 0 killed by a law on a reproducible route, 1 crashed production, **1 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/prepared-input-refresh.oracle.test.ts: 22 tests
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

- **crashed**, line 395: ` Drop removal of observer-owned corrections when stopping;... ` (authored by self-generated from the adopted removal-of-correction law)
  - Key: ` src/typography/native-inputs.ts#authored:prepared-input-omit-disposal-release `; rerun: `--only authored:prepared-input-omit-disposal-release`
  - Production threw `Error: prepared-input-disposal: a history entered "selected loaded unrelated pending", which the property does not decla` in `prepared-input-disposal > playfair-display selected-first disposed`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Detail: Error: prepared-input-disposal: a history entered "selected loaded unrelated pending", which the property does not declare.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|