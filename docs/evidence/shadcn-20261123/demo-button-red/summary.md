# Oracle check report

Run 41902d0122ec. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261123, pool threads; a partial run (--only or --sample).

1 mutants (0 authored). 0 killed by a law on a reproducible route, 0 crashed production, **0 gaps**. 1 mutants are in functions no oracle owns (warnings).

## Baseline

Provisional: 0 mutants are blocked by failing oracle files; the rest are judged.

```text
oracle-gaps: baseline fail oracles/demo-receiving.oracle.test.ts: 13 of 24 tests failed
  failing: ` demo-headless-native-button > fixed seed 20261123: base icon different faces update `: ` OracleViolation: demo-headless-native-button violated at checkpoint "mounted" (law: native button). `
  law: ` native button ` at ` mounted `: ` button composition differs: {"b":{"height":42,"labels":2,"icon":{"left":44.546875,"right":60.546875,"top":239.515625,"bottom":255.515625},"label":{"left":12.546875,"right":92.546875,"top":238.25,"bottom":277.484375}},"e":{"size":14,"body":"inter","heading":"inter","height":42,"primary":"rgb(168, 77, 52)"}} `
  counterexample: ` {"host":"base-ui","halfSize":28,"body":"inter","heading":"inter","leading":1.1,"shape":"icon","updates":false,"alternate":false} `
  replay: vitest run --config oracles/demo-receiving.vitest.config.ts oracles/demo-receiving.oracle.test.ts -t '^demo-headless-native-button(?: | > )fixed seed 20261123: base icon different faces update$'
oracle-gaps: baseline 1 of 1 oracle file failed (provisional)
oracle-gaps: blocked ` oracles/demo-receiving.oracle.test.ts ` fails with no mutant active at ` demo-headless-native-button > fixed seed 20261123: base icon different faces update `, so the mutants it owns wait for it: make it pass (its replay is above), then check again.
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

### fn TabList (demo/headless-components.tsx): 1 mutant

- Unowned: ``` demo/headless-components.tsx#TabList:binary-swap:return host === `shadcn` ? ( < ShadTabs . TabsList { ... attributes ( p ) } variant = "line" > { p . children } < / ShadTabs . TabsList > ) : ( < BaseTabs . List { ... attributes ( p ) } className = { `demo-base-tabs ${ p . className ?? `` } `}
    >
      {p.children}
    </BaseTabs.List>
  ) ```

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|