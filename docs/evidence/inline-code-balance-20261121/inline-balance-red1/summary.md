# Oracle check report

Run 11c58ea219f1. Inputs: 1 source files, 3 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261121, pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline pass oracles/code-anchors.oracle.test.ts: 59 tests
oracle-gaps: baseline pass oracles/code-reference.oracle.test.ts: 24 tests
oracle-gaps: baseline fail oracles/code-rendering.oracle.test.ts: 122 of 561 tests failed
  failing: ` code-lowercase > fixed seed 20261121: native-source-absent `: ` OracleViolation: code-lowercase violated at checkpoint "rendered" (law: lowercase matching). `
  law: ` lowercase matching ` at ` rendered `: ` wrong code role semantic-body: {"a":{"fontSize":13.479,"family":"source-code-pro","weight":400,"style":"normal","adjust":"none","advance":8.09375},"expected":{"physical":12.400655864197532,"weight":400,"style":"normal","advance":7.440393518518519,"rounding":0.036366000367785103}} `
  counterexample: ` {"font":"inter","previous":[],"headingFont":"inter","code":"source-code-pro","weight":400,"headingWeight":400,"nativeWeight":300,"depth":1,"reduced":"sup","context":false,"base":12,"ratio":1.2,"leading":0.9,"block":9,"blockLeading":0.9,"deep":false,"updates":false,"paint":false,"blockWidth":96} `
  replay: vitest run --config oracles/code-roles.vitest.config.ts oracles/code-rendering.oracle.test.ts -t '^code-lowercase(?: | > )fixed seed 20261121: native-source-absent$'
oracle-gaps: baseline 1 of 3 oracle files failed (provisional)
oracle-gaps: blocked ` oracles/code-rendering.oracle.test.ts ` fails with no mutant active at ` code-lowercase > fixed seed 20261121: native-source-absent `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn Typography.toJSON (src/typography/typography.ts)

- **blocked**, line 421: ` + ` → ` - `
  - Key: `` src/typography/typography.ts#Typography.toJSON:arithmetic-swap:rules [ `${ scope } : where ( . rt - Text . rt - r - size - $ { i + 1 } ) `] = {
          ...resizedCodeSourceStyle(t.fontSize, t.bodyLineHeight!),
          "font-size": ` $ { t . fontSize } px `,
          "line-height": ` $ { t . bodyLineHeight } px `,
        } ``; rerun: `--only typography/typography.ts:M252`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/code-rendering.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|