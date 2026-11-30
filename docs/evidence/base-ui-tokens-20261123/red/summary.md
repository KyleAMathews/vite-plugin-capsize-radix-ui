# Oracle check report

Run 14fcadf0195c. Inputs: 2 source files, 2 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261123, pool threads; a partial run (--only or --sample).

2 mutants (0 authored). 1 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/base-ui-spacing.oracle.test.ts: 38 of 66 tests failed
  failing: ` base-ui-spacing-scale > fixed seed 20261123: numeric rhythm `: ` OracleViolation: base-ui-spacing-scale violated at checkpoint "compiled-0" (law: spacing scale). `
  law: ` spacing scale ` at ` compiled-0 `: ` base --space-1: expected 0px, got undefined `
  counterexample: ` {"base":12,"leading":0.8,"heading":0.8,"gap":0,"density":0,"defaultDensity":false,"normal":false,"missing":false,"context":false,"deep":false,"customScope":false} `
  replay: vitest run --config oracles/base-ui-spacing.vitest.config.ts oracles/base-ui-spacing.oracle.test.ts -t '^base-ui-spacing-scale(?: | > )fixed seed 20261123: numeric rhythm$'
oracle-gaps: baseline pass oracles/integration-spacing.oracle.test.ts: 21 tests
oracle-gaps: baseline 1 of 2 oracle files failed (provisional)
oracle-gaps: blocked ` oracles/base-ui-spacing.oracle.test.ts ` fails with no mutant active at ` base-ui-spacing-scale > fixed seed 20261123: numeric rhythm `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn createBaseUIThemeOptions (src/typography/base-ui.ts)

- **blocked**, line 25: `` { status: `ready` as const, rootProps: { className, "data... `` → ` undefined `
  - Key: ``` src/typography/base-ui.ts#createBaseUIThemeOptions:return-undefined:return { status : `ready` as const , rootProps : { className , "data-typography-scope" : `` } , portalProps : { className , "data-typography-scope" : `` } , controlProps : { className : `type-control` } , frameProps : { className : `type-control-frame` } , inputProps : { className : `type-control type-control-input` } , labelProps : { className : `type-control-label` } , css : `${ typography . toString ( { scope : `.${ className } ` })}\n${ scopeStyles ( `.${ className } `,
      ` $ { scope } : where ( . type - control ) { font : inherit ; font - size - adjust : inherit ; color : inherit ; } $ { scope } : where ( . type - control - frame ) { display : inline - flex ; align - items : center ; } $ { scope } : where ( input . type - control - input : is ( : not ( [ type ] ) , [ type = "text" ] ) ) { height : var ( -- type - line - height - 3 ) ; line - height : normal ; position : relative ; top : var ( -- type - input - offset , 0 px ) ; } `
    )}` , } ```; rerun: `--only typography/base-ui.ts:M7`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/base-ui-spacing.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| native spacing | 1 |