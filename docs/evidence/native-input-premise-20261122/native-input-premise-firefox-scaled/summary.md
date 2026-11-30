# Oracle check report

Run 43bf52f62087. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **0 gaps**. 1 mutants are in functions no oracle owns (warnings).

## Baseline

```text
oracle-gaps: baseline pass oracles/native-input.oracle.test.ts: 13 tests, 403 skipped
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

None.

## Unowned (warnings)

No oracle's `owns` call tree contains these functions, so no test judges them.

### fn createControlLabelStyle (src/typography/control-layout.ts): 1 mutant

- Unowned: `` src/typography/control-layout.ts#createControlLabelStyle:field-drop:return { display : `block` , "text-box" : `trim-both cap alphabetic` , "padding-block-start" : `max(0px, calc(${ above } - 1 cap ) ) `,
    "padding-block-end": below,
    // Center the reference line box, rather than its asymmetric ink padding.
    // The browser can retain a larger cap edge; compensate for that too.
    "margin-block-start": ` calc ( ( 1 lh + $ { cap } em ) / 2 - max ( 1 cap , $ { above } ) ) `,
    "margin-block-end": ` calc ( ( 1 lh - $ { cap } em ) / 2 - $ { below } ) `,
  } ``

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|