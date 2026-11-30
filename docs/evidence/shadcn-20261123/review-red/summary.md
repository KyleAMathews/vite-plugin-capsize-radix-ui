# Oracle check report

Run f3f2d1ce0164. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/utility-integration.oracle.test.ts: 4 of 6 tests failed
  failing: ` shadcn-utility-role-fidelity > fixed seed 20261123: bold body keeps native input weight `: ` OracleViolation: shadcn-utility-role-fidelity violated at checkpoint "mounted" (law: role fidelity). `
  law: ` role fidelity ` at ` mounted `: ` native title/description differs `
  counterexample: ` {"halfSize":28,"ratio":1.5,"leading":1.1,"density":0,"body":"inter","heading":"inter","bodyColor":"rgb(21, 54, 90)","headingColor":"rgb(162, 49, 71)","bodyWeight":400,"headingWeight":400,"profile":"compact","width":767,"nativeSize":"default","explicit":false,"outerLast":false,"portalInside":false,"overrides":false,"updates":false,"reference":"numeric"} `
  replay: vitest run --config oracles/utility-integration.vitest.config.ts oracles/utility-integration.oracle.test.ts -t '^shadcn-utility-role-fidelity(?: | > )fixed seed 20261123: bold body keeps native input weight$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/utility-integration.oracle.test.ts ` fails with no mutant active at ` shadcn-utility-role-fidelity > fixed seed 20261123: bold body keeps native input weight `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn createShadcnThemeOptions (src/typography/shadcn.ts)

- **blocked**, line 96: `` status: `unverified` as const `` → `  `
  - Key: `` src/typography/shadcn.ts#createShadcnThemeOptions:field-drop:return { status : `ready` as const , rootProps : core . rootProps , portalProps : core . portalProps , labelProps : core . labelProps , nativeInputGeometry : { status : `unverified` as const , reason : `decorated-editor` as const , } , css : `${ core . css } \ n @ scope ( . $ { className } ) to ( [ data - typography - scope ] ) { : scope { $ { declarations ( tokens ) } } : scope : where ( [ data - slot = "button" ] ) { font - family : inherit ; -- type - font - is - bold : 0 ; -- type - font - normal - ratio : var ( -- type - font - medium - ratio ) ; -- type - font - italic - ratio : var ( -- type - font - medium - italic - ratio ) ; font - size - adjust : $ { activeFontAdjustment } ; } : scope : where ( input [ data - slot = "input" ] ) { font - family : inherit ; font - weight : 400 ; -- type - font - is - bold : 0 ; -- type - font - normal - ratio : var ( -- type - font - input - ratio ) ; -- type - font - italic - ratio : var ( -- type - font - input - italic - ratio ) ; font - size - adjust : $ { activeFontAdjustment } ; } : scope : where ( [ data - slot = "dialog-title" ] ) { $ { declarations ( title ) } } } `,
  }~6 ``; rerun: `--only typography/shadcn.ts:M50`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|