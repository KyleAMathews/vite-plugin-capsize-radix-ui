# Oracle check report

Run d59f148af480. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/integration-config.oracle.test.ts: 22 of 63 tests failed
  failing: ` integration-config-native-roles > fixed seed 20261121: inherited body color `: ` OracleViolation: integration-config-native-roles violated at checkpoint "compiled" (law: native roles). `
  law: ` native roles ` at ` compiled `: ` valid integration did not return structured data `
  counterexample: ` {"base":12,"ratio":1.2,"leading":0.8,"heading":0.8,"density":0.5,"explicit":false,"missing":false,"family":"Inter","headingFamily":"Bodoni Moda","weight":400,"headingWeight":400,"bold":400,"above":1,"below":0,"bleed":0,"bodyColor":"inherit","headingColor":"rgb(30, 50, 70)"} `
  replay: vitest run --config oracles/scope-color.vitest.config.ts oracles/integration-config.oracle.test.ts -t '^integration-config-native-roles(?: | > )fixed seed 20261121: inherited body color$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/integration-config.oracle.test.ts ` fails with no mutant active at ` integration-config-native-roles > fixed seed 20261121: inherited body color `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn createMuiThemeOptions (src/typography/mui.ts)

- **blocked**, line 256: `` alignItems: `center` `` → `  `
  - Key: `` src/typography/mui.ts#createMuiThemeOptions:field-drop:const options = { palette : { text : { primary : o . bodyColor } } , spacing : unit , typography : { fontFamily : root . fontFamily , fontSize : tokens [ 2 ] . fontSize , fontWeightRegular : o . bodyWeight , fontWeightBold : o . boldWeight , h1 : role ( 6 , true ) , h2 : role ( 5 , true ) , h3 : role ( 4 , true ) , h4 : role ( 3 , true ) , h5 : role ( 2 , true ) , h6 : role ( 1 , true ) , body1 : role ( 2 ) , body2 : role ( 1 ) , subtitle1 : role ( 3 ) , subtitle2 : role ( 2 ) , caption : role ( 0 ) , button : role ( 2 ) , overline : role ( 0 ) , } , components : { MuiStack : { defaultProps : { useFlexGap : true } } , MuiTypography : { styleOverrides : { root : ( { ownerState , theme } : NativeTypographyInput ) => [ { "--type-margin-start" : `initial` , "--type-margin-end" : ownerState . gutterBottom ? `0.35em` : `initial` , "&:is(code,kbd,samp)" : cssObject ( codeInlineStyle ( typography ) ) , "&:not(code,kbd,samp,pre)" : { "--type-code-inline-line-height" : `0px` , } , "&:is(pre)" : { ... cssObject ( stylesheet [ `.typography pre` ] ) , "& :is(code,kbd,samp)" : { fontSize : `inherit` , fontFamily : `inherit` , fontSizeAdjust : `inherit` , lineHeight : `inherit` , } , } , } , ... marginRequests ( theme . unstable_sx ( ( ownerState . sx || { } ) as never ) ) , ] , } , } , MuiButton : { styleOverrides : { root : { [ labelSelector ] : label } , } , } , MuiSelect : { styleOverrides : { select : { "&:has(> .type-control-label)" : { display : `flex` , alignItems : `center` , } , [ labelSelector ] : label , } , } , } , MuiInputBase : { styleOverrides : { root : control , input : { '&:is(input):is(:not([type]),[type="text"])' : { position : `relative` , top : `var(--type-input-offset, 0px)` , lineHeight : `normal` , } , } , } , } , MuiDialog : { styleOverrides : { root : { ... root , [ labelSelector ] : label } } , } , MuiMenu : { styleOverrides : { root : { ... root , [ labelSelector ] : label } } , } , } , }~38 ``; rerun: `--only typography/mui.ts:M212`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/integration-config.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|