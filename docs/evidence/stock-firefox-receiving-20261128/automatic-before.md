# Oracle check report

Run 345997beb73d. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads.

36 mutants (0 authored). 33 killed by a law on a reproducible route, 0 crashed production, **3 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/browser-launch.oracle.test.ts: 603 tests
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

### fn receivingBrowserChoice (oracles/browser-launch.ts)

- **not-judged**, line 14: `` Error(`Unsupported receiving engine: ${requested}`) `` → ` undefined `
  - Key: `` oracles/browser-launch.ts#receivingBrowserChoice:value-undefined:throw Error ( `Unsupported receiving engine: ${ requested } `) ``; rerun: `--only oracles/browser-launch.ts:M6`
  - Make a law in `receiving-browser-identity > {"requested":undefined,"environment":"invalid","file":"","channel":"","foreign":false}` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/acquisition/evidence/automatic-before-package/oracles/browser-launch.oracle.test.ts
  - Changed observations in: receiving-browser-identity > {"requested":undefined,"environment":"invalid","file":"","channel":"","foreign":false}; receiving-browser-identity > {"requested":undefined,"environment":"invalid","file":"","channel":"","foreign":true}; receiving-browser-identity > {"requested":undefined,"environment":"invalid","file":"","channel":"chrome","foreign":false}
- **not-judged**, line 23: `` Error(`Unsupported receiving product ${channel} for ${eng... `` → ` undefined `
  - Key: `` oracles/browser-launch.ts#receivingBrowserChoice:value-undefined:throw Error ( `Unsupported receiving product ${ channel } for $ { engine } `) ``; rerun: `--only oracles/browser-launch.ts:M16`
  - Make a law in `receiving-browser-identity > {"requested":undefined,"environment":undefined,"file":"","channel":"unknown","foreign":false}` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/acquisition/evidence/automatic-before-package/oracles/browser-launch.oracle.test.ts
  - Changed observations in: receiving-browser-identity > {"requested":undefined,"environment":undefined,"file":"","channel":"unknown","foreign":false}; receiving-browser-identity > {"requested":undefined,"environment":undefined,"file":"","channel":"unknown","foreign":true}; receiving-browser-identity > {"requested":undefined,"environment":undefined,"file":"/test/browser","channel":"unknown","foreign":false}
- **not-judged**, line 25: `` Error(`Choose a receiving executable or product channel, ... `` → ` undefined `
  - Key: `` oracles/browser-launch.ts#receivingBrowserChoice:value-undefined:throw Error ( `Choose a receiving executable or product channel, not both` ) ``; rerun: `--only oracles/browser-launch.ts:M20`
  - Make a law in `receiving-browser-identity > {"requested":undefined,"environment":undefined,"file":"/test/browser","channel":"chrome","foreign":false}` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/acquisition/evidence/automatic-before-package/oracles/browser-launch.oracle.test.ts
  - Changed observations in: receiving-browser-identity > {"requested":undefined,"environment":undefined,"file":"/test/browser","channel":"chrome","foreign":false}; receiving-browser-identity > {"requested":undefined,"environment":undefined,"file":"/test/browser","channel":"chrome","foreign":true}; receiving-browser-identity > {"requested":undefined,"environment":undefined,"file":"/test/browser","channel":"msedge","foreign":false}

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| browser identity | 33 |