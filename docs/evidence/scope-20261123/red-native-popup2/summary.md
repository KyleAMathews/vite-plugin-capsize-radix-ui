# Oracle check report

Run ba2cf928ddd9. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads.

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/mixed-scope.oracle.test.ts: 40 of 125 tests failed
  failing: ` mixed-scope-independence > {"outer":"mui","inner":"css","outerLast":false,"portalInside":false,"popup":"dialog"} `: ` OracleViolation: mixed-scope-independence violated at checkpoint "updated" (law: scope independence). `
  law: ` scope independence ` at ` updated `: ` 0/portal/deep: {"size":20,"line":32,"family":"work-sans","color":"rgba(0, 0, 0, 0.87)","weight":400,"geometry":{"padding-top":"26.0069px","padding-bottom":"12.1855px","margin-top":"0px","margin-bottom":"32px","font-size":"20px","line-height":"32px","font-size-adjust":"cap-height 0.720586","font-family":"work-sans","font-weight":"400","color":"rgba(0, 0, 0, 0.87)","--type-profile-above":"2.4","-... `
  counterexample: ` {"outer":"mui","inner":"css","outerLast":false,"portalInside":false,"popup":"dialog"} `
  replay: vitest run --config oracles/mixed-scope.vitest.config.ts oracles/mixed-scope.oracle.test.ts -t '^mixed-scope-independence(?: | > )\{.outer.:.mui.,.inner.:.css.,.outerLast.:false,.portalInside.:false,.popup.:.dialog.\}$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/mixed-scope.oracle.test.ts ` fails with no mutant active at ` mixed-scope-independence > {"outer":"mui","inner":"css","outerLast":false,"portalInside":false,"popup":"dialog"} `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn scopeStyles (src/typography/scope-styles.ts)

- **blocked**, line 3: `` css ? `@scope (${scope}) to ([data-typography-scope]) {\n... `` → ` undefined `
  - Key: `` src/typography/scope-styles.ts#scopeStyles:return-undefined:return css ? `@scope (${ scope } ) to ( [ data - typography - scope ] ) { \ n$ { css } \ n } `
    : css ``; rerun: `--only typography/scope-styles.ts:M1`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/mixed-scope.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|