# Oracle check report

Run 8e7ad9421ee4. Inputs: 1 source files, 2 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261123, pool threads.

8 mutants (0 authored). 7 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/geometry.oracle.test.ts: 851 tests
oracle-gaps: baseline pass oracles/theme-style.oracle.test.ts: 1052 tests
oracle-gaps: baseline all 2 oracle files pass
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn createTextStyle (src/typography/text-style.ts)

- **not-distinguished**, line 34: `` "font-size-adjust": `none` `` → `  `
  - Key: `` src/typography/text-style.ts#createTextStyle:field-drop:return { "font-size" : `${ physicalFontSize ( fontSize , font ) } px `,
    "font-size-adjust": ` none `,
    "line-height": ` $ { fontSize * lineHeight } px `,
    "text-box": ` trim - both ex alphabetic `,
    "padding-block-start": ` calc ( $ { profile . above * cap + profile . bleed } px - 1e x ) `,
    "padding-block-end": ` $ { profile . below * cap + profile . bleed } px `,
  }~2 ``; rerun: `--only typography/text-style.ts:M4`
  - Add an owner history that reads the property dropped on line 34, so that its absence changes an asserted result, and assert on the result.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/geometry.oracle.test.ts, /Users/kyle.mathews/programs/typography-next/oracles/theme-style.oracle.test.ts

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| exterior profile | 3 |
| reference scale | 2 |
| valid return | 1 |
| user advance | 1 |