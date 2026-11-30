# Oracle check report

Run b2205f413a6f. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **0 gaps**. 1 mutants are in functions no oracle owns (warnings).

## Baseline

Provisional: 0 mutants are blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/native-input.oracle.test.ts: 9 of 13 tests failed
  failing: ` native-input-placement > fixed seed 20261122: exact input face `: ` OracleViolation: native-input-placement violated at checkpoint "inputs" (law: placement). `
  law: ` placement ` at ` inputs `: ` radix-1 reference placement {"key":"radix-1","nativeBaseline":12.933334350585938,"inputHeight":19.883331298828125,"rowTop":0,"rowHeight":45.883331298828125,"height":21.883331298828125,"width":280,"baseline":14.033340454101562,"size":8.48438,"family":"\"inter\"","weight":"400","adjust":"cap-height 0.727539","measurement":{"status":"ready","resource":"sha256:8909904ab6c872eb994093482a88a28eca2cd9... `
  counterexample: ` {"font":"inter","base":12,"leading":0.8,"weight":400,"profile":"compact","override":0,"update":false} `
  replay: vitest run --config oracles/native-input.vitest.config.ts oracles/native-input.oracle.test.ts -t '^native-input-placement(?: | > )fixed seed 20261122: exact input face$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/native-input.oracle.test.ts ` fails with no mutant active at ` native-input-placement > fixed seed 20261122: exact input face `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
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