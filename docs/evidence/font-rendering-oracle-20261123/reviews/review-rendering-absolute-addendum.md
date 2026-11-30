# Absolute raster positive-premise review

2026-11-23 — independent bounded review by `/root/review_native_input_premise`.

**Blocking oracle finding: the new 1 CSS pixel absolute outline-to-raster premise rejects the valid physical-size adjacent form across the complete requested positive sweep.** The prior relative raster relation and pure source-advance model were satisfied. This is a new oracle false rejection, not an additional product RED and not a reason to change the normalization algorithm.

## Requested positive sweep

Using the actual final driver, model and check functions, the scratch probe wraps `createTextStyle` only inside its process to return the independently computed physical CSS font-size plus `font-size-adjust:none`. It retains the production profile packet and authored explicit pixel line height. No shared file or production implementation was edited.

The finite sweep covers all 102 actual source faces once cold at A = 16*15/14px, leading 1.25, plus all five original Source Serif 4 normal 400 orders. It invokes the actual final visible/leading check functions, including source ink fields, returned style packet and malformed-return guards. The property registration/verdict constructors are locally captured as in the earlier review probe; this is not a registered campaign or mutation kill.

Results: **0/107 visible checks pass; 107/107 authored-leading checks pass.** All 107 are rejected at the absolute raster comparison. The raw result retains complete phase values, style packets, source-derived expectations, verdicts, source hashes and metadata for all 102 faces. All failed screenshots are preserved.

## Smallest legal witness: ordinary Inter rendering

At A = 17.142857142857142px, target lowercase ink height is 9.358258928571429px and authored line height is 21.428571428571427px. The model predicts a two-line union height of 30.786830357142854px.

Inter 400 physical CSS rendering produces:

| Observation | Hot/cold | Ordinary control |
| --- | --- | --- |
| Two-line ink height |32px|31px|
| Ink width |186.5px|186.5px|
| Range advance |187.140625px|187.140625px|
| DOM line distance |21.421875px|21.421875px|

The hot/cold union differs from the model by 1.213169642857146px, exceeding the new 1px absolute bound. Its difference from the ordinary union is exactly 1px, which the adopted relative comparison accepts. Both render the same correct physical em and exact source; this is raster/grid placement, not a selected-font or normalization discrepancy.

Offline PNG row decomposition explains the composed bound: each rendered Inter line has10px of ink. Hot/cold ink starts at 29px and 51px in their panels, giving 22px of raster start separation; plain starts at 23px and 44px, giving 21px separation. Both have 21.421875px DOM line distance. Quantized two-line pixel unions therefore differ even with correct source glyph scale and authored leading.

Source Serif 4 normal 400 reproduces the same false rejection at the original A checkpoint in every requested history. Its returned font-size is the physical target, its ordinary/raw source advances agree, and there is no larger-first scaling defect in this process-local adjacent form.

## Per-line extraction alone does not justify 1px

I decomposed existing screenshots without further browser runs: all 336 panels contain exactly two separated ink row runs. This isolates glyph raster bounds from baseline-spacing composition.

Crimson Text 400 still exceeds 1px even in the ordinary physical control: single-line ink height 10.5px versus exact outline 9.358258928571427px (delta 1.141741071428573px), and ink width 201px versus source prediction 199.97121710526315px (delta 1.0287828947368496px). Crimson Pro 400 width also exceeds 1px by about.02846px. These are rendered by the browser's ordinary font-size path, independent of the production normalization property.

Thus changing only from a two-line union to per-line bounds does not establish the claimed universal 1px absolute interval. Hinting, antialias footprint and pixel-grid placement need an explicit raster premise. The source dimensions themselves are valid vector inputs; their equality with small-size raster bounds at this interval is the faulty step.

## Authority, effect and next experiment

The approved freedom is mechanism-independent normalization, with direct physical CSS permitted; authored line height remains independent. `docs/evidence/font-rendering-oracle-20261123/design.md` explicitly keeps physical em/CSS mechanism free. A check that rejects ordinary correct physical rendering violates that freedom (ORC-002/005/011, checklist v1). The earlier relative raster comparison and pure complete-string advance already reject the actual original larger-first failure; they should retain their independent observations.

Repair the raster measurement premise before using this absolute check to judge a product fix. One route is a justified source-to-raster allowed interval that accounts separately for per-line glyph rasterization and line-position quantization. Another is a physically rendered source reference with an independently controlled raster checkpoint; its trust/premise must be explicit. These are investigation options, not approvals to relax a threshold. Probe subpixel placement and relevant DPR/browser dimensions before choosing a bound, and preserve wrong-paint calibrations so a shared-control failure remains detectable. Do not shrink/grow fonts, change authored leading or alter source metrics to satisfy this instrument.

## Scope and evidence

`review-rendering-absolute-positive.cjs/json`: 107 histories through actual final model/check, with failed PNGs and exact source metadata. `review-rendering-absolute-components.cjs/json`: offline panel/line decomposition. `review-rendering-absolute-hashes.json`: reviewed source and raw evidence hashes. Chrome 157.0.8103.79, DPR 2. This finite positive sweep does not establish other sizes, browsers or DPRs; it is sufficient to falsify the current absolute premise within its existing domain.

Earlier screenshot-only/geometry and hot-only/control-registration proofs remain valid for the original RED; no shared code changed in this review. The new absolute check changes the previous review verdict: its positive premise is presently unverified/false in-domain and blocks a production acceptance claim until repaired.

Checklist delta for this specific positive-premise addendum: ORC-001 limits remain explicit but the numeric raster premise is falsified; ORC-002/005/011 fail at the source-vector-to-raster prediction, demonstrated above; ORC-003 separates the new source inputs/model/check clearly; ORC-004/015 retain the original grammar and all 102 requested faces were visited by this review enumeration, without claiming registered reach; ORC-006 must be re-established after repairing the premise, since a false positive can also reject a corrupted answer; ORC-007 machinery is unchanged and this probe is explicitly not its campaign; ORC-008 has no new model state, so its state-combination trigger does not apply; ORC-009 terminology remains aligned; ORC-010 driver style-return guards and cleanup are retained, with no failure-injection claim here; ORC-012 evidence and source hashes are saved for the parent's versioned record; ORC-013's new absolute range consequence has a legal falsifying witness rather than a demonstrated valid boundary; ORC-014 real ordinary browser rendering supplies the receiving counterexample; ORC-016 files remain law-only, with this bounded scratch review separate. Other unchanged responsibilities retain the scopes recorded in the original review.
