# Oracle check report

Run f6afb47ba0ac. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 2 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

2 mutants (2 authored). 1 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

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

- **not-judged**, line 386: ` Allow a pending protected face callback to restore correc... ` (authored by self-generated from existing native-input disposal law)
  - Key: ` src/typography/native-inputs.ts#authored:prepared-input-keep-disposed-active `; rerun: `--only authored:prepared-input-keep-disposed-active`
  - Make a law in `prepared-input-refresh > playfair-display selected-first` reject the changed value.
  - Changed observations in: prepared-input-refresh > playfair-display selected-first; prepared-input-refresh > playfair-display unrelated-first; prepared-input-refresh > playfair-display unrelated-fails

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| fresh correction | 1 |