# Raster / shaped-width probe: original @ CSS R×correction vs baked @ CSS R

Scope: a focused scratch prototype that measures rendering only. It does not redesign any oracle, is not a production slice and does not define an equivalence law. Nothing was installed, committed or published. The canonical repo and prior evidence were only read.

## Question
With the same normalized reference size R and the same measured glyph baseline, how far apart are these two renders, in raster output and in shaped width?
- the **original** face (shipped woff2) at CSS `font-size: R × correction`
- the **baked** face (outlines and advances scaled by the approved correction, UPM 2048, Inter vertical metrics) at CSS `font-size: R`

The baked faces change both outline size and vertical metrics. Because the probe aligns each render to a measured baseline, the change in vertical metrics only moves the line box. The probe cancels that movement and does not measure it. What remains is the effect of baking the outline size. This is not the same thing as metric-only or symmetric-alias approaches, and nothing here describes those.

## Inputs (hash gate passed; the probe stops if any hash differs)
- Manifest `/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/implementation-20261125/baked-normalization-uvx/manifest.json`, sha256 recorded in `results.json` (`manifest.sha256`).
- All 12 checks matched (woff2, decoded ttf and baked ttf for each face, plus each canonical `prototype/dist/assets/*-400-normal.woff2` checked against both `sourceSha256` and `fileSHA256.woff2`):

| face | correction | original woff2 sha256 | baked ttf sha256 |
|---|---|---|---|
| inter | 1 | 8909904a…7edc | ce08d60f…e9d1 |
| josefin-sans | 1.2302956800506293 | 242e9878…b13a | b6c2a2d3…a821d |
| source-serif-4 | 1.0299998749791521 | 02194deb…5f95 | 9b65e6e1…c8cd |

The full hashes are in `results.json → hashChecks`. fontTools confirmed the baked metrics: hhea 1984/−494/0, typo 1984/−494/0, win 2269/660, USE_TYPO_METRICS set. The sample glyphs are all present in the fonts' Latin-1 cmap; the ğ ą ę į ș Ţ Ǫ characters are absent and were left out of the samples.

## Method (`raster-probe.cjs`, run with `node raster-probe.cjs`, about 31 s)
- Playwright 1.62.1 loaded from the repo's `node_modules` via `createRequire`. Pinned browsers: chromium 151.0.7922.34 (chromium-1234), firefox 153.0 (firefox-1538), webkit 26.5 (webkit-2336). macOS Darwin 25.6.0, headless, DPR 1 and 2.
- Sizes R = 16, 17.3, 24. Samples: prose/UI `Save changes. New project. Last updated Nov 22, 2026.` and accent/descender `Hgypqj Åçéñ þÿ õß gjpqy ÉÑÇ`.
- Fonts are loaded as `new FontFace(uniqueName, ArrayBuffer, {weight:400, style:normal})`, each `load()` is awaited, then `document.fonts.add` and `document.fonts.ready`. Each capture requires `status==='loaded'`, `document.fonts.check(...)` to be true, and a canvas width that differs from the monospace fallback width (a fallback sensor that paints nothing). CSS uses `font-synthesis:none`, `white-space:pre`, black on white, and standard properties only.
- **Baseline alignment:** a 0×0 inline-block marker with `vertical-align:baseline` measures the baseline. The container's `top` is then set so the baseline lands at y = 80 CSS px, and x is fixed at 20 px. **The marker is removed before the screenshot**, so it paints nothing. Its perturbation is recorded explicitly: the Range width and top with and without the marker differed by **0 in all 540 captures**. The baseline delta between the variants of each pair is **0 in all pairs**.
- Each variant is rendered in turn at the same position and captured over a fixed ROI of 1000×130 CSS px (the whole text row, uncropped). Every capture had ink (more than 50 px), and **no capture's ink touched the ROI edge**, so no changed ink was cropped away.
- Variants: `orig` (woff2 @ R·c), `orig_repeat` (identity control), `decoded` (decoded TTF @ R·c, a container control), `baked` (@ R), `wrong` (baked @ R·1.05, a deliberate wrong scale).
- Metrics per pair: changed pixels (any channel), relative L1 of ink (Σ|inkA−inkB| / ΣinkA), max channel difference, total-ink ratio, ink-bounds delta and ink-centroid delta (device px), and the Range-measured shaped width delta (CSS px) plus the canvas `measureText` delta.

## Results (108 rows = 3 browsers × 2 DPR × 3 sizes × 2 samples × 3 faces; all valid, 0 errors)

**Controls**
- `identity` (orig vs orig_repeat): **0 changed pixels** in every row, with one exception. In the Chromium DPR1 Source Serif block, every other capture contains a faint 2‑px mark at device (143–144, 49), max channel difference 26. It sits above the glyph ink and alternates by capture order no matter which font is being drawn, so it is a capture artifact, not a font effect. **It was not masked out.** It is the whole of the identity residual (2 px) in those 6 rows, and it is also the cause of the spurious ink-bounds `dMinY` of 8–18 px in the `baked` pair for those same 6 rows. The glyph-ink bounds there do not actually move by that much.
- `container` (woff2 vs decoded TTF): 0 changed pixels and 0 width delta everywhere.
- `wrongScale` (baked @ 1.05R): relL1 1.20–1.42, width +4.94% to +5.04% (+11.3 to +37.3 CSS px), ink-bounds shifts up to 74 device px, ink ratio 1.07–1.11 in every row. The capture is therefore sensitive to a real scale error, and the near-zero results for the baked pair below are not caused by empty captures.
- **Inter (correction 1)** baked vs original is **pixel-identical** with zero width delta in every browser, DPR, size and sample. Its vertical metrics were already Inter's, so this acts as a third control: a file whose bytes and hash differ but which rasterizes identically.

**Baked vs original (Josefin Sans, c ≈ 1.2303)**, ranges across browsers, DPRs, sizes and samples:
- changed pixels 1436–7272, which is roughly 30–77% of union-ink pixels; relL1 0.021–0.189; max channel difference 23–255
- shaped width delta −0.234 to +0.141 CSS px (relative −0.044% to +0.024%). WebKit's deltas are always small and negative (−0.008 to −0.046 px).
- ink-bounds delta 0 device px everywhere except one −1 (Chromium DPR1 17.3 prose minY)
- centroid delta at most 0.47 device px horizontally and at most 0.21 vertically
- total-ink ratio 0.9705–1.0073. Most rows show **about 2.7% less ink** for the baked face (DPR1 at 17.3/24 and DPR2 at 16/17.3). DPR2 at 24 shows about −1%, and DPR1 at 16 shows +0.3% to +0.7%.

**Baked vs original (Source Serif 4, c ≈ 1.03)**:
- changed pixels 866–6698; relL1 0.0055–0.102; max channel difference 13–250
- width delta −0.083 to +0.219 CSS px (relative −0.035% to +0.053%)
- ink-bounds delta of ±1 device px or less, apart from the Chromium artifact described above
- total-ink ratio 0.9939–0.9965, a consistent ~0.5% less ink

**Width quantization:** Chromium's width deltas are multiples of 1/64 px and Firefox's are multiples of 1/60 px. WebKit's are fractional and systematic. The width deltas are mostly accounted for by advance rounding at 2048 UPM and by each engine's layout-unit snapping, not by any shaping change. Kerning and ligatures stayed active in both fonts.

**Counterexamples and notable observations**
- Even though baselines and sizes are normalized, the baked and original glyphs **do not rasterize identically** in any engine at any of the tested sizes for either face with correction ≠ 1. Many pixels change, usually by small intensity steps, and some edge pixels change by up to 255.
- The Josefin ink deficit of about 2.7% is systematic, and it is larger than Source Serif's ~0.5%. It scales roughly with how far the correction is from 1. One hypothesis, **not verified**: macOS CoreText applies size-dependent dilation or stem darkening based on the requested font size (R·c for the original versus R for the baked face), so identical outline geometry still ends up with different coverage. A small part may also come from rounding outline coordinates to integers when scaling to 2048 UPM. The probe does not separate these two causes.
- None of this is a judgment about visual defects. **There is no approved pixel-equivalence law, and this report proposes no tolerance.** The numbers are magnitudes only.

## Artifacts
- `raster-probe.cjs` (sha256 4de449fe10f33472b56f625639781a7b685ccd8dafd6474b6a4094b635dfddd0): the probe.
- `results.json` (sha256 8c8983c298cf8419fedbf6f5be2debc13d9c1087bee1dfbc5bf26a940e7a56b9): all per-capture metadata (marker sensors, fallback sensors, baselines, ink analysis, PNG data hashes) and all per-pair metrics.
- `diffs/`: full-ROI A/B/diff PNGs for 6 selected cases (identity, baked and wrongScale pairs). Diff encoding: gray or black means shared ink, red means ink only in the original, blue means ink only in the baked or wrong render. In the baked diffs, most differences are intensity changes too small to stand out at 1:1. Use the metrics, or zoom in.
- `comparison.png` (sha256 c989fec2…ce5) and `make-composite.cjs`: an uncropped stack for Josefin accent at 17.3 DPR2 (Chromium, Firefox, WebKit) and Source Serif accent at 24 DPR2 (Chromium). Each group shows original, baked, the original/baked diff and the original/wrong-scale diff.

## Limits
- macOS only, headless only, with Playwright's pinned builds rather than branded browsers. **No conclusion about Windows (DirectWrite/GDI), Linux/FreeType hinting or Android.** The baked fonts keep their hint programs unscaled (build.py retains `prep/fpgm/cvt/gasp` bytes), and macOS ignores TrueType hinting. Any hinted rasterizer could behave very differently, and nothing here speaks to that.
- Only normal 400 weight, black on white, grayscale/default antialiasing, 3 sizes and 2 short single-line samples. Untested: multi-line layout, line-height effects, color or LCD antialiasing, and zoom levels.
- Baseline equality was established with a DOM marker sensor, which was then removed. Sub-pixel baseline snapping inside each engine is not independently observable, apart from the centroid y deltas, which were at most 0.21 device px.
- Only 6 cases kept their PNGs, and the composite is illustrative. Every number above comes from the full in-memory captures.
- The Chromium DPR1 capture artifact was not root-caused.
