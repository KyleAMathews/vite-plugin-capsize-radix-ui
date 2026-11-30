# Independent challenge: scratch native face-adjustment prototype

Reviewed2026-11-23 under the already-read installed oracle-review skill/checklist/glossary. Scope: `native-face-prototype.cjs`, primary Chrome/Firefox results, and one bounded independently added inherited-label observation. No repository/shared script, production, oracle, documentation, assets or study changes. Evidence/source hashes are in `review-native-face-snapshot.json`.

## What the evidence supports

The prototype is a useful actual-component experiment. On its tested exact normal400and Inter500roles, face-adjusted aliases avoid the original-size advance mismatch while retaining nominal CSS size, em, explicit leading and reference label/frame placement within the measured layout rounding. This is evidence for an implementation candidate, not product adoption, an oracle GREEN, native paint certification, or all-face/italic coverage.

Primary Chrome results contain384rows per mechanism,312with exact selected-face evidence. Face mode's maximum original-size advance error is0.01352922px, versus1.19273345px on the cap path. Firefox face maximum is0.01249909px versus0.28629127px on cap. The Firefox data is an original-size precision comparison; the separate pure-CSS investigation established that its failure pattern is not Chrome's size-order sensitivity.

I paired cap/face results by family, phase, host and control key, not merely by nominal base (16occurs twice). All recorded CSS sizes,1em widths, line and frame-line values match across mechanisms. Chrome's largest frame-height/label-height/baseline difference is1/64px; Firefox's respective maxima are0.00001526/0.00001526/0.00097657px. The largest error against independent reference baseline `(frameHeight + nominalSize*1490/2048)/2` is0.015625px in Chrome and0.01484681px in Firefox. Data: `review-native-face-differences.json` and `review-native-face-geometry-summary.json`.

These differences should be interpreted against the independent reference relationships. The cap path already has wrong text scale in the Source Serif witness; matching its cap metric or glyph advance is not the success condition. Conversely, the subpixel frame/baseline differences are actual recorded changes, not exact equality. No comparison tolerance or production setting was changed by this reviewer.

## Distinguishing actual-native witness

To challenge whether copied computed properties hid a native-label difference, I made a scratch derivative restricted to Source Serif at base16, both mechanisms, adding one unstyled lowercase x span inside each actual protected label. The child inherits font family, weight, style, size and adjustment; none is copied onto it. Position/spacing/padding were neutralized so its advance is observable without changing the native label's flow.

Run/script: `review-native-inherited.cjs`; raw output: `review-native-inherited-chromium.json`. This is a bounded receiving probe, not a new oracle or broad sweep.

For the actual MUI large button, selected normal400face resource is `sha256:02194deb92d3975dd30e11a3824a1f1db32b48c93654e60560cb81ce8e7b5f95`:

| Observation | Cap adjustment | Face adjustment |
|---|---:|---:|
| Native inherited x advance |12.015625|10.828125|
| External copied-style x advance |12.015625|10.828125|
| Independent expected advance |10.82289155|10.82289155|
| CSS size /1em |17.1429 /17.140625|17.1429 /17.140625|
| Text and frame leading |20px|20px|
| Frame height |36|36.015625|
| Protected label height |42.640625|42.65625|
| Label baseline relative to frame |24.234375|24.25|

All inherited-label advances in that bounded probe equal their external copied-style collaborator. No page errors occurred. This supports the candidate mechanism inside actual labels, not merely in detached CSS probes. Inputs cannot contain the same child-span witness; their internal glyph baselines/paint/editing/placeholder behavior are not established here.

## Exact-face and missing-face boundaries

The312exact rows per mode consist of288normal400rows and24Inter normal500rows. The72missing rows are Radix button/icon500requests for Source Serif4, Work Sans and Libre Baskerville. There are no observed700or italic control rows, even though the loader registers some700/italic resources and the prototype uses700headings elsewhere.

Missing500cap-vs-face advance differences are expected to compare different unverified heuristics: current cap output uses its native missing-face fallback ratio; face mode lets the browser select an adjusted available face (typically400). The resource field correctly remains null for the500request. These rows must not be promoted to exact500certification or described as normalization regressions merely because their cap and face values differ. Whether a future product should preserve today's missing-face heuristic or intentionally change it remains a policy/design decision; this prototype does not decide that.

The exact normal400cases and Inter500are appropriate comparisons because both paths select supplied byte-identical source faces and target the same authored Inter-reference scale. A synthetic italic entry in the evidence catalog is not equivalent to loading a real italic face. Since observed control styles are allnormal, this experiment says nothing about an italic correction, slant synthesis or emphasis combinations.

## Probe limitations and interpretation hazards

1. **The fixture lowercase comparator is invalid for adjusted aliases.** Its DOM cap read already includes face adjustment; the subsequent large Canvas request uses the same adjusted alias, applying that descriptor again. Ignoring that returned lowercase field is correct for this exploratory probe. Do not claim registered oracle success until its independent receiving formulation accounts for the supplied face descriptor without double adjustment.
2. **The prototype's `fixtureStatus` field is absent, not successful.** It assigns `mounted.ok`, but the unchanged fixture returns `status`/`compiled` and geometry, not an `ok` field. JSON omits undefined. Existing scopes and rows plus no page errors support execution, but this is not an independently checked ready-status observation. Record `mounted.status` and adapter readiness in a future probe/driver.
3. **Some untouched fixture metadata measures fallback.** Compilation starts with the original public family, then JSON replacement aliases generated output; `h.font`/`h.headingFont` passed to mount stay original. The loader registers the target only under the alias, and the browser anchor registry is also alias-mapped. `trimInputs(h)` therefore asks for an unloaded original family with no matching alias anchor and can measure fallback. Its returned cap/ex table is not valid selected-source evidence here. Main control styles do use the intended alias, as recorded and independently checked. Neighbor/nested/default Inter contexts are not certified by this experiment, especially when Inter itself is the aliased target.
4. **Forced CSS is a scratch substitution, not integrated compiler output.** The `!important` no-adjust rule covers main roots and every descendant, including nested roots; global JSON string replacement is broader than a typed font-family rewrite. Neither proves production scoping, fallback behavior, emphasis/code ownership or a viable public/internal API. The current finite main-control observations remain useful; they are not proof of those other boundaries.
5. **Original-size advances are not literal paint.** Neither probe measures glyph raster height, clipping, caret/selection paint or arbitrary repertoires. The baseline marker establishes protected-label placement, not an editable input's anonymous glyph baseline. Frame-height observations do not measure frame width, icon spacing or text-overflow clipping.

## What geometry still needs a receiving decision

Face adjustment is preferable to naïve physical `font-size` substitution for preserving the existing reference em: the prototype shows nominal size/em/explicit leading retained. The earlier independent physical-size probe changed17.1429px reference em to19.0209px and unitless1.25leading from21.4286to23.7761px. Existing reference-em profile floors and baseline formulas would therefore need an explicit nominal/reference channel under physical sizing.

Face adjustment still changes font metrics. Native input minimums, `normal` leading, trim edges, metrics overrides and selected1cap/1ex must be checked at actual product checkpoints. The prototype covers one numeric-leading configuration and extended profile, not their whole domain. Its good reference-baseline and frame-height observations are encouraging within that domain. They do not authorize changing profile/leading relationships, overriding native control weights, or treating missing face data as exact.

Before adoption, the received alias must retain original resource/face/variation identity and its applied descriptor; old CSS adjustment must not run again. A source hash alone does not provide the source URL/bytes required to register a new face. Exact versus missing evidence, fallback and scope behavior need to survive an actual asset/adapter path rather than a blanket forced style.

The relevant oracle obligations remain ORC-002/005/011/014: independent expectation, actual receiving path and checkpoint, a second original-size formulation, and a valid handoff from source evidence to adjusted browser face. ORC-001/012 require the finite scope and unresolved paint/italic/missing500/input boundaries to stay visible. No new oracle or production repair was made, so this scratch experiment provides neither a new mutation kill nor bug-class closure.
