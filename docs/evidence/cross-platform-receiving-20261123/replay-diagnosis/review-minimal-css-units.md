# Pure-CSS font-unit diagnostic review

2026-11-23. Separate addendum to `review-spacing-replay.md`; it does not replace that report's full-fixture interpretation. Read-only review of the new probe and its three completed result files. No additional browser runs or shared source/study edits.

## Supported result

`minimal-css-units.cjs` is a useful independent mechanism discriminator. It imports exact font resources/outline anchors, Playwright and Node utilities; it does not import the production normalization compiler, integration fixture, component libraries, integration model or checker. Its expected relation is that the final explicit A request should agree with the equivalent cold A request. The formula used to choose sizes is an input selector, not an expected browser measurement copied from production.

Each schedule has a fresh FontFace family alias, one supplied resource, normal style and an exact 400/700 weight. The font load completes before measurements. Both glyph-first and unit-first read orders use real DOM reads. The probe removes framework layout, component styles and integration-oracle observation memoization from the path.

| Engine | Rows | CSS-cap order differences | FontFace order differences |
| --- | ---: | ---: | ---: |
| Chrome 157.0.8103.79 |312|36|0|
| Firefox 157.0 |312|0|0|
| WebKit 26.5 |312|0|0|

All 36 Chrome differences are the final A in `capB → capA`: six supplied normal faces × two read orders × three values. In every one, final A keeps **all three preceding B values exactly**. `capA → capB → capA` returns to cold A, and the other recorded warm schedules produce no final-A differences. Read order does not distinguish the result in this bounded probe. This supports an initial-request/history-sensitive CSS-cap mechanism; it does not identify an internal Chromium cache implementation.

The cold reference uses a separate fresh alias for the same bytes; it is not a preceding A observation on the B/A alias. That is deliberate cold-vs-warm premise control, and should remain visible in the description. Family aliases, the schedule and the first requested size are coupled. The source-face receiving path remains a separate boundary.

## Concrete Bodoni witness

For normal Bodoni Moda 400, glyph-first, CSS-cap, nominal A 23.835px:

| Request | CSS font size | x advance width |1ex width|1cap width|
| --- | ---: | ---: | ---: | ---: |
| Cold A |23.835|16.328125|13|21.203125|
| B before A |28.285846212635867|19.375|15.4375|25.15625|
| A after B |23.835|19.375|15.4375|25.15625|
| Physical B before A |33.567824458354806|19.375|15.4375|25.15625|
| A after physical B |23.835|16.328125|13|21.203125|

The physical-B control has the same initial measured three values as CSS-cap B, but does not pollute the subsequent A result. The distinction therefore survives a control for that initial physical geometry. It is useful evidence about the dynamic CSS adjustment path, beyond a generic claim that measuring larger text first causes a problem.

With the FontFace-size-adjust path, cold A and A after B both yield 16.328125 / 13 / 21.203125 in Chrome. Its B phase also matches the CSS-cap B phase in this witness. This is the clean matched schedule for comparing the mechanisms.

The probe's A constant approximates the full history's exact nominal 23.834990209506422px. It does not reproduce that entire prior history. Its Bodoni1ex pair 15.4375 / 13 matches the finite pair in the full replay, but **its other values differ too**, unlike the full-fixture Bodoni witness where reconstructed lowercase and actual element geometry stayed stable. Matching one pair does not prove identical antecedents or effects. Keep that original full-trace distinction intact.

## Comparisons that need careful wording

1. **`glyph` means advance width.** The probe measures the DOM rectangle width of the single character `x`; it does not measure painted lowercase height, ink bounds, clipping or raster appearance. `ex`/`cap` are widths assigned from font-relative units. Call these advance/unit measurements, not painted-size certificates.

2. **The physical warm controls are not matched across mechanisms.** On the CSS-cap path, `physicalA` multiplies CSS size by the outline factor and disables CSS font-size-adjust, making it a physical counterpart of capA. On the face path, the descriptor's sizeAdjust factor remains active after the script multiplies CSS size; that request receives the factor again. For example face physicalB produces Bodoni 22.984375 / 18.3125 / 29.859375 in Chrome, while CSS-cap physicalB is 19.375 / 15.4375 / 25.15625. This does not undermine the main B/A discriminator; it means cross-mechanism equivalence claims should use the matched capA/capB schedules. If future work needs matched physical controls, their face-path CSS sizes need to account for the descriptor, or they need an unadjusted source face.

3. **Zero order differences do not prove absolute accuracy or cross-browser parity.** Firefox cold Bodoni 400 A is 16.149993896484375 / 12.883331298828125 / 21 under CSS-cap and 16.333328247070312 / 13.01666259765625 / 21.23333740234375 under the face path. Both are stable within this probe, yet differ. Across its capA rows, the maximum Firefox paired mechanism difference is 0.25px advance, 0.2166595458984375px ex and 0.3166656494140625px cap. The probe's comparison tests stability, not which absolute result is correct.

4. **This remains a probe, not a registered oracle result.** Six fixed resources, six schedules, two read orders, one A size and one Latin character are finite evidence. There is no registered law check, RED/GREEN production repair, mutation kill, original integration receiving handoff, editable control paint, wrapping/leading certificate, fallback/loading lifecycle, synthetic/italic/variable-instance coverage or cross-OS result here. None is implied by 312 rows.

## Relationship to the existing work

The probe strengthens the plausibility of the order-sensitive CSS font-size-adjust mechanism already documented by the [source-face normalization research](/Users/kyle.mathews/programs/typography-next/docs/evidence/font-normalization-research-20261123/README.md). The FontFace candidate deserves oracle-first source/provenance, once-only normalization, native geometry and loading design; this experiment does not adopt a source API or change the size target.

Keep the Source Serif original-size advance failure, full-fixture Bodoni unit-only/padding distinction, full-fixture Space Grotesk cap/ex/reconstructed-lowercase distinction, and this pure-CSS B/A repro as separate witnesses. The new probe does not repair any of them by itself, and its stable alternative does not excuse replacing actual-size evidence with magnified ideal measurements.

No new blocker in the main B/A comparison was found. The concrete issues are interpretation and unmatched physical-control labeling, not a reason to discard the measured order sensitivity. No further sweep is needed for this review.
