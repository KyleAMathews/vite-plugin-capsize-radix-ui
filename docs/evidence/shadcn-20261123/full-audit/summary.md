# Oracle check report

Run 296a1fc4bf9b. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 11 authored mutants, seed 20261123, pool threads.

66 mutants (11 authored). 57 killed by a law on a reproducible route, 8 crashed production, **9 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/utility-integration.oracle.test.ts: 576 tests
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

### fn createShadcnThemeOptions (src/typography/shadcn.ts)

- **crashed**, line 46: ` Object.values(nativeText).map((ratio) => ({ size: base * ... ` → ` undefined `
  - Key: ` src/typography/shadcn.ts#createShadcnThemeOptions:value-undefined:const requests = [ ... Object . values ( nativeText ) . map ( ( ratio ) => ( { size : base * ratio , leading : typography . options . baseLineHeight , } ) ) , { size : base * nativeText . lg , leading : typography . options . headerLineHeight , } , ] `; rerun: `--only typography/shadcn.ts:M15`
  - Production threw `Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: globalThis.__oracleGaps.v is not a fun` in `semantic-utility-role-fidelity > fixed seed 20261123: outer stylesheet first`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts
  - Detail: Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: globalThis.__oracleGaps.v is not a function or its return value is not iterable"],"phases":[]}
- **crashed**, line 55: ` [ ...new Set([ ...typography.referenceStatus.missingSizes... ` → ` undefined `
  - Key: ` src/typography/shadcn.ts#createShadcnThemeOptions:value-undefined:const missingSizes = [ ... new Set ( [ ... typography . referenceStatus . missingSizes , ... requests . filter ( ( { size , leading } ) => typography . resolveLineHeight ( size , leading ) === null ) . map ( ( { size } ) => size ) , ] ) , ] . sort ( ( a , b ) => a - b ) `; rerun: `--only typography/shadcn.ts:M20`
  - Production threw `Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (r` in `semantic-utility-role-fidelity > fixed seed 20261123: outer stylesheet first`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts
  - Detail: Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (reading 'length')"],"phases":[]}
- **crashed**, line 58: ` requests .filter( ({ size, leading }) => typography.resol... ` → ` undefined `
  - Key: ` src/typography/shadcn.ts#createShadcnThemeOptions:value-undefined:const missingSizes = [ ... new Set ( [ ... typography . referenceStatus . missingSizes , ... requests . filter ( ( { size , leading } ) => typography . resolveLineHeight ( size , leading ) === null ) . map ( ( { size } ) => size ) , ] ) , ] . sort ( ( a , b ) => a - b )~2 `; rerun: `--only typography/shadcn.ts:M21`
  - Production threw `Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: globalThis.__oracleGaps.v is not a fun` in `semantic-utility-role-fidelity > fixed seed 20261123: outer stylesheet first`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts
  - Detail: Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: globalThis.__oracleGaps.v is not a function or its return value is not iterable"],"phases":[]}
- **crashed**, line 67: `` { status: `unverified` as const, missingSizes } `` → ` undefined `
  - Key: `` src/typography/shadcn.ts#createShadcnThemeOptions:return-undefined:return { status : `unverified` as const , missingSizes } ``; rerun: `--only typography/shadcn.ts:M26`
  - Production threw `Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (r` in `semantic-utility-role-fidelity > fixed seed 20261123: native reference missing`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts
  - Detail: Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (reading 'status')"],"phases":[]}
- **crashed**, line 69: ` createBaseUIThemeOptions(typography, { className }) ` → ` undefined `
  - Key: `` src/typography/shadcn.ts#createShadcnThemeOptions:value-undefined:const core = createBaseUIThemeOptions ( typography , { className } ) as Extract < ReturnType < typeof createBaseUIThemeOptions > , { status : `ready` } > ``; rerun: `--only typography/shadcn.ts:M29`
  - Production threw `Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (r` in `semantic-utility-role-fidelity > fixed seed 20261123: outer stylesheet first`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts
  - Detail: Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (reading 'rootProps')"],"phases":[]}
- **crashed**, line 76: ` Object.entries(nativeText) ` → ` undefined `
  - Key: `` src/typography/shadcn.ts#createShadcnThemeOptions:value-undefined:for ( const [ name , ratio ] of Object . entries ( nativeText ) ) { const size = base * ratio tokens [ `--text-${ name } `] = ` $ { size } px `
    tokens[` -- text - $ { name } -- line - height `] =
      ` $ { typography . resolveLineHeight ( size , typography . options . baseLineHeight ) ! } px `
  } ``; rerun: `--only typography/shadcn.ts:M34`
  - Production threw `Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: globalThis.__oracleGaps.v is not a fun` in `semantic-utility-role-fidelity > fixed seed 20261123: outer stylesheet first`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts
  - Detail: Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: globalThis.__oracleGaps.v is not a function or its return value is not iterable"],"phases":[]}
- **crashed**, line 84: `` scope: `:scope` `` → `  `
  - Key: `` src/typography/shadcn.ts#createShadcnThemeOptions:field-drop:const title = { ... typography . fontStyle ( true ) , "font-family" : typography . toJSON ( { scope : `:scope` } ) [ `:scope .type-flow > :where(h1:not(.rt-Heading):not(.MuiTypography-root))` ] [ `font-family` ] , "font-weight" : String ( typography . options . headerWeight ) , color : typography . options . headerColor , "line-height" : `${ typography . resolveLineHeight ( base * nativeText . lg , typography . options . headerLineHeight ) ! } px `,
  }~2 ``; rerun: `--only typography/shadcn.ts:M39`
  - Production threw `Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (r` in `semantic-utility-role-fidelity > fixed seed 20261123: outer stylesheet first`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts
  - Detail: Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (reading 'font-family')"],"phases":[]}
- **crashed**, line 91: `` { status: `ready` as const, rootProps: core.rootProps, po... `` → ` undefined `
  - Key: `` src/typography/shadcn.ts#createShadcnThemeOptions:return-undefined:return { status : `ready` as const , rootProps : core . rootProps , portalProps : core . portalProps , labelProps : core . labelProps , nativeInputGeometry : { status : `unverified` as const , reason : `decorated-editor` as const , } , css : `${ core . css } \ n @ scope ( . $ { className } ) to ( [ data - typography - scope ] ) { : scope { $ { declarations ( tokens ) } } : scope : where ( [ data - slot = "button" ] ) { font - family : inherit ; -- type - font - is - bold : 0 ; -- type - font - normal - ratio : var ( -- type - font - medium - ratio ) ; -- type - font - italic - ratio : var ( -- type - font - medium - italic - ratio ) ; font - size - adjust : $ { activeFontAdjustment } ; } : scope : where ( input [ data - slot = "input" ] ) { font - family : inherit ; font - size - adjust : $ { activeFontAdjustment } ; } : scope : where ( [ data - slot = "dialog-title" ] ) { $ { declarations ( title ) } } } `,
  } ``; rerun: `--only typography/shadcn.ts:M45`
  - Production threw `Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (r` in `semantic-utility-role-fidelity > fixed seed 20261123: outer stylesheet first`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/utility-integration.oracle.test.ts
  - Detail: Error: Utility receiving runtime/setup failure: {"ok":false,"errors":["TypeError: Cannot read properties of undefined (reading 'status')"],"phases":[]}

### authored mutants (src/typography/shadcn.ts)

- **not-observed**, line 100: ` Allow outer native role rules into nested scopes. ` (authored by Self-generated semantic fault design,2026-11-22)
  - Key: ` src/typography/shadcn.ts#authored:shadcn-native-scope `; rerun: `--only authored:shadcn-native-scope`
  - Observe the value this code changes in the owner tests, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| role fidelity | 47 |
| native rhythm | 4 |
| scope readiness | 4 |
| control placement | 2 |