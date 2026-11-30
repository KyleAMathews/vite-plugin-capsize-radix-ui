# Automatic code-role typography — 2026-11-21

Inline code matches the surrounding role's outline-derived lowercase x height.
Widths remain natural. Blocks keep independent reference size and line height;
native nested roles retain those block dimensions and explicit weights/emphasis.
Spaced and unbreakable long lines scroll horizontally without soft wrapping.
The behavior is shared by semantic HTML, Radix and MUI.

`manifest.json` binds source, oracle, input and package hashes to the dirty base
commit. `source-oracle-snapshot.tar.gz` preserves the code-specific source/oracle
snapshot; font binaries are identified separately in `font-resources.json`.
No package installation or dependency workaround was performed for this slice.

## Evidence

- 644 checks per Chrome, Firefox and WebKit; 5,630 neighboring checks; 216 demo
  prose checks; types/lint/format/package bundles and declarations pass.
- Generated: 167/167 mutants killed on reproducible routes, no gaps or crashes.
- Authored: 22/22 mutants killed in a targeted regression replay, not a full
  random campaign. Both baselines pass 111 checks, 533 are skipped; no capture
  differences. Saved replay config adds existing `font crimson-pro` to the
  earlier filter because that is the causal witness for lost native code
  leading. The same edit is M66 in the full generated run. Canonical unchanged.
- Independent contract, raster/paint and composition reviews were evaluated;
  raw append-only material stays task-local. All 72 inventoried raw items have
  a latest disposition: 35 fixed, 24 duplicates, 4 accepted design, 3 stale,
  5 open testing/investigation notes and 1 narrowly refuted predecessor claim.

## RED / GREEN chronology

Logs preserve the final owned repairs: RED16 exposed nested native block-role
size/leading leakage (119 browser failures); GREEN17 passed 644. RED20 exposed
Radix Code-as-pre roots retaining inline normalization (130 browser failures);
GREEN21 passed 644. RED18 aborted in setup and RED19 had an absent-face model
premise error; neither is product RED or a mutant kill. After GREEN21 the dead
pre-only inline flags were removed; actual weight/style resets remain. Final
full generated and cross-browser runs bind that cleaned source.

A neighboring composition fixture now prevents accidental soft wrapping within
its two authored lines and observes their physical count. A 0.5px narrowing
reproduced the old baseline, while the fresh exact history passed: the original
environmental trigger remains unproven. No production spacing repair or wider
tolerance is claimed from that experiment.

## Exact-capture limitation

The full generated run has eight tool-excluded exact-capture routes. A separate
instrumented diagnostic has ten, with 132 scalar differences only in glyph
advance at ±1/64px. Every other observed field matches. Both raw versions pass
312 intended-route and 1,248 all-law rechecks using unchanged numerical bounds.
The browser cause is unresolved. No quantization, observation deletion or
comparison relaxation was applied. This supports a bounded numeric certificate,
not universal bit-identical browser measurements. Diagnostic classification and
recheck summaries are retained here; raw paired V8 traces and instrumentation
are archived task-locally and hashed by the review preservation manifest.

Remaining notes: variable instances, wider numeric side/field/extreme-size
coverage, malformed fixture-internal browser fields and separate composition
marker-neutrality investigation. No confirmed in-scope product defect remains
from these reviews. Font-ready tests do not certify fallback/loading stability.
The broader facade audit's ten unjudged mutants and one timeout stay open.

## Reproduction

From the repository root, with the preserved fonts and pinned dependencies:

```sh
pnpm exec vitest run --config oracles/code-roles.vitest.config.ts
pnpm exec oracle-gaps --package . --source src/typography/code-styles.ts,src/typography/code-roles.ts --config oracles/code-roles.vitest.config.ts --contexts 2 --seed 20261121 --out /tmp/code-generated-recheck
pnpm exec oracle-gaps --package . --source src/typography/code-styles.ts,src/typography/code-roles.ts,src/typography/typography.ts --config docs/evidence/code-roles-20261121/regression-replay.vitest.config.ts --mutants oracles/mutants/code-roles --contexts 4 --seed 20261121 --out /tmp/code-authored-recheck
```

The authored recheck command can also generate production mutants; to repeat
exactly the authored-only run, supply `--only` with the `authored:<id>` values
recorded in `authored/results.json` options.only. Original command options and
receiving histories are preserved in the result files. The original temporary
root replay config has been saved here and removed from oracles/.
