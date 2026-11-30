# Oracle check report

Run 7cfff10bdb00. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 17 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

3 mutants (3 authored). 0 killed by a law on a reproducible route, 0 crashed production, **3 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/demo-support.oracle.test.ts: 1 test, 173 skipped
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

### authored mutants (src/typography/prose-styles.ts)

- **not-observed**, line 102: ` table missing body source ` (authored by Codex; adopted-law regression and review fault)
  - Key: ` src/typography/prose-styles.ts#authored:table-missing-body-source `; rerun: `--only authored:table-missing-body-source`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 116: ` plain abbr omitted ` (authored by Codex; adopted-law regression and review fault)
  - Key: ` src/typography/prose-styles.ts#authored:plain-abbr-omitted `; rerun: `--only authored:plain-abbr-omitted`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 79: ` wrapped terminal gap ` (authored by Codex; adopted-law regression and review fault)
  - Key: ` src/typography/prose-styles.ts#authored:wrapped-terminal-gap `; rerun: `--only authored:wrapped-terminal-gap`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|