# Responsive code receiver review

The independent finite model and retained-SSR architecture are suitable for the intended strengthening. **Three receiving/enforcement gaps should be fixed before using this receiver as adoption evidence:** required exact-font coverage is not enforced, named-container histories do not distinguish a named query from an unnamed nearest-container query, and semantic reach is awarded from frame count alone. These are source-derived findings about the new receiver, not demonstrated typography defects or executed mutation survivors.

I read the canonical responsive-code oracle/model/receiver/configs, the existing code/recipe authority and independent models, `model-review.md`, `design-grammar.md`, trusted font-input construction and browser-history cleanup. I reread the installed review skill, glossary and checklist v1. I ran no tests, builds, browsers or production code and edited no canonical files.

The task began with one selected history passing. During inspection, the saved `before-responsive-code.json` completed: 38 passes, 0 failures, 0 pending, comprising 16 sizing cases, 16 leading cases and their reach/calibration/determinism checks. That is unchanged-production baseline evidence only. It does not establish candidate preservation, receiver completeness or fault sensitivity. The pruner and serializer remain unchanged in this reviewed checkpoint.

## Findings

### RRC-1 / P1 — Verify the complete real-face premise before font-law comparison

**Claim challenged:** every observed target uses the required exact normal/italic 400/700 assets, and acquisition defects cannot become typography-law kills.

`responsive-code-receiver.ts:249` validates each entry returned by `codeFontSources()` against an anchor. Its later receipt check compares the received count with that same supplied list and checks `loaded` status. There is no independently required descriptor/resource set. Removing one necessary source/code face—or returning an empty list—can satisfy those loops and count comparisons. Missing fonts can then select fallback faces whose geometry is rejected as a registered sizing failure.

There is also a concrete input-construction edge: `code-font-inputs.ts` adds an italic anchor with `synthesis:'oblique'` when no real italic resource exists. `responsive-code-model.ts:face()` accepts the first matching family/weight/style without requiring `synthesis:'none'` or uniqueness. This receiver promises real exact italics and authors `font-synthesis:none`. A synthetic anchor must not quietly stand in for that premise; computed `font-style:italic` alone does not prove an italic resource was used.

The current model carries `sourceResource` and `codeResource`, but the semantic check does not use those fields to require font coverage. Hashing all supplied entries establishes integrity, not completeness.

**Repair:** derive the finite required family/weight/style/resource inventory from trusted authored inputs and exact anchors, require one real (`synthesis:none`) anchor per required descriptor, and require exactly corresponding supplied/loaded descriptor/hash receipts before semantic comparison. Missing/duplicate/mismatched resources must reject as receiving/input failures, retaining their diagnostic, rather than become glyph-law violations. This can be a receiver precondition or a shared fidelity check; it need not become a product font-asset law or a new public API.

**Proposed controls, not run:** omit one required italic, omit one required 700 face, supply a duplicate descriptor, empty the source list, or replace a real anchor with its synthetic fallback. Each must stop at receiving-premise validation. A genuine production size fault with complete inputs must still reach the registered sizing comparison. ORC-005/010/014 apply.

### RRC-2 / P2 — A sibling container cannot distinguish named selection from nearest-container selection

**Claim challenged:** the named-container history receives the existing promise that the named outer container selects the schedule.

`prepare()` emits `#article` around all native targets and `#other` as a sibling. In a container history, `#article` is the only query-container ancestor of the targets. A wrong unnamed `@container (min-width:...)` therefore chooses the same ancestor and thresholds as `@container article`. Every current width/source/advance observation can pass while the name is ignored. Reading the unrelated sibling's 321px width does not supply a competing ancestor.

**Repair:** add a differently named fixed-width container between `#article` and the retained native targets, or an equivalent nested control. Keep its size in a different threshold state. Correct named queries must skip it; an unnamed/nearest-container query must select a different state. Preserve the outer content-box and unchanged-DOM width receipts. This is strengthening of the existing named-container recipe authority, not a new promise or an emitter-shape requirement.

**Proposed control, not run:** remove the name from the generated query while retaining valid CSS. The native source/advance comparison should reject it in a container history. A selector-text assertion is unnecessary. ORC-005/013/014 apply.

### RRC-3 / P2 — Derive semantic reach from received paths and states

**Claim challenged:** successful reach establishes inclusive/cumulative/return, real italic, nested-code and sub/sup capture paths.

`responsive-code.oracle.test.ts:76` returns all those states whenever an outcome has ten frames. It does not inspect actual widths, sample identities/styles, source transitions or authored path topology. For the leading property, the check also never requires the code sample set or source observations before that broad reach is credited.

The current source does construct the expected paths correctly. The gap matters because several paths intentionally have identical ideal outcomes: removing an inner code boundary can leave the same expected advance while no longer exercising code→reduction→code capture. Likewise, labeling a sample as nested does not prove the intended boundary was mounted. A geometry model cannot distinguish an omitted operation whose correct consequence is idempotent.

**Repair:** verify authored specimen ancestry/counts as a receiving premise, record a compact topology receipt if needed, and derive semantic reach from actual environment widths, required received samples/styles, source changes and those path receipts. History-only axes such as the selected input code font may remain history predicates. Tie the result lookup to the named `resized` checkpoint rather than relying on `trace[0]`.

This is validation of the fixture that supplies the history, not a law about production DOM shape, CSS declaration placement or private names. Do not make a valid pruner/grouping representation fail merely because it emits different CSS.

**Proposed controls, not run:** omit one inner code node while retaining its sample ID; omit a reduction boundary; retain ten frames but remove the relevant sample/path receipt; change a width without selecting the expected source. Missing fixture/history delivery should fail receiving/reach, while delivered wrong product geometry should fail its existing registered law. ORC-005/015 apply.

## Model and boundary reconstruction

The authority is already present: automatic inline code uses 92% of the surrounding role's normalized lowercase height, adjusts once through nesting, preserves natural code proportions and compiler-owned reductions; cumulative viewport/named-container recipes select native roles and leading. `docs/responsive-recipes.md` explicitly says MUI scalar metadata remains the base theme while responsive CSS controls rendered output. No new law or approval is needed to add this receiving combination.

For forward family order at 900px, the independent authored patch fold retains the 18px request and swapped families from 600px, changes ratio to 1.5 and sets body 400 / heading 700. Body1 is 18px reference; h1 is 27px reference. Expected line distances are 26.1px and 29.7px. An emphasized heading reduced three times before or between code substitutions has expected code lowercase height `.92 × .75³` times the normalized lowercase height of its 27px Josefin Sans 700 italic source. The code face's exact advance/x-height relation then predicts `Agypqj` width. No generated property or `Typography.atWidth()` value enters that prediction.

The model's `tags.includes` face choice is valid for these ten paths because every emphasis precedes the first code substitution and there is no later native weight reset. It must not silently become a general rule for additional ordering grammars. The independent model review's literal fold and units-cancelled formula reconstruct all 3,200 ideal predictions; those arithmetic comparisons remain distinct from browser tolerance and receiving.

The receiver correctly consumes actual MUI options directly through `createTheme` before one server render. It mounts returned packet CSS and extracted native CSS, loads font bytes before measurement, and retains code-node identity while changing only actual viewport/container widths. No client factory call, JSON callback transport or per-width React remount supplies a missing CSS update. The marked managed prose context supplies the authored .75 reductions.

Normal untracked shaping, normal variation/features/stretch, disabled optical sizing, no transform and automatic rendering are authored on the measured spans and recorded/checked. This addresses the single-x-versus-full-run mismatch from the model review without proposing a product font-feature policy. Complete font premise enforcement still needs RRC-1.

## Numeric allowance and false-kill handling

The permanent model declares the initial Chromium allowance before receiving:

`(.01 + (pathLength + 2) × max(1, codeEm) × 2^-20) × runAdvance/em + 1/64`

This separates hundredth-pixel font-size flooring, full-run advance/em scaling, conservative path-level f32 propagation and layout quantization. It does not import a single-x absolute threshold, read observed error, or inspect candidate output. The old .025 draft was unexecuted/scratch and is not the baseline criterion. I found no algebraic inconsistency in applying the stated envelope to this finite non-expanding reduction grammar. I did not independently establish a renderer/OS-wide error theorem or run a rounding calibration; the current claim stays limited to this initial Chromium receiver.

The saved passing baseline must not be used to widen that bound afterward. Keep a meaningful production wrong-scale/capture control alongside trace corruptions; a 10px corruption demonstrates that the comparison executes, not that every plausible pruner fault is detected.

Product construction errors are caught at explicit Typography/factory boundaries. Adapted native-host rejection is classified as product data only after the same fixed fixture renders with a stock theme. Font transport/hash, page evaluation, width delivery, node-retention and page-error failures reject as acquisition failures with the completed frame prefix and original cause. Cleanup uses the reviewed history helpers. That separation is sound in the inspected flow, apart from the unchecked missing-face case above. No executed receiver-fidelity fault result was supplied by this review.

## Checklist v1 disposition

| Requirement | Bounded review result |
| --- | --- |
| ORC-001 | Existing code and cumulative SSR authority reused. No production representation law needed. |
| ORC-002 | Expectations use trusted outlines/advances and independent power algebra; no production classifier, CSS or computed-size expectation. |
| ORC-003 | Law, finite histories, model, driver and checks are separate. Coverage/premise prose is substantially explicit. |
| ORC-004 | Complete finite 16-input enumeration; axes/path/depth contributions are recorded. Other old histories are retained. This is not a generated-schedule claim. |
| ORC-005 | Real MUI SSR and every resize are exercised. RRC-1/2/3 identify remaining premise/path/observation gaps. |
| ORC-006 | Separate advance and line corruptions are bound to enumerated history 0. Production and receiver-fidelity controls remain to be executed and classified. |
| ORC-007 | Generated fixed/random campaign trigger does not apply to this complete finite enumeration. Existing generated owners remain unchanged. |
| ORC-008 | No stateful model minimization; expected state is a pure function of authored input/width. |
| ORC-009 | Role/path/depth/axis concepts correspond to explicit authored source operations; no private output spelling is modeled. |
| ORC-010 | Existing cause/prefix/cleanup structure retained; exact asset completeness needs RRC-1 to prevent false font-law failures. |
| ORC-011 | The prior independent review provides literal patch-fold and units-cancelled advance formulations. |
| ORC-012 | This source-bound review separates saved baseline evidence, source findings and proposed controls; no closure claim. |
| ORC-013 | Neighbor widths distinguish inclusive/cumulative selection. Named-versus-nearest selection remains indistinguished until RRC-2. |
| ORC-014 | Actual bytes/styles/widths are received; required font completeness and competing named-container premise need RRC-1/2. |
| ORC-015 | States are declared, but RRC-3 must replace frame-count-only semantic reach. |
| ORC-016 | Both properties and corruptions are registered; no CSS-shape/unit assertion substitutes for them. |

`design-grammar.md` now records the actual branch-per-law trigger and compares the alternate formulations before adoption. The 16 histories do not cover code-font swaps, missing-face policy, native code roots, other roles/weights, paint, arbitrary schedules or the separate sx/class-only custom-root witnesses. Those remain with their existing guarantees and planned receiving work, not withdrawn support.

## Reviewed checkpoint

| Input | SHA-256 |
| --- | --- |
| Canonical responsive code oracle | `ffa0d4bd16ddb634b77969bbec2d71a6df65b0f300b78a1dad35251796692f48` |
| Canonical responsive code model | `fb127a187e00ed6d41e93aed967deb458958c43663752677d597a1e812ba56dd` |
| Canonical responsive code receiver | `24e0e5af828e67593183799a828de0b35099f1d970e9043c1ba2930a94c346bc` |
| Unchanged production pruner | `f9c5cf44279a1fba66cd27fbba2d4465753528202cff31c3bc122cae690808ed` |
| Unchanged adopted serializer | `108c4405bf7970dbb275b1f6630e94a683f3be78d5f38bf2e89efafb3f62d5f1` |

The baseline 38/38 is a useful start. Fix the receiving gaps, preserve that checkpoint and its bound, rerun unchanged production, and route meaningful faults through the strengthened receiver before treating any scratch pruner result as adoption evidence.
