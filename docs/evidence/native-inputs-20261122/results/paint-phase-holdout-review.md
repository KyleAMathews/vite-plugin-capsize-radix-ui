# Bounded reference-phase holdout validation

Independent reviewer `/root/control_oracle_review`, 2026-11-22. All work is in the chat scratch directory. No repository source, oracle law, comparison threshold or production style was changed.

## Result

A whole-reference phase allowed set passes all64 seeded independent non-grid complete-glyph controls while rejecting both actual clipping controls. It also accepts the exact native Inter case that the single reference rejects.

| Control | Original single reference |81 x/y phase candidates |9 horizontal candidates only |
| --- | --- | --- | --- |
|64 complete DOM holdouts | Not used as verdict |64/64 pass |64/64 pass |
| Native Inter15.999989318847655 base | Fails | Passes9/81 candidates | Passes1/9 candidates |
| Historical clipped Inter18.5 | Fails | Passes0/81 | Passes0/9 |
| Historical Josefin12 lost ring | Fails | Passes0/81 | Passes0/9 |

All comparisons use the **unchanged original check**: nonzero dark ink in both rasters; top and bottom within1px; missing reference dark points<=2%; extra actual dark points<=2%; actual dark count>=97% of reference. The neighborhood is the original3×3 device-pixel neighborhood. A single whole candidate must satisfy every condition; different candidates are never combined per pixel or per condition. No grayscale threshold substitution was used.

## Construction and independence

Seed20261122 produces64 x/y coordinates uniformly within−.5..+.5. The code explicitly rejects any holdout whose x or y lands on the bank's1/8px grid. Dimensions include five loaded demo fonts (Inter, Josefin Sans, Epilogue, Merriweather, Source Code Pro), sizes8.48528/11.3137/12/18.5px, weights400/700, normal/synthetic italic, H/Ågypqj, and auto/antialiased font smoothing. Every listed axis value appears in the executed controls. This is64 total generated combinations, not a Cartesian product or64 cases per combination.

Each complete specimen has ample white space and shares its font/rendering context with its reference bank. It is positioned at a generated non-bank phase independently of the bank. The81 bank candidates cover the9×9 grid at−.5,−.375,…,+.5 in each axis. The cheaper nine-candidate result is a measured subset of that exact same capture/comparison: x varies, y remains0. These are genuine holdouts, unlike the earlier phase controls whose exact sampled phases were also reference candidates.

Native controls are read from actual screenshots. The exact Inter screenshot was freshly captured from the real Radix/MUI scratch fixture; its bank retains the proper Radix antialiased context and native letter spacing. Historical Inter/Josefin screenshots remain the original faulty production observations. Their independent unclipped reference lanes also find matching complete bank candidates (9/81 and81/81 respectively), so a font/context mismatch cannot explain rejection of the clipped actual lanes.

The native bank is located from the independent reference geometry and checked font context, not from the actual glyph's surviving bounds. Frame height/size/insets from the receiving observation supply paint context; the main oracle must continue checking those values independently against its authored model. This paint probe is not a replacement for the placement oracle.

## Distinguishing observations

The exact intact Inter actual has79 dark pixels versus84 in its original reference, missing2/84. A complete reference at x−.125px provides74 dark pixels, identical20..32 bounds and missing0/extra0, so the original matcher passes. Vertical-only baseline alignment and either serialized or literal receiving font size had already failed to fix this witness.

Historical clipped Inter has220 versus233 dark pixels and loses its outer ink rows. No bank candidate passes. Josefin retains104 dark pixels versus106 but loses the ring: actual top24, reference21. Even the closest phase candidate leaves a2px top and1px bottom mismatch plus a missing point. No candidate passes.

## Cost and implementation direction

The full run—64 complete banks plus3 native-control banks, browser launch, font loading, screenshots, decoding and comparisons—took5.677 seconds on this machine in headless Chrome at DPR1. This is roughly85ms per81-candidate bank including shared setup, not an isolated benchmark of the comparison loop.

The scratch layout uses81 rows of100px in a320px-wide screenshot, about2.6million pixels/~10.4MB decoded per bank. The actual matcher keeps only dark point sets. A nine-horizontal-candidate layout would need9 reference glyphs rather than81 and can fit in the initial viewport; its runtime was not separately benchmarked. In a native oracle, reuse a bank by complete font/size/style/shaping/rendering-context and fractional-origin identity, and capture it once rather than rendering new references per comparison. Cache keys must include browser/DPR and preserve independence from actual glyph loss. Begin with the nine-horizontal candidate design as the cheaper experiment supported by this bounded evidence; retain vertical candidate exploration if another engine needs it.

## Limits and contract caution

- Executed only in desktop Chrome at DPR1, using the repository's loaded font assets. No Firefox/WebKit/DPR2, fallback/loading/IME/caret, other script, full combining sequence or all39-font claim follows from this run.
-64 generated controls and two genuine clipping controls do not prove that every possible clipping pattern is rejected. Keep the original and nearby clipping controls in the oracle campaign and run the full native generated domain before closure.
- A reference-phase allowance and the existing1px neighborhood are different tolerances. Composing±.5px reference movement with±1px matching can admit up to1.5px raw displacement unless absolute placement is checked separately. The existing independent baseline check bounds vertical target drift. This experiment validates the allowed-set matcher; it does not prove an unchanged global one-pixel coordinate budget. State the interpretation explicitly before adopting it.
- This supports an enforcement change under the existing geometry decisions; it does not alter font normalization, profile protection or authored line height. Do not use phase matching to hide a failed placement check.
- Earlier grayscale mass experiments remain informative but are not the proposed check. The current dark-neighborhood-selected gray ROI changes with the reference phase; it must be replaced with a stable independent ink region before mass becomes contractual.

## Reproduction and raw evidence

- `raster-phase-holdout.cjs`: complete bounded probe; no repository mutations.
- `raster-phase-holdout.json`: plan, all64 holdout outcomes, bank phases, native candidate comparisons and summary.
- `raster-phase-holdout.log`: successful output.
- `phase-alignment/holdout-native-*.png`: fresh native screenshots; the first screenshot is the exact Inter control.
- `phase-alignment/native-control.json`: geometry matching that native capture.
- `paint-comparison-candidates.md`: earlier rejected simplifications and phase/context analysis.

All browser handles were closed. The9-only result is not a second oracle campaign or a narrowed product domain: it is a comparison of subsets of the same independent reference allowed set against the same64 holdouts and same native rasters.
