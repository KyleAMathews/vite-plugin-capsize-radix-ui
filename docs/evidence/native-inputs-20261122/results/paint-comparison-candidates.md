# Paint comparison: independent controls and candidate delta

Reviewer `/root/control_oracle_review`, 2026-11-22. Scratch probes only; no repository edits and no oracle thresholds changed. These are enforcement experiments under the existing one-device-pixel rounding law, not a proposed change to typography geometry.

## What the probes establish

1. `phase-alignment/results.json` reproduces the exact intact Inter witness at base15.999989318847655. Radix1 has79 versus84 thresholded dark pixels, missing2/84, but gray masses103.007843/103.274510 and identical20..32 bounds.
2. Aligning the independent reference to the measured native baseline changes Radix1 by0px and leaves that result unchanged. Other inputs move by at most.015625px. The decomposition is conceptually valid, but does not fix this witness.
3. Setting the paint reference's font size to either serialized computed11.3137px or literal native Radix token11.313700946269508px also leaves it unchanged. Thus an arithmetic ULP difference does not explain this particular failure. Serialized MUI16px can itself differ from the underlying near16px authored value in line-metric quantization.
4. Changing only the complete reference's horizontal position by−.125px gives79 versus74 dark pixels, missing0/extra0 and unchanged20..32 bounds. Existing dark thresholds pass at that complete raster phase. No input, target geometry or check was changed.
5. Josefin12 MUI ring loss persists at every tested reference x phase−.5..+.5 in.125 increments: actual top24 versus reference21, gray125.768627/129.588235, and the reference's ring remains present. This is not the same failure as the intact Inter control.

The exact-case probe's horizontal phase extension stores the starting reference left position in DOM data. Radix nodes are reused across histories, so its second-history Radix horizontal values must not be treated as independent controls: that scratch metadata was not reset. The first Inter history and second-history MUI control (same native left inset) are the cited observations above. Baseline-only and receiving-size results precede this extension and remain valid.

## Broader complete-glyph controls

`raster-phase-probe.cjs` rendered five fonts (Inter, Josefin Sans, Epilogue, Merriweather, Source Code Pro), six sizes8.48528/11.3137/12/16/18.5/22, H and Ågypqj, and sixteen independent x/y subpixel phases. All specimens are ordinary DOM spans with ample unclipped space. `raster-phase-aa-probe.cjs` repeats this under antialiased font smoothing. Each run records960 complete comparisons.

The current dark metric rejects324/960 ordinary and376/960 antialiased comparisons. A naive replacement with gray mass>=97%, symmetric3×3 max-alpha residual<=2%, and low-alpha support bounds rejects314/960 and408/960 respectively. That candidate is therefore **not validated**: merely replacing binary count with a fixed alpha residual is insufficient. Thin H hinting/intensity varies substantially; a complete Josefin8.48528 H can have95.47% of another complete phase's integrated gray mass. A fixed97% mass floor alone would misclassify it.

Frame/rendering context matters. Historical Radix Inter18.5 reference mass is about296 versus MUI340 at the same size. Captured antialiased phase references reproduce the Radix mass; non-antialiased references reproduce the MUI mass. A bank must inherit the same rendering context as its independent reference.

`raster-bank-negative-analysis.json` compares the original Inter clipping and Josefin ring-loss screenshots with sixteen complete reference phases in the appropriate smoothing context. Their unclipped reference lanes pass all sixteen controls. Neither clipped actual lane passes any phase candidate under the existing97% mass/2% neighborhood-alpha/one-pixel-support comparison. For example, the best matching Inter reference phase has reference mass296.4784, old unclipped reference296.4824 and actual clipped282.3608; Josefin's best reference is an exact match while its clipped actual retains only97.05% mass and loses the ring. This is executed negative-control evidence; it is not yet a full native-font campaign.

## Candidate delta, separate from implementation

Keep placement independent and unchanged: authored font family, weight, numeric size, normalization ratio and reference target baseline still receive their current direct checks. Paint judges glyph preservation conditional on that geometry passing.

A viable next experiment is a small **allowed set of complete reference rasters**, beginning with horizontal phases within half a device pixel. Preserve the same family/face, authored size, weight, normalization and shaping/rendering context in every candidate. Compare the actual raster against one whole candidate at a time; accept only if a single candidate satisfies all coverage and bounds obligations. Do not maximize alpha independently over different candidates, which could synthesize a reference no complete glyph produced. The exact Inter−.125px witness shows why an eighth-pixel grid is a useful initial probe, while the phase-bank negative controls show this need not hide the known clips.

This candidate still needs holdout phases and the full native font/size/profile/weight/browser/DPR campaign, plus explicit clip controls. The current phase bank includes the sampled complete phases, so accepting those same sampled phases is not an independent interpolation proof. Do not claim closure from that tautological positive alone. A denser grid or measured native text-origin alignment may be needed; finite sampling limits must remain visible.

For coverage metrics, use grayscale ink/support over a stable independent ROI. Current `paint()` gray mass is summed only in the union of dark pixels dilated1px. In the exact x-phase probe the **unchanged actual bitmap** reports mass103.01 or110.76 solely because the reference changes that region. It is not yet a whole-glyph coverage measurement. A test-only transparent frame paint treatment that preserves all frame geometry would let the entire lane serve as a stable white-background ink ROI. Alternatively use an independently justified crop containing all grayscale fringes. Dark-pixel top/bottom also change by more than1px for intact thin glyphs; low-alpha support or reference-phase matching is preferable once frame paint is excluded.

A simple mass threshold increase or deletion of the failing dark test is not supported by these controls. No production clipping repair should be judged by the relaxed candidate until its positive and negative controls are both executed.

## Evidence files

- `phase-alignment/`: scratch real-host fixture/driver, test/config, run log, exact-case results.
- `raster-phase-probe.json`, `raster-phase-aa-probe.json`: complete-glyph controls and failed naive candidate.
- `raster-bank-*.png`: complete reference phase captures, both rendering contexts.
- `raster-bank-analysis.json`: grayscale mass ranges; gamma transformations did not improve phase invariance consistently.
- `raster-bank-negative-analysis.json`: original Inter clip/Josefin ring loss versus complete phase references.

Initial default-sandbox Chrome launch failed before rendering; it was a setup failure, not product evidence. Subsequent isolated browser probes ran successfully with approved execution. All browser handles were closed.
