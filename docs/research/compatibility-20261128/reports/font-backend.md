# Font-asset backend for portable text trimming — prototype report (2026-11-28)

## Bottom line

A small, implementable backend exists. It needs **no** `text-box`, `@property`, `@scope`, `lh`, `ex` or JS in the path for engines that lack `text-box`:

1. **Font artifact: a "symmetric-metric alias."** Write `ascent == |descent|` and zero line gaps into hhea, OS/2 typo and OS/2 win. This changes 16–22 bytes in total, counting checksums. Outlines, advances, hints, GSUB/GPOS/BASE, cmap and names are byte-identical. Appearance scale stays in CSS `font-size: R*S`, exactly as today. **Do not bake the scale into outlines.**
2. **SSR CSS split by `@supports (text-box: trim-both ex alphabetic)`:**
   - If supported: today's `createTextStyle` declarations, with the **original** family.
   - If not (Firefox, Chrome <133, Safari <18.2): the alias family, plus Capsize-style `::before`/`::after` `display:table` negative margins. Their values are compile-time constants `above − L/2` and `below − L/2`. Add `li::marker{font-family:inherit}`.

Why it works: with symmetric metrics, the first baseline sits at the centre of every line box no matter how an engine rounds ascent and descent. The trim then depends only on R, the authored leading and the profile. It doesn't depend on the font, the font size or the rounding policy.

Results (macOS 26.7.1 arm64, DPR 1). Engines: Chrome 158.0.8127.38 (installed app via Playwright `channel:"chrome"`), Playwright Firefox 153.0 and Playwright WebKit 26.5, all on Playwright 1.62.1:

| Run | Chrome 158 | Firefox 153 | WebKit 26.5 |
|---|---|---|---|
| Dev set: 4 faces × R{16,16.5,17.3,23.125} × leading{1.1,1.45} × {1,3} lines. Symmetric alias + pseudo trim | 0/64 (see Chrome floor below; height still exact) | **64/64** | **64/64** |
| Same set, per-face Capsize trim on **original** fonts | 4/64 (max 1.19px) | 6/64 (max 0.36px) | 64/64 |
| Same set, current `text-box` CSS, original / alias | 64/64 / 64/64 | n/a | 64/64 / 64/64 |
| **Held-out, emitted stylesheet** (selectors only): 4 new faces × R{13.7,19.25,31.5} × leading{0.95,1.25,1.6} × profile{compact,extended} × {2,5} lines | **144/144** (`text-box` branch) | **144/144** under the oracle's per-line height budget. 136/144 under a flat 0.05: the 8 are 5-line totals of 0.051–0.052px | **144/144** (`text-box` branch); **144/144** with the fallback branch forced, as a proxy for Safari 16.4–18.1 |
| Paint, alias vs original at the same ppem and baseline (R 16/17.3/23.125 × 4 faces) | 12/12 identical PNG, Δwidth 0 | 12/12 identical PNG, Δwidth 0 | 12/12 identical PNG, Δwidth 0 |
| Paint, baked-scale vs original | 3–200 px differ, Δw ≤0.078px | 0–242 px, Δw ≤0.10px | 0–453 px, Δw ≤0.029px |

Tolerance is 0.05px for first baseline → top, last baseline → bottom and line advance, with sensor-removal ≤0.02px. These match `oracles/geometry.oracle.test.ts`.

## How it works

For a block with explicit line-height L, each line box puts the baseline at `halfLeading + A' = L/2 + (A'−D')/2`, where A' and D' are the engine's *rounded* ascent and descent. With asymmetric fonts, `(A'−D')` depends on the font size and on each engine's rounding. That is why per-face Capsize arithmetic misses by up to 0.36px in Firefox and 1.19px in Chrome (see the table). It is also why the earlier metric-alias prototype (Inter-matched asymmetric metrics) failed Chrome by 1px. When `A = D` in the font, the two rounded sides are equal, so `A'−D' = 0` for any size in any engine.

Distinguishing probe (`results/baseline-*.json`), symmetric faces, 8 (R, L) pairs × 5 faces:

- **Firefox and WebKit:** baseline = L/2 within 0.015px, identical for every face.
- **Chrome 158:** baseline = **floor(L/2)** exactly, an integer, for every face. Blink floors the half-leading to whole pixels. I'm recalling this from Blink's `FontHeight::AddLeading` (`ascent += half_leading.Floor()`) and haven't re-read the source. The measurement establishes the behavior either way.

Chrome's floor can't be expressed in floor-compatible CSS without engine detection. Chrome has had `text-box` since 133, though, so `@supports` sends current Chrome down today's path. Chrome 111–132 would take the fallback. There, block height stays exact (forced-fallback held-out max height error 0.050px), but the first and last baselines move by `frac(L/2)`, which is under 1px (max 0.976px).

## Findings that shaped the design (including failures)

1. **The alias must not reach `text-box` engines.** WebKit 26.5 clamps the ex trim when the alias's L/2 < 1ex (tight leading). Playfair at 0.95 misses by −0.78px and Inter by −1.38px; the original fonts give −0.019px (`scripts/webkit-textbox-tight.cjs`). Chrome doesn't clamp. The fix is to set the alias `font-family` only inside `@supports not`. Engines download only the face they use.
2. **Firefox symbol list markers use a different UA font.** With the alias, `disc`/`circle`/`square` and string markers grew the first line by about 0.375 × the marker font size (6.000px at 16px). Decimal markers didn't. `::marker{font-family:inherit}` (or the alias family) removes this. I first suspected the inflated `win` metrics and tested a `win == half` variant: no effect (`scripts/debug-list-win.cjs`). Note: Firefox bullets now draw from the body face's U+2022, a small visual change limited to Firefox.
3. **Every face on a managed line needs an alias.** A symmetric root with an asymmetric inline face, such as code, grows the line (`origFamily` cases in `debug-marker2.cjs`: +6px in Chrome, +5.8px in WebKit). With both faces aliased, inline code at 0.92 × R × S_code and a 1.5× span with inherited px leading stay exact in Firefox and forced-WebKit.
4. **A pre-existing problem in today's `text-box` path.** Inline code in an original second face grows its line. Soft-wrapped paragraph, Playfair + Source Code Pro (`results/paragraph-baselines.txt`): Chrome advances 27.08px, WebKit 26.41px, L 25.085px, so heights are +1.95 and +1.30px over the contract. The fallback branch with aliases measures 25.083px per line and 93.183px total against 93.188px expected. `text-box` trims only the outer edges; it doesn't stop interior line growth. The main agent should know this regardless of backend.
5. **Baking the scale (FontTools `ScalerVisitor`, UPM 2048) is not worth it.** Geometry is no better, because baseline placement no longer depends on the font size. Paint differs and widths drift up to 0.10px, which can change wrapping. It rewrites glyf, hmtx, GPOS and BASE, and leaves hint programs unscaled. Arvo has fpgm/cvt, and it's unclear what its hint programs do after scaling. That is consistent with the prior `baked-normalization-uvx` result (Δw ≤0.33px).
6. **Native inputs: don't use the alias.** In a fixed 36px frame the alias puts the baseline exactly at the frame centre (18.000) in all engines, because the line is symmetric. The glyphs therefore sit visibly high, and auto-height inputs grow from 22 to 34px (Inter), which breaks the native control frame contract. Keep inputs on the original or protected-input faces. Make sure controls inside managed blocks never inherit the alias (watch `font: inherit` resets).
7. **Mixed inline content with its own larger line-height** (for example a Radix size-8 span) grows the line box in every approach. With aliases the shift is exactly `(L₂−L)/2` (measured 5.8057px for L₂ = 1.5L) and the box grows to cover the larger ink. Today's `text-box` instead keeps the root trim edge, so that ink can sit outside the box. Neither keeps the leaf contract; this is a composition-policy question, not a font question.
8. **Clip coverage matches today's.** Overflow-clip loss is identical to the current `text-box` box for every face: 0, 0, 0 and Josefin 5–6 px (its Å at 1.1 leading exceeds the regular profile, as `assessVerticalProfile` would report).
9. **Measurement mistakes I made and corrected:**
   - An end-of-paragraph marker wrapped onto a new line, producing a false −10.95px. I re-measured with per-word markers.
   - A quoted shell loop broke two runs, which I reran.
   - My flat 0.05 total-height check is stricter than the oracle's per-line budget; both results are reported above.

## Artifact contract and asset/licensing implications

- `compileFontSource` is untouched and still byte-preserving. The alias is a **separate internal artifact**, built like `prepareNativeInputSource`: wawoff2 decode → patch → checksums → wawoff2 encode. WOFF2 round-trips byte-identically. WOFF2 size changes by −264 to +24 bytes.
- An independent FontTools 4.68.0 audit (`results/audit-symmetric.json`) confirms:
  - only hhea bytes 4–9, OS/2 bytes 68–77 and head `checkSumAdjustment` change, and every other table is byte-identical;
  - the whole-font checksum is `0xB1B0AFBA`;
  - glyph order is equal and fsSelection is unchanged.
- Metric choice: half = the effective source ascent (typo if USE_TYPO_METRICS, else hhea), so the top of inline content areas doesn't move. `win` is symmetric at `max(half, winAscent, winDescent)` so Windows GDI never clips ink it didn't clip before. Side effect: inline background, `<mark>` and Firefox selection boxes extend lower. The content area becomes 2 × ascent.
- **Asset requirement for users:** exact Firefox trimming now requires supplying the font bytes at build time, for every weight, style and code face used in managed text. CSS-only themes without bytes should emit no fallback trim. That gives today's Firefox behavior, which is better than a wrong trim. Firefox downloads both original and alias for managed faces, because unmanaged UI keeps the original. Chrome and Safari 18.2+ download only the original.
- **OFL:** an alias is a Modified Version (OFL §3). Seven fixture families declare Reserved Font Names: Josefin Sans, Lato, Merriweather, Playfair Display, Raleway, DM Serif Display, Quattrocento Sans. Their aliases must rename the `name` family records (IDs 1/3/4/6/16/17/21/22) while keeping copyright (0) and license (13/14) and shipping the license text. **I did not prototype this.** It doesn't affect layout or paint. The existing protected-input artifact has the same exposure today. Inter, Bodoni Moda, Arvo, Source Serif 4 and Source Code Pro declare no RFN.

## Recommended next implementation (small)

1. **`prepareSymmetricMetricSource(asset, evidence)`** in the Node build entry, beside `prepareNativeInputSource`. Code: `font-backend/symmetric-metric-source.ts` plus WOFF2 encode, an RFN rename step and an "unverified" result for variable faces and collections. It returns `{family, css (@font-face with url or data), bytes, provenance}`.
2. **Text-style emitter:** use the `@supports` split in `font-backend/portable-text-style.ts` for leaf blocks and headings. Emit the fallback only when every face of that role has an alias.
   - Shrink CSS: the unminified cost is +371 bytes per style (`results/css-size.txt`). Per-style custom properties (`--type-fb-start/end`) plus one shared `::before`/`::after` rule bring it to a few dozen bytes.
3. **Lists:** put the fallback pseudos on the outermost managed `ul`/`ol` only, matching the "reserve once" policy. Measured exact on nested `ul > li > ol > li > ul` with default markers, given `li::marker{font-family:inherit}` and zero inner list margins. Positive inner margins collapse with the trim; this is untested.
4. **Integration points:**
   - Radix: the compiler currently sets `.rt-Text::before/::after{content:none}`, so the fallback must own those pseudos for managed Radix text.
   - Any authored `::before`/`::after` on managed blocks conflicts with the trim.
   - Inputs must keep the original or protected family.
   - `demo/main.tsx` can stop rejecting Firefox when aliases are present.
   - The flow offsets (`--type-before-offset`) use `1lh`/`1ex` in places, and `lh` needs Firefox ≥120, while the floor is 113. Emit px there too.
5. **Next held-out checks that matter:**
   - real Firefox ESR and Linux/Windows Firefox (FreeType/DirectWrite metric paths);
   - a real Safari 16.4–18.1, since forced-fallback WebKit 26.5 is only a proxy;
   - bold and italic aliases;
   - DPR 2;
   - the actual Radix/MUI fixture pages.

## Limits

- macOS arm64 only, DPR 1, three current engines. No Windows/Linux, no actual old Safari or Chrome 111–132, no Firefox ESR.
- Hinting equivalence isn't meaningfully exercised on macOS; CoreText ignores TrueType hints. The alias leaves every hint table byte-identical. Hints can't read hhea/OS/2 metrics, but GDI/FreeType raster paths weren't run.
- Only static 400-normal faces were tested. Variable fonts and collections are out.
- Composition coverage is a few scenes: nested lists, inline code, a larger inline. It is not the full component fixtures.

## Reproduction

From `claude-font-backend/` (Node 24.19, Playwright 1.62.1 from the linked `node_modules`; Chrome uses the installed app):

```sh
node font-backend/build-symmetric.ts                       # dev aliases → font-backend/assets, manifest.json
node font-backend/build-symmetric.ts playfair-display merriweather lato source-serif-4 inter   # held-out → manifest-heldout.json
uvx --from fonttools==4.68.0 python -I font-backend/scripts/audit-symmetric.py font-backend/assets inter bodoni-moda arvo josefin-sans source-code-pro
uvx --from fonttools==4.68.0 python -I font-backend/scripts/build-baked.py font-backend/assets font-backend/manifest.json
node font-backend/scripts/woff2-roundtrip.cjs
for e in chromium firefox webkit; do node font-backend/probe-baseline.cjs $e; node font-backend/probe-backend.cjs $e; node font-backend/probe-heldout.ts $e; done
node font-backend/probe-heldout.ts webkit --force-fallback; node font-backend/probe-heldout.ts chromium --force-fallback
node font-backend/scripts/webkit-textbox-tight.cjs webkit chromium
node font-backend/scripts/debug-marker3.cjs firefox
node font-backend/scripts/chrome-paragraph.cjs
node font-backend/scripts/css-size.ts
```

Raw observations are in `font-backend/results/`. They include browser versions, user agents and font SHA-256s, plus the emitted held-out stylesheet. Source fixtures are the read-only `prototype/dist/assets/*-400-normal.woff2` files, verified against the manifest's resource hashes before building. Alias SHA-256s (TTF): inter `93052c95…`, bodoni-moda `c573748b…`, arvo `5aaa9498…`, josefin-sans `5080008c…`, playfair-display `b8ebe7c4…`, merriweather `a9e3db46…`, lato `9095e5b5…`, source-serif-4 `f0c4fb19…`, source-code-pro `2b25dd2a…`.

Nothing outside `claude-font-backend/` was modified. Prior evidence was only read.

**Sources:**
- Capsize's pseudo-element trim technique: https://github.com/seek-oss/capsize
- CSS Inline Layout 3, `text-box-trim` and half-leading: https://www.w3.org/TR/css-inline-3/
- OFL 1.1 §3 Reserved Font Names: the license text in `prototype/dist/licenses/*.txt`
- FontTools `scaleUpem.ScalerVisitor` (4.68.0), used only for the baked comparison
- Prior work: `implementation-20261125/metric-alias-layout` and `baked-normalization-uvx`
