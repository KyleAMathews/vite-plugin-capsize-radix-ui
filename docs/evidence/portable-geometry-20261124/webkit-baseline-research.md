# WebKit original-source baseline candidate — 2026-11-24

For the tested downloaded static fonts on macOS, WebKit uses the continuous first-baseline model, not Chromium's whole-pixel metric/half-leading model. The source-backed candidate passes a fresh bounded holdout without changing font bytes, physical font size, explicit authored leading, protective padding, histories or thresholds. This does not solve how a single portable SSR stylesheet selects different engine models.

Everything here is scratch research. No repository source/oracle/asset or law was changed while the parent's integration campaign ran. One WebKit page supplied the new receiving evidence; the broader102-face numbers below are reanalysis of already retained data, not a new campaign.

## Exact candidate

Let `F` be the selected source's physical CSS font size, `H` the explicit authored line-height, `U` the font's units-per-em, and `Ah/Dh` the original hhea ascent/positive descent magnitude for the verified static face:

```text
A = Ah * F / U
D = Dh * F / U
B = A + (H - A - D) / 2 = (H + A - D) / 2
E = H - B
```

There is no whole-pixel rounding of A/D or flooring of half-leading in this candidate. A metric-driven leaf prototype removes B before the first line and E after the last line using inward table-pseudo margins, then adds the independently requested positive protective padding. It keeps the same original bytes, F and H. For N ordinary lines the protected height target remains `protectedAbove + (N-1)*H + protectedBelow`; profile reserves do not enlarge H.

The general source statement uses **CoreText's selected scaled A/D**, rather than promising that every font's hhea fields always supply them. The hhea substitution is independently supported for this exact catalog/sample; MATH/local/system/variable/synthetic sources remain outside the receiving claim.

## Primary source path

Public WebKit sources were fetched read-only and pinned at `3d3cd6fd009507fb530e5422db3aea040f5186c8`, commit timestamp2026-11-25T00:42:46Z (November24 local date). SHA256s and URLs are in `webkit-baseline-sources/manifest.json`. This is explanatory current upstream source, **not** a verified source-build mapping for the installed Playwright binary.

- [`FontCoreText.cpp#FontBase::platformInit`](https://github.com/WebKit/WebKit/blob/3d3cd6fd009507fb530e5422db3aea040f5186c8/Source/WebCore/platform/graphics/coretext/FontCoreText.cpp) gets scaled ascent/descent from CoreText and retains them as floating metrics. It has a MATH-table typo-metric override, local Times/Helvetica/Courier ascent adjustments, an Ahem special case and a Hiragino adjustment. Rounded `lineSpacing` is calculated separately; that is not evidence that explicit-leading ascent/descent are integer-rounded. [Apple's CTFontGetAscent documentation](https://developer.apple.com/documentation/coretext/ctfontgetascent(_:)) defines a metric scaled for the font reference's point size and matrix; it does not specify a universal hhea-selection algorithm.
- [`FontMetrics.h`](https://github.com/WebKit/WebKit/blob/3d3cd6fd009507fb530e5422db3aea040f5186c8/Source/WebCore/platform/graphics/FontMetrics.h) stores float and integer metric forms separately. Alphabetic `ascent()`/`descent()` return the float forms; `intAscent()`/`intDescent()` are separate accessors.
- [`InlineLineBoxBuilder.cpp#primaryFontMetricsForInlineBox` and `setLayoutBoundsForInlineBox`](https://github.com/WebKit/WebKit/blob/3d3cd6fd009507fb530e5422db3aea040f5186c8/Source/WebCore/layout/formattingContexts/inline/InlineLineBoxBuilder.cpp) select those float metrics and distribute explicit leading equally. That yields B above. The font-metrics-based `normal` path is distinct and does not become this experiment's explicit H.
- [`LayoutUnit.h`](https://github.com/WebKit/WebKit/blob/3d3cd6fd009507fb530e5422db3aea040f5186c8/Source/WebCore/platform/LayoutUnit.h) defines six fractional bits and conversion paths. Small DOM-coordinate quantization is expected; this source is not a proof of a universal accumulated error bound. No threshold was inferred from a maximum observed error or relaxed to admit a result.
- [`OpenTypeCG.cpp#tryGetTypoMetrics`](https://github.com/WebKit/WebKit/blob/3d3cd6fd009507fb530e5422db3aea040f5186c8/Source/WebCore/platform/graphics/opentype/OpenTypeCG.cpp) provides the special typo-metric input path. All eight holdout faces were parsed and have no MATH table.

## Existing data corrected interpretation

The parent's `portable-leaf-v2-webkit.json` stores three representations. Its original summary judged `portable-rounded`, which deliberately reused Chromium's candidate. It also retained `portable-continuous`. Offline `webkit-baseline-prior-summary.cjs` now checks all the original criteria at the original0.05px diagnostic threshold: first baseline, protected height and adjacent baseline advance.

| Existing retained data, 102 exact faces | Rows | Failures | Maximum first-baseline error | Maximum height error |
| --- | ---: | ---: | ---: | ---: |
| Raw versus continuous model |4,896|0|0.015319824px|0.015625px|
| Portable continuous correction |4,896|0|0.016396484px|0.033471680px|
| Portable Chromium rounding rival |4,896|4,596|1.376416016px|0.019409180px|

Maximum adjacent-line error was0.01375px in all three. The data file hash and worst examples are retained in `webkit-baseline-prior-summary.json`. This reanalysis does not turn the parent's rounded-candidate RED into a rounded-candidate pass.

## Fresh frozen holdout

`webkit-baseline-holdout-freeze.json` was written before browser launch. The new receiver used:

- Playwright WebKit26.5, installed build2336 (`webkit-2336/pw_run.sh`), macOS arm64, DPR1; one fresh page, no page errors. This is **not actual Safari**.
- Eight exact resource-hashed original faces: Inter400normal/500italic, Arvo400normal, Alegreya Sans400normal, Lato700normal, Crimson Pro400normal, Space Mono400italic and Literata700italic.
- New physical sizes9.1875,13⅓ and17.78125px; explicit leading ratios0.8/1.37; one/three forced lines; parent translations0.21875/0.4375px. These histories were not in the prior four-size v2 data. The source population is a subset of the prior exact catalog, not previously unseen fonts.
- A constant Inter23.125 regular-profile envelope, independently of physical source size, to isolate baseline correction. This probe does not claim apparent-size normalization.
- Raw, frozen continuous correction and frozen Chromium-rival representations for each of192 cases,576 total rows. No candidate uses observed baseline measurements as generated CSS inputs.

| Fresh observations | Rows | Failures at unchanged0.05px | Maximum first-baseline error | Maximum height error | Maximum adjacent-line error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raw continuous prediction |192|0|0.015625px|0.015625px|0.0146875px|
| Portable continuous correction |192|0|0.014636230px|0.015797933px|0.0146875px|
| Portable Chromium rival |192|172|1.041301270px|0.023089600px|0.0146875px|

Markers were moved upward by half the explicit leading to avoid an empty baseline marker enlarging a line with negative effective descent. Removing them changed no height/width/text-Range position beyond0.02px in any row. The marker-free comparison is kept separate from the numeric baseline prediction; a marker-free baseline coordinate is not invented. This sensor control is finite evidence, not universal noninterference.

## Distinguishing cases

- Alegreya Sans400normal, F9.1875/H12.586875: continuous B9.0496875; observed raw9.0434375; Chromium rival8. Its1.0434375px raw miss distinguishes fractional source metrics from integer rounding. The portable-rival maximum is slightly different because pseudo/padding coordinates quantize separately.
- Arvo400normal, F13⅓/H10⅔: hhea predicts10.092447917; observed10.083333333; unconditional typo predicts8.865234375. Lato700normal at the same size/leading similarly distinguishes hhea10.493333333 from typo9.4, observed10.489583333. Both fonts have the typo flag unset. This supports the selected metrics in the stated original-source domain.
- Alegreya Sans has unequal hhea/typo triples but equal A-D, so explicit-leading baseline observations cannot distinguish those two tables for it. Its role here is rounding, not proof of table selection.

## What this permits next

The next implementation experiment can generate this leaf packet from known source metrics/F/H at SSR or build time, without DOM measurement. It need not change font bytes or current physical-size normalization. Whole-pixel Chromium arithmetic should not be reused on this macOS WebKit path.

Three issues remain separate and open:

1. **Portable engine selection.** Chromium, Gecko and this WebKit path need different used-baseline arithmetic. These probes do not supply a robust floor-compatible CSS selector, authorize UA sniffing, or prove a universal single formula. An engine-specific research packet is not yet a portable public API. Native modern trim remains a comparator, not a floor repair.
2. **Source selection and dynamic styles.** CoreText selection/hacks, unavailable or ambiguous anchors, prior descriptors, fallback loading, variable/synthetic instances and uncontrolled inherited physical font sizes require explicit evidence/diagnostics. Do not label unknown data exact or substitute `normal` leading for authored H.
3. **Composition and real receiving.** Leaf geometry does not establish nested prose first/last-line ownership, clipping/paint, native editor/caret behavior, text selection, actual Safari/iOS, old floors, DPR/zoom or other OS ports. Current fixed strict composition/protection tolerances and historical regressions stay fixed.

Files: `webkit-baseline-holdout.cjs`, `webkit-baseline-holdout-freeze.json`, `webkit-baseline-holdout.json`, `webkit-baseline-prior-summary.cjs/.json`, and the source manifest/copies. No production implementation or oracle-law revision follows from these research results alone.
