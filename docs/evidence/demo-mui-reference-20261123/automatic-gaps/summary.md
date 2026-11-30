# Oracle check report

Run 72b18bf423a4. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 4 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

4 mutants (4 authored). 0 killed by a law on a reproducible route, 0 crashed production, **4 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/demo-mui-reference.oracle.test.ts: 3 tests, 34 skipped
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

### authored mutants (demo/components.tsx)

- **not-observed**, line 112: ` Use a raw reference token as the physical CSS em, retaini... ` (authored by Codex; self-generated original-defect replay)
  - Key: ` demo/components.tsx#authored:demo-mui-restores-raw-em `; rerun: `--only authored:demo-mui-restores-raw-em`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 113: ` Leave inline code at the body base when the native size p... ` (authored by Codex; self-generated source/code handoff fault)
  - Key: ` demo/components.tsx#authored:demo-mui-code-retains-body-size `; rerun: `--only authored:demo-mui-code-retains-body-size`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 129: ` Retain body1/native h1 geometry after selecting another s... ` (authored by Codex; retained independently reviewed composition defect)
  - Key: ` demo/components.tsx#authored:demo-mui-retains-variant-offsets `; rerun: `--only authored:demo-mui-retains-variant-offsets`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
- **not-observed**, line 101: ` Ignore native size-step props while keeping the theme bod... ` (authored by Codex; self-generated live size-step fault)
  - Key: ` demo/components.tsx#authored:demo-mui-ignores-size-step `; rerun: `--only authored:demo-mui-ignores-size-step`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|