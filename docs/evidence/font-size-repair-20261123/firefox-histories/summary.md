# Oracle check report

Run 931a9a1fbe01. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261123, pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **1 gaps**.

## Baseline

Provisional: 1 mutant is blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/font-rendering.oracle.test.ts: 49 of 49 tests failed
  failing: ` font-rendering-visible-lowercase > fixed seed 20261123: order cold `: ` Error: browserType.launch: Executable doesn't exist at /Users/kyle.mathews/Library/Caches/ms-playwright/firefox-1538/firefox/Nightly.app/Contents/MacOS/firefox `
  replay: vitest run --config oracles/font-rendering.vitest.config.ts oracles/font-rendering.oracle.test.ts -t '^font-rendering-visible-lowercase(?: | > )fixed seed 20261123: order cold$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/font-rendering.oracle.test.ts ` fails with no mutant active at ` font-rendering-visible-lowercase > fixed seed 20261123: order cold `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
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

- **blocked**, line 32: `` { "font-size": `${physicalFontSize(fontSize, font)}px`, "... `` → ` undefined `
  - Key: `` src/typography/text-style.ts#createTextStyle:return-undefined:return { "font-size" : `${ physicalFontSize ( fontSize , font ) } px `,
    "font-size-adjust": ` none `,
    "line-height": ` $ { fontSize * lineHeight } px `,
    "text-box": ` trim - both ex alphabetic `,
    "padding-block-start": ` calc ( $ { profile . above * cap + profile . bleed } px - 1e x ) `,
    "padding-block-end": ` $ { profile . below * cap + profile . bleed } px `,
  } ``; rerun: `--only typography/text-style.ts:M1`
  - Make `/Users/kyle.mathews/programs/typography-next/oracles/font-rendering.oracle.test.ts` pass with no mutant active, then check again: this mutant waits for it.

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|