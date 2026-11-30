# Oracle check report

Run 5ee3803a5fd6. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/headless-integration.oracle.test.ts: 4 of 24 tests failed
  failing: ` semantic-headless-scope-readiness > fixed seed 20261122: outer stylesheet last `: ` OracleViolation: semantic-headless-scope-readiness violated at checkpoint "mounted" (law: scope readiness). `
  law: ` scope readiness ` at ` mounted `: ` scope or neighboring theme differs `
  counterexample: ` {"halfSize":28,"ratio":1.5,"leading":1.1,"body":"inter","heading":"inter","profile":"compact","className":"type-a","missing":false,"explicit":false,"outerLast":true,"swapFonts":false,"bodyWeight":400,"headingWeight":400,"bodyColor":"rgb(31, 41, 55)","headingColor":"rgb(62, 21, 41)","updates":false} `
  replay: vitest run --config oracles/headless-integration.vitest.config.ts oracles/headless-integration.oracle.test.ts -t '^semantic-headless-scope-readiness(?: | > )fixed seed 20261122: outer stylesheet last$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/headless-integration.oracle.test.ts ` fails with no mutant active at ` semantic-headless-scope-readiness > fixed seed 20261122: outer stylesheet last `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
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

- **blocked**, line 24: ` className ` → `  `
  - Key: `` src/typography/base-ui.ts#createBaseUIThemeOptions:field-drop:return { status : `ready` as const , rootProps : { className } , portalProps : { className } , controlProps : { className : `type-control` } , frameProps : { className : `type-control-frame` } , inputProps : { className : `type-control type-control-input` } , labelProps : { className : `type-control-label` } , css : `${ typography . toString ( { scope } ) } \ n \ n$ { scope } : where ( . type - control ) { font : inherit ; font - size - adjust : inherit ; color : inherit ; } $ { scope } : where ( . type - control - frame ) { display : inline - flex ; align - items : center ; } $ { scope } : where ( input . type - control - input : is ( : not ( [ type ] ) , [ type = "text" ] ) ) { height : var ( -- type - line - height - 3 ) ; line - height : normal ; position : relative ; top : var ( -- type - input - offset , 0 px ) ; } `,
  }~5 ``; rerun: `--only typography/base-ui.ts:M12`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/headless-integration.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|