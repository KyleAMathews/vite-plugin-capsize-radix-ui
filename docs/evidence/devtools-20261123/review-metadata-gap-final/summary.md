# Oracle check report

Run 9ef595d79a39. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 1 authored mutants, seed 20261123, pool threads; a partial run (--only or --sample).

1 mutants (1 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/devtools-state.oracle.test.ts: 21 tests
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

### authored mutants (src/devtools/state.ts)

- **not-judged**, line 33: ` Corrupt the caller's target preset title on selection. Mo... ` (authored by Independent oracle review, self-generated metadata-alias fault, 2026-11-23)
  - Key: ` src/devtools/state.ts#authored:devtools-mutate-preset-metadata `; rerun: `--only authored:devtools-mutate-preset-metadata`
  - Make a law in `devtools-preset-overrides > fixed seed 20261123: defaults` reject the changed value.
  - Changed observations in: devtools-preset-overrides > fixed seed 20261123: defaults; devtools-preset-overrides > fixed seed 20261123: overrides; devtools-preset-overrides > fixed seed 20261123: mixed

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|