# B: private code-capture binding optimization

The candidate reduces emitted CSS while preserving the current typography
behavior. Only the private scalar/snapshot serializer changes; public JSON,
flat helpers, font inputs, sizing coefficients, leading and spacing remain
unchanged. Both the original numeric representation and the candidate pass the
same behavioral receivers. No emitted-expression, selector, variable, byte-count
or work-bound requirement was added to an oracle.

[Independent review](review-b/bounded-independent-review.md) accepts the exact
`d194bb38` candidate and receiving changes within these recorded bounds.

This is scratch evidence and promotion staging. The parent owns canonical
adoption, final combined checks and release readiness. No canonical files or
packages were changed here, and no dependencies were installed.

## Exact production and promotion inputs

- Candidate: [candidate-stylesheet.ts](candidate-stylesheet.ts), SHA256
  `d194bb381a09b71d19d8dde64fca066bd23692b2bbf8ec5665bad8ee9278d7f7`.
- Before: [before-stylesheet.ts](before-stylesheet.ts), SHA256
  `1cb81d621b38528ae6cda28f5ad880582e0e1db954b4f706d73b8393c4051e79`.
- [promotion/manifest.json](promotion/manifest.json) stages the one production
  file and thirteen oracle/support files. It records current canonical hashes
  so the parent can detect concurrent changes before applying anything.
- Both arms use common A1 serializer `622fbdec` and MUI source `a870fd53`.
  Canonical A1 is formatted `7f02ee9c`; the normalized emitted-JS/graph proof is
  in [code-graph-proof.json](code-graph-proof.json). Do not replace canonical A1
  with the raw common research file during B promotion.

The helper retains typed length captures on each original matching element.
It replaces repeated complete numeric or explicit-size captures with a shared
formula and a local reference operand. Relative `1em` sub/sup captures, aliases,
incomplete rules and registrations retain their existing behavior. It does not
hoist a computed typed length to an ancestor.

## Positive receiving and preservation

[final-receiving-summary.json](final-receiving-summary.json) verifies **728
matching distinct case identities per arm**, from these separately recorded
healthy gates:

| Gate | Before | Candidate |
|---|---:|---:|
| Full code rendering | 626 | 626 |
| Source-token consumers | 18 | 18 |
| Facade, including actual default `toString()` | 52 | 52 |
| Isolated core/Radix/Shadcn sources | 17 | 17 |
| Sole-Shadcn inline code and leading | 15 | 15 |

No single combined 728-check invocation is claimed. Production stayed immutable;
ownership metadata, the added default entry, a semantic model formulation with
identical predictions, and final facade formatting are recorded separately.
Original 49 facade checks remain, with three default-entry registrations
added. Original isolated six histories remain, with three sole-Shadcn histories
added. The last scalar-code owner adds separate lowercase and leading checks;
it does not edit those nine histories or their seventeen checks.

[approved-input-deltas.json](approved-input-deltas.json) verifies the 996-file
freeze plus both supplemental five-file owners, with no unaccounted drift.
[default-options-delta/proof.json](default-options-delta/proof.json),
[semantic-model-delta/manifest.json](semantic-model-delta/manifest.json) and
[facade-formatting/proof.json](facade-formatting/proof.json) bind those explicit
changes to the executed sources. Facade formatting has the same TypeScript AST;
the executed preformat file remains available.

[audit.json](audit.json) has **962 passed / zero failed** preservation controls:
234 themes, 936 unchanged public JSON/helper comparisons, 210,600 numeric and
42,120 explicit captures reconstructed. Maximum arithmetic difference is
`1.42e-14`; independent default-code outline reconstruction differs by at most
`3.20e-14`. Relative captures and registrations remain unchanged. These controls
support the behavioral evidence; they are not new required CSS shapes.

[static-controls/results.json](static-controls/results.json) records successful
production and supplemental TypeScript checks and lint of all twelve promoted
TypeScript files. Two initial facade formatting errors and their correction are
preserved separately.

## Negative evidence and receiver repairs

Four actual-source faults—wrong reference, ancestor reference, repeated role
scaling and lost reduced capture—produce sixteen primary registered glyph-law
rejections in [fault-receiving/](fault-receiving/). Source-transform hashes,
checkpoint, expected values and actual observations are retained. Earlier
JSON-only failures lacked the law cause and remain uncredited in
[fault-receiving-json-only/](fault-receiving-json-only/).

Review then exposed a real receiver gap: corrupting only scalar-path code
captures passed all 91 existing selected checks. That exact first survivor is
preserved in [scalar-code-fault/initial/](scalar-code-fault/initial/). The added
sole-Shadcn receiver independently loads exact source/code fonts and measures
actual source and inline-code runs in both paragraphs and headings. It checks
the adopted 92% lowercase relationship and authored leading separately.
Unverified helper estimates may be null or finite positive; no fallback formula
is prescribed, while actual rendered glyphs must remain finite positive.

The same generic scalar fault now produces two primary lowercase-law rejections
(body code `0.964px` versus expected `15.427px`). A separate heading-only source
fault produces two primary rejections, including h1 code `0.911px` versus
`29.161px`. Both keep all six leading checks green. Their three derivative
calibration failures apiece are recorded but are **not** additional law kills.
See [scalar-code-fault/registered/](scalar-code-fault/registered/) and
[scalar-code-fault/heading-registered/](scalar-code-fault/heading-registered/).
The six authored source faults therefore give twenty primary semantic
rejections in total.

## Operator evidence and remaining framework gaps

The full 91-check source campaign and the separate new 15-check source campaign
are joined by exact source key in
[union-operator-accounting.json](union-operator-accounting.json). This is a
compositional evidence join, not an invented combined CLI run.

| Source | Reproducible law kills | Framework-open | Unowned Symbol |
|---|---:|---:|---:|
| Before: 17 keys | 15 | 1 | 1 |
| Candidate: 62 keys | 35 | 26 | 1 |

[final-operator-accounting.json](final-operator-accounting.json) preserves all
51 new, 11 shared and six removed keys. All five previously killed shared keys
remain killed. Sole-Shadcn receiving now rejects the five scalar CSS-loss faults
previously healed by MUI CSS. The real default public entry rejects the snapshot
optional-options fault.

Twenty-five remaining helper keys select original/pass-through/local formula
representations. [survivor-algebra.json](survivor-algebra.json) checks each on
936 producer inputs and 966,420 captures, with zero errors; every key, clause,
representative input and limit remains recorded. Current producers couple source
ratios with corresponding same-element captures. These bounded results are not
kills and do not prove every hypothetical typed private input safe.

The other gap is the private scalar optional-options guard: current Shadcn
callers always supply their options object. It is distinct from public default
`toString()`. No public Symbol API or CSS-shape law was invented to kill it.
The internal Symbol warning stays visible. The narrower 15-only campaign's
unowned and unreached sites also remain in its raw report; existing rejecting
laws in the broader campaign are not erased by that narrower scope.

## Exact complete-output benchmark

All eight outputs improve raw, gzip and Brotli size. Native MUI role stylesheet
hashes remain unchanged. Inputs and complete CSS files are in
[size-before/](size-before/) and [size-candidate/](size-candidate/).

| Adapter | Snapshots | Raw before → after | gzip before → after | Brotli before → after |
|---|---:|---:|---:|---:|
| Radix | 1 | 133,581 → 107,570 | 11,558 → 8,051 | 7,326 → 5,768 |
| Base UI | 1 | 63,232 → 59,653 | 6,287 → 5,614 | 4,652 → 4,239 |
| shadcn | 1 | 156,596 → 153,017 | 9,422 → 8,728 | 5,798 → 5,389 |
| MUI complete | 1 | 962,262 → 958,683 | 32,652 → 32,051 | 14,742 → 14,531 |
| Radix | 3 | 321,418 → 229,267 | 28,841 → 17,897 | 14,325 → 9,646 |
| Base UI | 3 | 142,265 → 123,135 | 14,161 → 10,013 | 7,597 → 6,251 |
| shadcn | 3 | 472,074 → 461,338 | 26,846 → 24,782 | 10,087 → 8,752 |
| MUI complete | 3 | 1,908,812 → 1,889,682 | 87,271 → 83,293 | 23,088 → 22,357 |

The original fixed 50× denominator is unchanged. This work does not claim that
the overall reduction target is achieved. All browser receiving here uses
installed Google Chrome; existing browser/OS compatibility limits remain open.
Initial registration, sandbox launch, working-directory and benchmark setup
failures remain preserved and are not semantic product failures or law kills.
