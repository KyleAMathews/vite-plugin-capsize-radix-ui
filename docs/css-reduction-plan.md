# Compatibility and CSS reduction plan

Keep the declared browser versions as stable-release gates. While compatibility or platform setup is blocked, continue independently tested bug fixes and emitter reductions. Experimental snapshots retain their documented limits.
The existing appearance score, authored sizes and line heights, profile protection,
spacing relationships, native size choices, explicit overrides and SSR behavior
remain the contract. Keep independent oracle review after each implementation slice.

## Work order

1. Repair reference-provider oracles and failure reporting. Distinguish bundled
   Inter defaults from complete and incomplete custom reference tables. Preserve
   child diagnostics even when a result is absent or truncated. Tie clean, faulty
   and restored receiving builds to their actual source and font assets.
2. Replace unsupported critical CSS while keeping baseline placement, profile
   reserves, nested/reentrant theme ownership, relative code sizing and focus
   frames. Small distinguishing experiments precede an emitter change. A supported
   replacement must pass the existing laws; changing a browser label is not a fix.
3. Receive actual Safari and Windows Edge with exact source/font transport.
   Establish the screenshot/caret instrument before judging product paint. Keep
   browser acquisition, instrument failure and typography rejection separate.
4. Finish resource-specific fallback lifecycle behavior. Check intermediate face
   loads, failures, warm caches, prepared input aliases and body/code combinations.
   Preserve authored geometry and report residual wrapping or movement.
5. Reduce emitted CSS in measured steps, then repeat the rendering and browser
   checks on the compact implementation.

The detailed gates are in [the implementation queue](implementation-queue-20261124.md).
Record a decision or external setup blocker in [the help log](decisions-needed.md)
and continue work that does not depend on it. Preparing a runner or documenting
an alternative does not count as successful receiving.

## Emitter changes

First make a reproducible size report for a fixed scalar and three-snapshot
responsive fixture, including actual MUI SSR styles. Preserve source hashes and
the inputs. Report raw, minified, gzip and Brotli sizes separately; report font
payloads separately from typography rules.

Then make these changes one slice at a time:

1. Remove duplicate core emission and tokens for unrelated adapters. Keep every
   public token that the selected adapter promises.
2. Emit structural text, composition and control rules once. Supply changing
   sizes, corrections, line heights, reserves and spacing through local theme
   variables. Verify nested A→B→A themes, portals and updates before relying on
   that variable boundary.
3. Emit responsive changes as value differences instead of repeating a complete
   scalar stylesheet for each query. A query that changes a role or structure
   still needs the rules that express that change.
4. Share native adapter mappings where their semantics agree. Keep each
   framework's native step relationships, override priority and control geometry.

After every step, compare the same fixture's size and run the affected semantic
oracles, fault controls and independent review. Byte savings cannot substitute
for a rendering result. Minification is a separate last pass, not the planned
source of the 50× reduction.

## Fixed initial targets

The November24 planning baseline uses Inter body, Work Sans headings, Source Code
Pro, 16/18/20px responsive snapshots, no prepared input assets and no embedded
font bytes. The full source/input identity is retained in the task's
`work/css-plan-20261124/baseline.json` evidence.

| Adapter | Initial raw bytes | Maximum raw bytes for 50× |
| ------- | ----------------: | ------------------------: |
| Radix   |           925,412 |                    18,508 |
| Base UI |           479,056 |                     9,581 |
| shadcn  |         1,081,268 |                    21,625 |

The reusable `scripts/measure-typography-css.mjs` now reproduces these exact
baselines and measures actual MUI SSR output. Its fixed native fixture plus core
CSS emits 5,560,204 bytes, giving a matching full-output target of 111,204 bytes.
The same native fixture without the adapter emits 73,683 bytes; the net addition
is 5,486,521 bytes. Preserve all three values rather than presenting subtraction
as a rule-level attribution or calling the stock result an irreducible floor.
See the [measurement record](evidence/css-size-20261124/README.md) for exact
fixtures, sources, compression metrics and independent reviews. No CSS has been
reduced by adding this measurement tool.

The targets are outstanding acceptance gates. No 50× reduction or complete
browser compatibility has been achieved by writing this plan.


## Behavioral boundaries for emitter refactors

Oracles protect observable typography, native framework controls and public API behavior. CSS rule layout, selector spelling, declaration expressions and formatting remain implementation freedoms. Structural diffs are useful diagnostics; they must not become correctness gates that reject a valid representation. Retain independent size/leading/spacing/source expectations, real receiving observations and explicit permitted outcomes. Test an alternate correct representation and incorrect behavioral alternatives when repairing an overly structural check.

The November25 scalar grouping slice and behavioral handoff evidence are recorded in [the grouping report](evidence/css-normalization-groups-20261125/README.md). The older public-surface structural gates still need an audit before deeper refactoring. Keep the original byte denominators above; current savings are partial progress.


The next native slice removes guarded equal normalization copies from MUI responsive typography roles:5,405,005→3,802,385rawbytes, with scalar unchanged. [Reviewed source/behavior/size record](evidence/mui-responsive-invariants-20261125/README.md). Continue to track all four size measures: gzip improves here while Brotli grows. This does not meet or reset the original111,204byte MUI target.


### November 25 — local code-scale reduction

Completed local denominator factoring with original-element capture preserved. Responsive MUI3,802,385→3,516,383rawbytes; Radix580,592, BaseUI301,879, shadcn585,422. Original50×targets stay fixed and unmet. Before/after626code checks and227SSRneighbors pass; three semantic faults still reject after a reviewed receiver repair. That repair separates acquisition errors from product errors, with59fidelity checks,72neighbors, nine focused fidelity faults and real Chrome mount/sensor controls. Package/demo rebuilt;63studyfiles unchanged. Evidence: docs/evidence/code-scale-expression-20261125/README.md. Next: producer-local normalization bundle grouping, same-scope token receiving and remaining structural oracle-gate migration. Deferred product/platform choices remain non-gating.


### November 25 — normalization bundle reduction

Completed/reviewed original-element normalization bundle grouping. Three-snapshot raw CSS: Radix572,783; BaseUI281,014; shadcn564,557; MUI2,321,683 (−1,194,700 this slice). Before/after1185native,626code and fresh245source/recipe checks pass; valid metadata reordering and CRLF each245pass. Four selected CSS faults and three receiver-attribution faults reject; two independent closing reviews complete. Package/demo rebuilt;63studyfiles unchanged. Compatibility remains RED1206findings; original50×targets stay fixed. See docs/evidence/normalization-bundle-20261125/README.md. Next: same-value code-ratio grouping, behavioral structural-gate migration and native scalar factoring.


### November 25 — relative-code ratio grouping

Completed and independently reviewed same-element ratio grouping. Three-snapshot raw CSS is now Radix 438,188; Base UI 222,925; shadcn 506,468; MUI 2,263,594. Before/candidate 626 code,1,185 native,245 source/recipe and267 facade checks all pass with identical named results/reach. Four targeted serializer faults and three retained denominator faults reject; final package 35 passes, package/demo rebuilt,63 study files unchanged. Compatibility remains RED with 1,206 findings; original 50× targets remain fixed. Evidence: docs/evidence/code-ratio-grouping-20261125/README.md. Next: responsive native custom-property pruning with retained-SSR code receiving, conservative responsive footprints, behavioral surface migration and stale mixed-scope measurement repair. Deferred platform/renderer/observer choices remain non-gating.


### November 25 — native responsive custom-property pruning

Completed/reviewed native pruning with unchanged guards and fewer source lines. MUI three-snapshot output: 2,263,594→1,989,472 raw bytes; gzip 101,463→89,929. Seven other fixed outputs unchanged. Added retained-SSR responsive code receiving: final old/new 38 pairs and 245 source/recipe neighbors pass; 3 new and 3 retained faults reject. Receiver font/path/container premises and incidental font-size-adjust verdict gate repaired with explicit controls. Package 35 passes; demo rebuilt;63 studies unchanged. Compatibility remains RED with 1,206 findings and 50× targets remain fixed. Marked nested sx 11px priority and unwrapped-code scope boundaries remain visible in paired diagnostics and TODO. Evidence: docs/evidence/native-custom-pruning-20261125/README.md. Next independent source work: conservative responsive core footprints and remaining behavioral gate migration; investigate override/scope guarantees without quietly declaring them unsupported.


### November 25 — core responsive footprint reduction

Completed and independently reviewed the contiguous core reduction. Three-snapshot raw CSS: Radix 438,188 → 339,130; Base UI 222,925 → 160,143; MUI 1,989,472 → 1,926,690; shadcn remains 506,468. All scalar outputs unchanged. Paired 2,469 named checks per side, final package 35, types/lint/package/demo builds and 63 frozen study files verify. Added 24 exact-source Radix/Base UI histories after Arial-only receiving missed a wrong reference; independent model retains all 108 prior predictions. Full helper inventory: 41 keys, 25 registered kills, 16 allowed-representation/framework-open keys; no CSS-structure law or zero-gap claim. Original 50× goals and compatibility RED (23 sheets, 1,206 findings) remain. Evidence: docs/evidence/core-responsive-footprints-20261125/README.md.

Ready oracle-first work: same-element native sx physical-size priority; native inherit slant/metric consistency (preserving Code/Em mergers); surface gates replaced by rendered behavior with raw injection/failure fidelity; stale mixed-scope nominal expectations repaired under the adopted appearance score; staged core structural reductions. Research/prototypes are retained in task work/implementation-20261125/{native-override-investigation,surface-gate-migration,mixed-scope-model-repair,core-structural-next}. MUI shared-sheet factoring remains research-only because options-only native receiving regresses (HELP-007); it does not block these fixes. No release occurred in this slice.


### November 25 — same-element custom-property sharing

Completed the reviewed scalar serializer refactor. Equal custom-property values share their original matching elements within conservative owner runs. Different values remain barriers; scope, specificity, local typed captures, public tokens and authored typography relationships stay intact.

The frozen pair passes 3,322 checks per arm. Final combined sources pass 3,322 distinct checks, including 626 code checks on an independently matched module/font graph; 35 package checks, types, lint and package/demo builds also pass. New standalone TH/DT and public-token receivers reject missing font/alias rules without another adapter repairing the result. All previous 38 actual shared authored kills remain; candidate controls reject 41/42. Eight new generated alternatives, shared return-original and one emphasis fault remain framework-open; 54 shared generated keys were inventoried but not executed. No zero-gap claim.

| Three-snapshot CSS | Before | After | Original 50× target |
| --- | ---: | ---: | ---: |
| Radix | 339,130 | 321,418 | 18,508 |
| Base UI | 160,143 | 142,265 | 9,581 |
| shadcn | 506,468 | 472,074 | 21,625 |
| MUI core + native | 1,926,690 | 1,908,812 | 111,204 |

Raw CSS improves; gzip grows in four of eight scalar/responsive outputs and Brotli in all eight. Native MUI style hashes and all 63 frozen study files remain unchanged. Compatibility stays RED at 23 sheets / 1,206 findings. The original targets and browser floors remain fixed. Evidence: [custom-property sharing](evidence/core-custom-property-sharing-20261125/README.md).

Next are local typed-code capture templates and source coefficients, rendered facade/lifecycle coverage, and further independent emitter reductions. Deferred platform/renderer decisions remain logged and do not block these tasks. No release for this slice.


### November 26 — local code-capture templates

Completed the reviewed code-capture refactor. Scalar CSS now shares formulas while keeping the original typed capture and a small reference-size binding on each source element. Relative reductions, source/weight/slant selection, public JSON/helpers and native MUI role CSS remain unchanged.

Both implementations pass 728 matching checks. The final canonical run passes 102 changed-path checks; the 626 code checks are tied to the same source/dependency graph. All 35 package checks, types, lint and package/standalone DevTools/demo builds pass. The scalar-only shadcn gap found during review is covered by independent body/heading code and leading laws; actual selective faults now reject. Six source faults produce 20 primary semantic rejections. Exact operator accounting retains 35 kills, 25 allowed binding representations, one private-input gap and one unowned Symbol warning; no zero-gap claim.

| Three-snapshot CSS | Before | After | Gzip before → after |
| --- | ---: | ---: | ---: |
| Radix | 321,418 | 229,267 | 28,841 → 17,897 |
| Base UI | 142,265 | 123,135 | 14,161 → 10,013 |
| shadcn | 472,074 | 461,338 | 26,846 → 24,782 |
| MUI core + native | 1,908,812 | 1,889,682 | 87,271 → 83,293 |

All eight scalar/responsive raw, gzip and Brotli outputs improve and match the received candidate hashes. Native MUI CSS hashes and all 63 frozen study files stay unchanged. Compatibility remains RED at 23 sheets / 1,206 findings, and the original 50× targets remain unmet. Evidence: [local code captures](evidence/core-code-bindings-20261125/README.md).

Next: guarded source-ratio simplification, further native emission research and reviewed live-DOM facade receiving. No release for this slice.


### November 26 — source/code ratio simplification

Completed and independently reviewed guarded unit-reference source/code ratios. Authored size, line height, source selection and physical code captures remain intact; extreme numerical paths keep the earlier calculation. Paired receiving passes 1,681 distinct checks per arm. Final-source verification includes 415 fresh root checks plus 1,266 explicitly reused candidate identities, 35 package checks, types/lint and rebuilt package, standalone DevTools and demo. Six actual source faults reject under existing behavioral laws. No law or tolerance changed.

| Three-snapshot CSS | Before | After | Original 50× target |
| --- | ---: | ---: | ---: |
| Radix | 229,267 | 201,793 | 18,508 |
| Base UI | 123,135 | 109,108 | 9,581 |
| shadcn | 461,338 | 450,047 | 21,625 |
| MUI core + native | 1,889,682 | 1,875,654 | 111,204 |

The original targets remain fixed and unmet. MUI native CSS strings/hashes change as ratio serialization changes; scalar MUI Brotli grows four bytes while its raw/gzip sizes improve. All 63 frozen study files remain unchanged. Compatibility stays RED at 23 fixtures / 1,206 findings. The 28 open candidate operator entries, 82 unexecuted unchanged sites and HELP-008 remain explicit; this is bounded preservation evidence, not a zero-gap or browser/OS/fallback certification. See [source-ratio evidence](evidence/core-source-ratio-20261126/README.md).

Next: fix native control source/code relationships before further native factoring, complete behavioral lifecycle receiving, and investigate remaining independent emitter opportunities. Blocked choices stay logged. No release occurred for this slice.


### November 26 — shadcn native utility order and capture sharing

Completed and independently reviewed two slices: recognized Tailwind utilities now follow the pinned native precedence, and code capture formulas are shared within their original utility media blocks. Original-order RED rejects two cases; the corrected order and compact implementation pass. Canonical receiving passes 58 fresh checks, alongside 753 explicitly reused legacy identities (811 distinct, not a fresh whole-file run), plus 35 package checks. Types, targeted lint, package, standalone DevTools and demo builds pass; all 63 frozen study files are unchanged.

Three-snapshot raw CSS: Radix 201,793; Base UI 109,108; shadcn 291,233 (down from 450,047); MUI core+SSR 1,875,654. The original 50× targets remain fixed and unmet. Compatibility remains RED: 23 fixtures / 1,206 findings. Selected generated campaigns kill 20 before / 31 after; 72 other sites remain unexecuted. Generic DIV mixed-line period defects remain open. No experimental native-control patch or release is implied. See [reviewed evidence](evidence/shadcn-utility-order-capture-sharing-20261126/README.md).

Next: repair native Heading/control source-size ownership, receive the compact native implementation, then finish the rendered lifecycle gate and release checks. Oracles constrain observable guarantees; selector/variable/serialization choices remain implementation freedoms.


### November 26 — adopted native source/code sizing and compact native emission

Implemented/reviewed native source/code sizing for MUI Small/Medium/Large and Radix defaults, sizes and five responsive prefixes, inherited weights and Heading/Em mergers. Independent Button1..4/Heading1..9 props preserve installed native size ownership; Text9 remains a control against a blanket highest-size rule. Source absolute dimensions and the0.92 code relationship are checked separately. No new public theme setting or CSS representation law was added.

The immutable42-file graph is adopted exactly, including accepted shadcn9f. New native94 and actual original-helper/range faults enforce the repair. Original/expanded730 checks pass in three files; code626 and selected specialized104 pass. The raw unfiltered specialized experiment remains984pass/111fail (35 reach,76 leading/frame/evidence), with only three representative failures reproduced on the old corrected reference. A separate model/driver successor is in progress; these failures are neither hidden nor counted as green. Final canonical types/lint, package/standalone DevTools/demo builds, maintained94 and package35 pass. All63 study files are unchanged. The exact-source rendered lifecycle run passes271/271; closing audit/migration is tracked separately.

| Three-snapshot CSS | Current raw bytes | Original50× target |
| --- | ---: | ---: |
| Radix | 764,925 | 18,508 |
| Base UI | 114,740 | 9,581 |
| shadcn | 308,738 | 21,625 |
| MUI core + native SSR | 2,120,724 | 111,204 |

The native correctness repair increases CSS compared with the earlier incomplete native implementation; its compact form is smaller than the full corrected reference. All eight current outputs match the reviewed candidate. The original targets remain unmet. Compatibility remains RED23/1206; platform/fallback/renderer decisions stay logged. Evidence: [native source ownership](evidence/native-control-size-ownership-20261126/README.md). No publication is implied by this adoption entry.


### November 26 — final responsive layout repair and release checkpoint

The current source is the independently accepted `c7fca800` graph. Configured Heading/Text leading and block protection now follow native responsive size changes. Inline Text does not gain block padding. Explicit leading, code-block ownership, exterior spacing, and inherited-role size behavior remain protected. The new oracle rejected the unchanged predecessor under all three layout laws; four actual source faults fail their intended checks. Measurement-marker artifacts and withdrawn mixed-period claims are retained separately.

Fresh canonical checks pass: 296 native source/layout checks, 271 rendered lifecycle checks, 35 package checks, types, targeted lint, package/standalone DevTools/demo builds. All 63 frozen study files are unchanged. The final lifecycle run and its source/cleanup/reach/calibration records were independently accepted. The maintained 33-file behavioral overlay replaces serialization gates without fixing private variable or selector representation.

Current three-snapshot raw CSS is 1,039,374 bytes Radix, 117,066 Base UI, 313,260 shadcn, and 2,131,186 MUI core plus native SSR. Original 50× targets remain fixed and unmet. Radix is larger than the original incomplete baseline after adding correct native size, inheritance, and responsive geometry. The CSS analyzer confirms duplication remains; a minifier alone is insufficient.

Compatibility remains RED at 23 fixtures / 1,566 declaration findings. Unsupported feature groups are unchanged from the earlier 1,206 report. HELP-009 remains an actual policy choice; no Em/Quote leading writer was added. Marker-free mixed-font period verification and Code/Kbd native-role receiving remain technical follow-ups, not confirmed regressions or automatically new approval gates. Platform, renderer, idle-font, and MUI delivery choices stay in the decision log.

Evidence: [responsive layout](evidence/native-responsive-layout-20261126/README.md), [final behavioral gates](evidence/behavioral-css-handoff-final-20261126/README.md), and [inherited source sizing](evidence/native-inherited-sources-20261126/README.md). Publication is recorded separately once installed archives are accepted.
