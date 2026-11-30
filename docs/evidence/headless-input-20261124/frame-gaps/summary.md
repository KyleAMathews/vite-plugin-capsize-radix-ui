# Oracle check report

Run 88a48b75b118. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261124, pool threads; a partial run (--only or --sample).

12 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **12 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/input-frame.oracle.test.ts: 38 tests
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

### fn internalStyleWrite (src/typography/native-inputs.ts)

- **unreached**, line 11: ` || ` → ` && `
  - Key: `` src/typography/native-inputs.ts#internalStyleWrite:binary-swap:if ( record . type !== `attributes` || record . attributeName !== `style` ) return false ``; rerun: `--only typography/native-inputs.ts:M3`
  - Add an owner test that runs line 11 and asserts on its result.
- **unreached**, line 14: ` !== ` → ` === `
  - Key: ` src/typography/native-inputs.ts#internalStyleWrite:binary-swap:if ( normalizedStyles . get ( input ) !== input . style . cssText ) return false `; rerun: `--only typography/native-inputs.ts:M10`
  - Add an owner test that runs line 14 and asserts on its result.

### fn fitInputFrame (src/typography/native-inputs.ts)

- **unreached**, line 34: ` ! ` → `  `
  - Key: ` src/typography/native-inputs.ts#fitInputFrame:drop-not:if ( ! frame || frame === input ) return `; rerun: `--only typography/native-inputs.ts:M28`
  - Add an owner test that runs line 34 and asserts on its result.
- **unreached**, line 46: ` Number.parseFloat(editor.paddingTop) ` → ` undefined `
  - Key: `` src/typography/native-inputs.ts#fitInputFrame:value-undefined:const ownInsets = editor . boxSizing === `border-box` ? 0 : Number . parseFloat ( editor . paddingTop ) + Number . parseFloat ( editor . paddingBottom ) + Number . parseFloat ( editor . borderTopWidth ) + Number . parseFloat ( editor . borderBottomWidth ) ``; rerun: `--only typography/native-inputs.ts:M37`
  - Add an owner test that runs line 46 and asserts on its result.
- **unreached**, line 49: ` Number.parseFloat(editor.borderBottomWidth) ` → ` undefined `
  - Key: `` src/typography/native-inputs.ts#fitInputFrame:value-undefined:const ownInsets = editor . boxSizing === `border-box` ? 0 : Number . parseFloat ( editor . paddingTop ) + Number . parseFloat ( editor . paddingBottom ) + Number . parseFloat ( editor . borderTopWidth ) + Number . parseFloat ( editor . borderBottomWidth )~4 ``; rerun: `--only typography/native-inputs.ts:M40`
  - Add an owner test that runs line 49 and asserts on its result.

### fn normalizeControlInputs (src/typography/native-inputs.ts)

- **unreached**, line 111: ` document.body.append(lane) ` → ` ; `
  - Key: ` src/typography/native-inputs.ts#normalizeControlInputs:delete-call:document . body . append ( lane ) `; rerun: `--only typography/native-inputs.ts:M61`
  - Add an owner test that runs line 111 and asserts on its result.
- **unreached**, line 114: ` baseline: marker.getBoundingClientRect().top - probe.getB... ` → `  `
  - Key: ` src/typography/native-inputs.ts#normalizeControlInputs:field-drop:const { offset } = createControlInputStyle ( { baseline : marker . getBoundingClientRect ( ) . top - probe . getBoundingClientRect ( ) . top , height : inputRect . height , size : Number . parseFloat ( style . fontSize ) / Number . parseFloat ( getComputedStyle ( probe ) . flexGrow ) , } ) `; rerun: `--only typography/native-inputs.ts:M63`
  - Add an owner test that runs line 114 and asserts on its result.
- **unreached**, line 129: ` lane.remove() ` → ` ; `
  - Key: ` src/typography/native-inputs.ts#normalizeControlInputs:delete-call:lane . remove ( ) `; rerun: `--only typography/native-inputs.ts:M73`
  - Add an owner test that runs line 129 and asserts on its result.

### fn observeControlInputs (src/typography/native-inputs.ts)

- **unreached**, line 142: ` && ` → ` || `
  - Key: `` src/typography/native-inputs.ts#observeControlInputs:binary-swap:if ( records . some ( ( record ) => ! internalStyleWrite ( record ) && ( record . type !== `childList` || [ ... record . addedNodes , ... record . removedNodes ] . some ( ( node ) => ! measurementNodes . has ( node ) ) ) ) ) refresh ( ) ``; rerun: `--only typography/native-inputs.ts:M79`
  - Add an owner test that runs line 142 and asserts on its result.
- **unreached**, line 199: `` view.addEventListener(`resize`, refresh) `` → ` ; `
  - Key: `` src/typography/native-inputs.ts#observeControlInputs:delete-call:view . addEventListener ( `resize` , refresh ) ``; rerun: `--only typography/native-inputs.ts:M129`
  - Add an owner test that runs line 199 and asserts on its result.

### fn watch (src/typography/native-inputs.ts)

- **unreached**, line 173: ` attributeOldValue: true ` → `  `
  - Key: `` src/typography/native-inputs.ts#watch:field-drop:observer . observe ( root , { subtree : true , childList : true , attributes : true , attributeFilter : [ `class` , `style` ] , attributeOldValue : true , } )~5 ``; rerun: `--only typography/native-inputs.ts:M106`
  - Add an owner test that runs line 173 and asserts on its result.

### fn refresh (src/typography/native-inputs.ts)

- **unreached**, line 188: ` ! ` → `  `
  - Key: ` src/typography/native-inputs.ts#refresh:drop-not:if ( ! active ) return `; rerun: `--only typography/native-inputs.ts:M124`
  - Add an owner test that runs line 188 and asserts on its result.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|