# Oracle check report

Run 4d48dff5ece2. Inputs: 2 source files, 2 oracle files, 0 ordinary test files, 6 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

6 mutants (6 authored). 2 killed by a law on a reproducible route, 0 crashed production, **4 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/headless-integration.oracle.test.ts: 12 tests, 300 skipped
oracle-gaps: baseline pass oracles/native-input-reference.oracle.test.ts: 6 tests, 11 skipped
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

### authored mutants (src/typography/native-inputs.ts)

- **not-observed**, line 71: ` Restore physical-size control alignment after font normal... ` (authored by Codex; original defect retained after oracle RED)
  - Key: ` src/typography/native-inputs.ts#authored:input-restores-physical-reference `; rerun: `--only authored:input-restores-physical-reference`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 74: ` Drop native baseline correction while preserving text sca... ` (authored by Codex; self-generated after reading the oracle)
  - Key: ` src/typography/native-inputs.ts#authored:input-loses-offset `; rerun: `--only authored:input-loses-offset`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 71: ` Use inherited body metadata rather than the selected nati... ` (authored by Codex; retained reviewed defect)
  - Key: ` src/typography/native-inputs.ts#authored:input-inherits-body-reference `; rerun: `--only authored:input-inherits-body-reference`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 53: ` Normalize an unscoped ordinary input despite no selected ... ` (authored by Codex; review-generated)
  - Key: ` src/typography/native-inputs.ts#authored:input-loses-ordinary-fallback `; rerun: `--only authored:input-loses-ordinary-fallback`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| role fidelity | 2 |
| reference placement | 2 |