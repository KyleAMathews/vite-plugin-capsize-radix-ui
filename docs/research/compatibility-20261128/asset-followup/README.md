# Asset and CSS normalization experiment — November 28, 2026

**Both paths can use the existing engine with measurements of the font bytes actually served.** The final prototype has no engine changes: its complete47-file source snapshot matches canonical source. Asset preparation makes the selected font's measured appearance factor nearly1; ordinary normalization retains the tiny residual rather than requiring a new runtime flag. This is a research result, not a shipped backend or browser compatibility certificate.

The experiment used normal400 Inter, Josefin Sans and Source Serif4; semantic prose and real Radix/MUI SSR;16/17.3reference sizes; compact/regular/extended profiles; ordinary and mixed inline lines, nested lists/quotes and a CSS-normalized Source Code Pro code face. Geometry ran at DPR1on macOS in Playwright Chromium151, Playwright Firefox153, Playwright WebKit26.5and installed Firefox161. A separate appearance probe used DPR1/2and16/17.3/24px. No frozen human sizing study changed.

## The handoff got simpler

The first scratch engine had an explicit already-normalized marker returning factor1. Independent review correctly noted that accurate final-asset measurements make this marker nearly inert. A glyph-advance probe also found a.03125px Chromium difference when that marker suppressed the transformed face's small residual correction. That first source and results remain in `parent/explicit-handoff-history/`.

The final experiment restores every engine source byte. Original files carry their original measured anchors. Transformed files carry new resource hashes and newly measured outlines/widths. Existing normalization handles either. Josefin's transformed factor is1.00000242and SourceSerif's is0.99986602. This leaves subpixel CSS adjustments rather than asserting physical font-size must be exactly16.000000px. Public reference size, authored leading and profile settings retain their meaning.

A direct text-node advance check compares the real helper's rendered text against an independently sized raw-font control, with the same selected resource. All24original-font and24remeasured-asset observations match their controls exactly across the four engines. Deliberately skipping the original correction or doubling the asset correction differs for every non-Inter case, by up to about16px for the short sample. Inter's factor1makes those faults inert, as expected. These are probe controls, not registered oracle mutation kills.

Ideal font-file advances also remain recorded. Some Chromium/Firefox differences exceed the exploratory.025px ideal screen, with a maximum around.038px. The direct controls separate that ordinary source/layout quantization from engine normalization; no screen or existing oracle tolerance was widened, and this is not reported as a font-size browser bug.

## Geometry and protection

Plain three-line boxes are compared to the adopted independent profile formula, A+(n−1)L+D, with existing endpoint/line-height and per-line height budgets. A fitting sample must additionally keep its glyph paint when the same box is clipped.

| Engine | CSS/original leaf boxes | Asset leaf boxes | Inter-metric pseudo fallback |
| --- | ---: | ---: | ---: |
| Chromium151 |36/36|36/36|0/36|
| WebKit26.5 |36/36|36/36|36/36|
| Installed Firefox161 |36/36|36/36|0/36|
| Playwright Firefox153 |unsupported native trim|unsupported native trim|0/36|

The geometry pass counts concern reserves and line height, not glyph scale by themselves. The separate glyph-advance controls supply that observation. The measured ex minimum is below every requested upper reserve in this finite set.

All42fitting clipped/unclipped samples preserve their ink; all72clipping comparisons retain identical element frames. Exact outline-fit classification was recomputed for the final remeasured scale; it changes none of the certifications. The2px raster guard is retained. Non-fitting Josefin accents can clip in the compact profile. That is a request for more profile room, not permission to shrink text or change line height automatically. This is finite specimen coverage, with no interline-collision or native-editor certification.

Common Inter metrics plus straightforward source-predicted pseudo margins **do not solve older-engine trimming**: endpoint errors reach.633px in Chromium and.307px in both Firefox builds. The failed cases remain. WebKit's passing forced method does not stand in for actual old Safari. The Firefox153native-trim failure is an unsupported-feature control, distinct from installed Firefox161.

## Mixed inline text still matters

There are96compiled theme histories and1,728host element observations across semantic HTML, Radix and MUI. Main prose and inline-code line heights stay within.007px of the authored values. Removing baseline markers changes no measured element heights. The fixture's initial MUI Stack prop warning was repaired through `sx` and rerun; final runs have no page errors or SSR warnings.

The two backends are not universally layout-identical. Supported Chromium/WebKit histories have accumulated nested-prose position differences of.06–.08px. A clearer Firefox161case uses a heading-sized MUI span with tighter heading leading inside a body paragraph. At17.3reference pixels, the Inter control and asset faces have about74.883px exterior height; original CSS-normalized Josefin/SourceSerif have about74.317px. The nested role is genuinely larger (20.57reference px) but has tighter22.63pxleading, versus25.08pxfor the paragraph. It is not a case where the requested child size was silently omitted.

The asset path follows Inter in that example. This demonstrates a backend difference, not a completed explanation or a defect under the plain-leaf law, whose domain is different. Capture it in the future shared integration histories before claiming interchangeability; do not force a larger role's own leading back to the paragraph's leading.

The first integration ratio screen examined only asset rows and used an arbitrary.0001ratio threshold. That was a probe defect. The final analysis checks all288code observations,144per backend, from each row's actual measured face and emitted size. Maximum computed-outline lowercase error is.00403px; a5%corruption is visible in every row. Computed style and outlines are not direct raster x-height certification. The earlier Firefox ratio flags also appear for Inter and are not product failures.

## Does the transformed font look the same?

Its design remains recognizable and proportions are retained, but **the original and outline-scaled asset do not paint identically** for either non-Inter face in the tested captures. The appearance agent aligned baselines, compared whole-row captures, required nonempty ink and verified every source hash. Original-versus-original, WOFF2-versus-decoded-TTF and a deliberate5%wrong-scale control bound the measurement.

- Inter is pixel-identical in every tested case.
- Josefin has roughly2.7%less total ink in many captures; paired run widths differ by−.234to+.141CSSpx.
- SourceSerif has roughly.5%less ink; widths differ by−.083to+.219CSSpx.

These are observed magnitudes, not an optical-equivalence threshold. Different requested ppem, outline-coordinate rounding and rasterization may contribute; a CoreText darkening explanation is an unverified hypothesis. Six Chromium DPR1SourceSerif identity comparisons contain a faint alternating mark; the source cause is unknown, the pixels were not masked, and exact vertical ink bounds for those rows are contaminated. It does not follow asset-versus-original bytes and must not be called a proven font-independent compositor defect.

![Labeled original and asset font comparison](comparison.png)

The illustration uses common crops retaining all glyph ink. Numerical analysis uses the full capture region. [Appearance report](appearance-report.md) documents the wider matrix and limitations.

## A less invasive asset variant

A second private candidate changes the integer units-per-em plus vertical metrics, rather than rescaling all glyph coordinates. Independent binary checks show only `head`, `hhea` and `OS/2`change; every glyph, advance, shaping, kerning and hint-table byte remains intact. Josefin uses UPM813and SourceSerif971. Integer UPM introduces known scale errors of−.023%and−.013%, respectively.

This candidate passes the same modern leaf-box matrix. It still shows raster differences and similar ink changes; it is not a solution to pixel equivalence. Its observed run-width differences reach.328px. It has not gone through the full integration or clipping matrix and has no Windows/Linux hinted-renderer evidence. It is worth comparing as an artifact implementation, not selecting merely because fewer bytes changed. [Variant source manifest](upm-variant-manifest.json) records the changes. Assets stay private and undistributed.

## Independent review and scope

A fresh Claude Code session reviewed the probes and re-aggregated receipts. It identified missing glyph-scale observation, the weak/unnecessary marker, the asset-only ratio check and overly broad artifact attribution. The follow-up added actual glyph advances and raw controls, removed the engine branch, and analyzed code for both paths. The complete review remains [here](review.md); it explicitly did not inspect every authority or rerun browsers. The late direct-control/simplification refinements were checked by the parent and should not be represented as a second full independent audit.

No canonical production, existing oracle, browser floor, source compiler contract or demo build changed. `compileFontSource` remains byte-preserving. No package or font was published. Native input glyph baselines, clipping/carets, variable fonts, other weights/styles/subsets, fallback loading and Windows/Linux/Safari product certification remain open. Source filenames/metadata in these private font copies have not been prepared for distribution.

## Next implementation boundary

A separate optional build-time preparation step can transform a selected asset, preserve original provenance, measure the final bytes, and hand those exact measurements/families to the existing engine. Keep CSS normalization available for original/hosted resources, including mixed-source themes. Formalize artifact, face-selection and once-only-source handoff laws before production adoption. Asset preparation alone does not remove critical `@scope`, `@property`or newer-unit dependencies or make Firefox153tight boxes pass.

## Reproduction and receipts

Full working prototypes, uncompressed results, private fonts and retained earlier attempts remain under `/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/compatibility-20261128/asset-followup`. Canonical research copies retain the reports, selected source snapshots, a derived summary and gzip-compressed raw JSON receipts. The scripts contain local dependencies/paths and are research aids rather than portable CI runners. `analyze-results.py` derives the summary from unchanged recorded observations; it does not change production or move acceptance thresholds.
