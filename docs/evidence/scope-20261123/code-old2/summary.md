# Oracle check report

Run 670419bb1711. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/code-rendering.oracle.test.ts: 1 of 1 test failed
  failing: ` code-block-controls > fixed seed 20261121: font inter `: ` OracleViolation: code-block-controls violated at checkpoint "rendered" (law: block controls). `
  law: ` block controls ` at ` rendered `: ` block role differs: {"id":"radix-block-weight-text-code-normal","a":{"fontSize":10.1092,"family":"source-code-pro","weight":300,"style":"normal","adjust":"cap-height 0.727539","advance":6.6851942},"lines":[2705.796875,2713.890625],"expected":{"weight":300,"style":"normal","advance":6.065538194444445,"rounding":0.02635452820091612}} `
  counterexample: ` {"font":"inter","previous":[],"headingFont":"inter","code":"source-code-pro","weight":400,"headingWeight":400,"nativeWeight":300,"depth":1,"reduced":"sup","context":false,"base":12,"ratio":1.2,"leading":0.9,"block":9,"blockLeading":0.9,"deep":false,"updates":false,"paint":false,"blockWidth":96} `
  replay: vitest run --config oracles/scope-code-regression.vitest.config.ts oracles/code-rendering.oracle.test.ts -t '^code-block-controls(?: | > )fixed seed 20261121: font inter$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/code-rendering.oracle.test.ts ` fails with no mutant active at ` code-block-controls > fixed seed 20261121: font inter `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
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
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/code-rendering.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|