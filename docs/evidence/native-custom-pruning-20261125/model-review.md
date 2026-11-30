# Responsive native-code model review

**Verdict: the draft's ideal glyph-advance, source-face and cumulative recipe predictions are correct within its stated finite path grammar.** I found no algebraic or role-mapping defect. The model is suitable to carry forward into the permanent model/driver/check design, subject to the receiving premises and bounded limits below. It is not production receiving, oracle GREEN, a numeric browser-error allowance or a native-pruning proof.

This was a read-only model review. I inspected the plan, current model and model-check code/data, the adopted automatic-code and responsive documentation, existing independent code/recipe models, public role mapping and current native path as compatibility corroboration. I ran only arithmetic/data/hash checks; no canonical file, model, build or browser was changed or run. The reviewed model hash is `cbb6f5eeea1f796c8fddf2f877915576d38380c7d301b65563f5be3864e53c33`, matching `model-check.json`.

## Authority and role reconstruction

`docs/typography-engine.md` specifies92%of the surrounding role's actual normalized lowercase height, one adjustment across repeated code nesting, natural code proportions, and compiler-owned sub/sup reductions retaining source geometry. Its numeric leading is reference size times authored ratio. `docs/component-integrations.md` maps body1 to native size3 and h1 to heading size7; the documented nine steps put those at exponents0and1. The existing independent code oracle uses those same public role relationships. The current MUI role mapping agrees; it is corroboration, not the expected-value source.

`docs/responsive-recipes.md` makes thresholds inclusive and patches cumulative: omitted fields retain earlier authored values. No `Typography.atWidth`, generated CSS, pruner output or computed size is needed to predict these fixed inputs.

Writing F0/F1 for the family assignment chosen by `reverse`, the independently reconstructed schedule is:

| Selected widths | Base / ratio | Body source / weight | h1 source / weight | Body1 / h1 reference sizes | Body / heading line distance |
| --- | --- | --- | --- | --- | --- |
|599 |16 /2 |F0 /400 |F1 /700 |16 /32 |23.2 /35.2 |
|600,601,899 |18 /2 |F1 /700 |F0 /400 |18 /36 |26.1 /39.6 |
|900,901 |18 /1.5 |F1 /400 |F0 /700 |18 /27 |26.1 /29.7 |

The900patch retains both the18px base and swapped families from600; it resets the two weights and changes only the ratio among size fields. Returning901→899restores the middle state; the final599restores the complete initial source/weight/size state. The draft matches all ten checkpoints `[599,600,601,899,900,901,899,601,600,599]`. In particular, h1 at900is27px reference, not24or36. Body line distance stays26.1across900even though its weight changes; a line-only check would not establish that source-face update.

Before implementation, freeze these literal **authored recipe inputs** in a test-free input helper for the driver. A second selector formulation is a simple fold: start from the initial fields, apply the600patch when eligible, then the900patch when eligible. Sharing those literal inputs is sound; sharing the model's selected result as the driver's per-width theme would erase the retained-SSR boundary.

## Second formulation of expected width

Let R be the role's reference size, d the number of sub/sup boundaries, and for source face s let x_s, U_s and μ_s be shaped x height, units per em and the adopted mean visible width. For code face c let a_c be its shaped `Agypqj` advance, x_c its shaped x height and U_c its units per em. Define the fixed reference score

`K = (1118/2048)^(5/8) × ((214949/238)/2048)^(3/8)`.

The draft obtains physical source em, converts source lowercase height to code em and converts that to code advance. An independent collapsed formulation cancels both units-per-em terms:

`expectedAdvance = R × (3/4)^d × (23/25) × K × (x_s/μ_s)^(3/8) × (a_c/x_c)`.

This formulation uses neither the production logarithmic normalizer nor the draft's `physical()` call. It also shows two important consequences: code-face appearance normalization must not be applied a second time, and the code face keeps its own natural advance-to-lowercase ratio. Different code fonts do not owe equal widths.

I evaluated that formula from retained trusted anchor records keyed by the independently selected family/weight/style, not from the draft's expected resource field. I selected recipe state by literal patch fold and selected final face by walking each path's operations, rather than using `tags.includes`. Against all recorded outputs:

-16histories,160phases,3,200samples and16distinct face resources reconstructed.
- No width, family, weight, style, source-resource, code-resource or line prediction disagreement.
- Maximum absolute advance difference `5.684341886080802e-14`; maximum relative difference `5.949023889234614e-16`.
- Independent advance range21.23351846143372through129.92572275298696, agreeing with the model-check summary to floating-point precision.

These are arithmetic agreement bounds, **not browser tolerances**. `model-inputs.json` contains model predictions despite its filename; it is an audit receipt, not an independent golden or a permanent oracle's expected-value source.

The selected retained anchors have `synthesis:none`, the `latin-prose-ui-v1` appearance metric and positive `Agypqj` advances. The16corresponding local400/700normal/italic font files exist, and their byte hashes agree with the referenced resources. This supports the draft's real-italic input premise. It is not proof that a future browser loaded or selected those bytes; that remains a receiving obligation.

## Path and emphasis challenge

All current strong/em operations precede the first code boundary. With only400/700role weights, strong selects700, em selects italic, and those two operations commute for the expected face. `tags.includes` is therefore correct for this grammar. It should not silently become the rule for a future path containing another native source role or weight reset.

Each sub/sup contributes0.75, whether it occurs before substitution or inside code. Repeated code boundaries contribute no additional0.92factor. Consequently the draft correctly predicts:

- `reduced-sub`, `reduced-sup` and `nested-code` equal in advance for the same role/depth, while their positions may differ.
- `strong-em` and `em-strong` equal in advance and face.
- `source-reduction` and `code-reduction` equal in advance when their final700italic face and reduction count agree, despite different topology.
- For a path containing the depth-controlled reduction run, depth3 is0.75²of depth1for otherwise identical inputs. Unreduced paths are independent of depth.

These relations are useful bound calibrations and do not constrain emitted selectors or formulas. They should supplement the independent numeric prediction, not replace it. The scalar code owner already covers broader emphasis/native-order permutations; this extension does not replace those histories.

## Required receiving premises and limits

### 1. Full-run shaping must be controlled and observed

The model predicts an **untracked complete `Agypqj` run**. MUI body1/h1 can otherwise inherit native nonzero letter spacing. The scalar code receiver's one-spacing subtraction is valid for its single `x`, not for a six-character run. Copying that subtraction would manufacture a model/measurement mismatch.

The parent has agreed that the new fixture will author the same normal shaping context used by source-token receiving and record/check it. Keep tracking and word spacing normal/zero, normal stretch, normal variation/features, the intended kerning/ligature profile, and no text transform. These are fixture premises; no production font-feature policy is proposed.

Record `font-optical-sizing` too. `font-variation-settings:normal` alone does not prevent automatic optical sizing on a face with an `opsz` axis. For these exact static/default-face inputs, either verify that such an axis cannot change the selected instance or explicitly disable optical sizing on the controlled specimen and record that premise. Do not claim arbitrary variable-axis or optical-instance coverage from these anchors.

### 2. Reductions must be compiler-owned

The0.75factor is the existing managed prose sub/sup rule, not a promise about arbitrary UA `sub` styling. Mount the intended marked scope, the returned semantic CSS and the managed prose context that supplies that rule, alongside real native MUI options. A ThemeProvider/Emotion-only scene or an unmanaged native `sub` cannot be judged against this reduction model without its stated premise.

The paths describe code descendants of body1/h1 source roles. They do not themselves cover native Typography rendered directly as `code`, other native role weights, code blocks or arbitrary nested foreign roles. Those remain with existing owners unless separately appended under the same laws.

### 3. Observe the query environment and active native source

`axis` correctly does not change numerical expectations. The driver must make it distinguishable: vary only the selected viewport or named outer container, hold the unrelated environment at a different threshold state, and record the actual CSS-pixel width of the queried environment. Do not record only the loop's requested width. The container must wrap the theme root and have controlled content-box geometry.

Observe active source family/weight at the native source role and the code target's family/weight/style, plus loaded exact resources. The MUI theme object's scalar metadata remains the base theme under SSR recipes; recomputing `atWidth` metadata at each step is not evidence that the retained native CSS selected the right source. Source/face provenance must reach the actual comparison if the new property claims it.

### 4. Retain the SSR boundary

One public packet, one native server render and one mounted markup/style set must supply all ten checkpoints. Width changes and forced layout may select the schedule; no per-phase recompilation, style replacement or remount may supply a missing update. Preserve source/asset identities and primary versus cleanup/acquisition error channels through the reviewed helpers. Loaded-font and page readiness precede the first measurement and are not wall-clock sleeps.

### 5. Ideal math needs an explicit engine/rounding boundary

The draft gives exact ideal advances and no renderer-error model. The existing scalar code model propagates Gecko rounding per assignment; code nesting and reduction order can have the same ideal answer but different stage-wise error bounds. Do not silently copy a single-glyph0.025px threshold to every full-run/multi-stage browser context or inflate a tolerance after a production failure. Declare the initial engine/OS and justify/calibrate its comparison bound. This review establishes no cross-engine or cross-OS receiving result.

## Bounded scope and useful challenges

The current model has16enumerated histories: two query axes, two fixed-per-history code fonts, two **source-family assignments** and depths1/3. `reverse` is not stylesheet order. It uses only two source families,400/700normal/real italic, body1/h1, two positive integer thresholds, numeric leading1.45/1.1and the ten listed descendant paths. It does not cover responsive code-family swaps, equal/fractional thresholds, empty schedules, missing/ambiguous face metadata, font-load/fallback transitions, other native roles, profiles/density, code blocks, portals or arbitrary raw overrides. Existing owners remain unchanged. The planned sx/class-only controls need their own adopted expected observations; these3,200samples do not already model them.

Meaningful proposed wrong results for the future registered check are:

- Lose the600base at900: h1 would use24instead of27reference pixels. The900neighbor and return checkpoints must reject it.
- Rebuild900from initial source families instead of retaining the600swap: source/advance/provenance should reject it even when body line distance stays26.1.
- Apply0.92again at the second code boundary: nested code/reduction targets differ while plain code can still pass.
- Use a source-em denominator inside substituted code, or freeze code scale on an ancestor: code-reduction-code and emphasized/native contrast targets expose wrong relative capture.
- Keep700or regular metrics when italic/weight changes select a different exact face: the real italic and source-swap phases distinguish the requested resource and full-run width.
- Make one measured advance or line distance wrong while leaving status positive: bind separate glyph and line corruptions to known enumerated histories so both observations must reach the intended law check.

All are proposed checks/faults, not executed kills. Failure must occur through the registered source/advance/line comparison; compilation, font transport, capture, timeout and host acquisition errors must remain distinct.

Design-evidence note: the piecewise600/900selection and face/path alternatives give the model more than one branch over the reused relationships. Before permanent registration, record the design-grammar trigger and the comparison made here: piecewise selection versus literal cumulative fold, and source-em conversion versus the units-cancelled advance formula. The parts already have witnesses (threshold neighbors/return, role, face, path, depth, axis control). This corrects the plan's “no new branch-per-law requirement” rationale without adding a law or requiring a new product decision.

The draft is a sound bounded independent mathematical model. Its next step is to write the permanent law/model/history/driver/check together under the existing guarantees, with the premises above explicit, then receive unchanged production before considering pruning or grouping changes. No new behavioral law, stylesheet shape requirement or production decision is requested by this review.
