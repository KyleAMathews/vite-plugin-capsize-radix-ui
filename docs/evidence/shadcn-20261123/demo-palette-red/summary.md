# Oracle check report

Run 6c32d6aaf28e. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261123, pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/demo-receiving.oracle.test.ts: 7 of 24 tests failed
  failing: ` demo-headless-palette-handoff > fixed seed 20261123: shadcn native palette `: ` OracleViolation: demo-headless-palette-handoff violated at checkpoint "mounted" (law: palette handoff). `
  law: ` palette handoff ` at ` mounted `: ` palette differs: {"button":{"bg":"rgba(0, 0, 0, 0)","color":"rgb(40, 43, 41)","border":"rgb(40, 43, 41)"},"badge":{"bg":"rgba(0, 0, 0, 0)","color":"rgb(40, 43, 41)","border":"rgba(0, 0, 0, 0)"},"input":{"bg":"rgba(0, 0, 0, 0)","color":"rgb(40, 43, 41)","border":"rgb(40, 43, 41)"},"checked":{"bg":"rgba(0, 0, 0, 0)","color":"rgb(40, 43, 41)","border":"rgba(0, 0, 0, 0)"},"unchecked":{"bg":"rgba(0,... `
  counterexample: ` {"host":"shadcn","halfSize":28,"body":"inter","heading":"inter","leading":1.1,"shape":"plain","updates":false,"alternate":false} `
  replay: vitest run --config oracles/demo-receiving.vitest.config.ts oracles/demo-receiving.oracle.test.ts -t '^demo-headless-palette-handoff(?: | > )fixed seed 20261123: shadcn native palette$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/demo-receiving.oracle.test.ts ` fails with no mutant active at ` demo-headless-palette-handoff > fixed seed 20261123: shadcn native palette `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn load (demo/tailwind-preview.ts)

- **blocked**, line 58: `` compile(`@import "tailwindcss/index.css";`, { loadStylesh... `` → ` undefined `
  - Key: `` demo/tailwind-preview.ts#load:value-undefined:const compiler = await compile ( `@import "tailwindcss/index.css";` , { loadStylesheet : async ( id , base ) => { const file = id . startsWith ( `.` ) ? path . resolve ( base , id ) : require . resolve ( id ) return { path : file , base : path . dirname ( file ) , content : fs . readFileSync ( file , `utf8` ) , } } , } ) ``; rerun: `--only demo/tailwind-preview.ts:M40`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/demo-receiving.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|