# Oracle check report

Run 669f064bcff2. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 7 authored mutants, seed (none), pool threads.

32 mutants (7 authored). 31 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/headless-integration.oracle.test.ts: 192 tests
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

### fn createBaseUIThemeOptions (src/typography/base-ui.ts)

- **not-distinguished**, line 27: ``` "data-typography-scope": `` ``` → `  `
  - Key: ``` src/typography/base-ui.ts#createBaseUIThemeOptions:field-drop:return { status : `ready` as const , rootProps : { className , "data-typography-scope" : `` } , portalProps : { className , "data-typography-scope" : `` } , controlProps : { className : `type-control` } , frameProps : { className : `type-control-frame` } , inputProps : { className : `type-control type-control-input` } , labelProps : { className : `type-control-label` } , css : `@scope (.${ className } ) to ( [ data - typography - scope ] ) { \ n$ { typography . toString ( { scope } ) } \ n \ n$ { scope } : where ( . type - control ) { font : inherit ; font - size - adjust : inherit ; color : inherit ; } $ { scope } : where ( . type - control - frame ) { display : inline - flex ; align - items : center ; } $ { scope } : where ( input . type - control - input : is ( : not ( [ type ] ) , [ type = "text" ] ) ) { height : var ( -- type - line - height - 3 ) ; line - height : normal ; position : relative ; top : var ( -- type - input - offset , 0 px ) ; } } `,
  }~7 ```; rerun: `--only typography/base-ui.ts:M14`
  - Add an owner history that reads the property dropped on line 27, so that its absence changes an asserted result, and assert on the result.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/headless-integration.oracle.test.ts

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| role fidelity | 22 |
| control placement | 7 |
| scope readiness | 2 |