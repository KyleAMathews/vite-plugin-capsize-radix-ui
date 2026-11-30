# Work Sans native select scale diagnosis — 2026-11-24

The physical native font size is correct. The source-run sensor divides a legitimately different tracked glyph run by the **default, untracked shaping advance**. Subtracting letter-spacing alone cannot undo a contextual-alternate substitution. The repair belongs in independent source shaping evidence/selection, preserving native CSS, source bytes, physical sizing and the existing0.05px scale tolerance.

No repository source/oracle/asset was edited. Browser substitutions were ephemeral diagnostic controls. The original registered RED remains in `control-debug-replay.log` and `repair-full-browser-results.json`; this work does not claim a repaired registered GREEN or source-mutation kill.

## Receiver and identity

One full real-fixture page in explicit installed Chrome158.0.8127.38, macOS arm64, DPR1 reproduced the exact retained history: base12, ratio1.2, numeric body leading0.8, Work Sans400normal, profile1/0/0, Radix size1 select, no updates/portal. All probes kept the physical font size fixed. There were zero page errors.

Source: `sha256:418b06936717d2e9b6c7a1fb61acb7e2f40030be4b230452f96505230e7b6b41`, UPM1000, actual lowercase x outline height500. Source parsing used the existing `@capsizecss/unpack`2.4.0 fontkit2.0.4 dependency. An independent installed HarfBuzz14.6.0 `hb-shape` agrees with the source feature lattice. Its input was a scratch-only WOFF2 decompression to SFNT, hash`sha256:d7e5cd8c539fc00ba5f67d04a2ab023afd7582b30b283f16b54656697eba9012`; the original source file was unchanged. No font metric rewrite was performed.

The actual text node is exactly`Ågypqj` (code points197,103,121,112,113,106), with physical computed font11.498px, kerning`auto`, feature-settings`normal`, variant-ligatures`normal`, tracking0.0287451px, word spacing0, text-transform`none`, no transform/zoom. Native whole Range width is37.734375px. Removing the zero-size prefix baseline marker and restoring it both retain exactly37.734375px. The same copied-style ordinary DOM probe has the same width, so this is not an anonymous native editor or partial-Range effect.

## Exact mechanism

[CSS Text3 letter-spacing](https://www.w3.org/TR/css-text-3/#letter-spacing-property) says nonzero spacing suppresses optional ligatures and preserves precedence for explicit low-level feature settings. [CSS Fonts4 feature precedence](https://www.w3.org/TR/css-fonts-4/#feature-precedence) separates property-implied OpenType features from explicit feature settings. These establish why source shaping cannot be treated as additive tracking alone; they do not independently prove Blink's exact feature list.

That list is visible in primary [Blink `SetFontFeatures`](https://chromium.googlesource.com/chromium/src/+/25abf646db2bca4a6f2615ce4bcf55281ceebf81/third_party/blink/renderer/platform/fonts/shaping/harfbuzz_shaper.cc): nonzero `LetterSpacing()` pushes disabled`liga`, `clig` and `calt`; kerning is handled separately. The pinned source/hash is retained in `control-blink-harfbuzz-shaper.cc` and `control-blink-shaping-source.json`. It is explanatory primary source, not a verified source-build mapping for the installed Chrome binary.

For this exact source/text, **calt alone** is the distinguishing feature:

| Independent source request | Whole advance | Glyph/position distinction |
| --- | ---: | --- |
| Default or`kern:true` |3228|final j glyph151; preceding q advance627|
| `liga:false` alone |3228|unchanged|
| `clig:false` alone |3228|unchanged|
| `liga:false, clig:false` |3228|unchanged|
| `calt:false` alone |3268|final j glyph116; preceding q advance667|
| `liga:false, clig:false, calt:false` |3268|same tracked form|
| Same three disabled plus`kern:false` |3228|j stays glyph116; q advance627|

Fontkit and HarfBuzz independently agree on all these cases. The tracked table can therefore be computed as`font.layout(text, {liga:false, clig:false, calt:false})` for the stated default/native shaping premise. It must not be fitted to the observed width. It is not sufficient to toggle`kern` alone: default calt remains enabled and gives3228 with either kern value for this text.

## Browser controls at fixed physical size

| DOM style control | DOM Range width | Canvas width with matching size/kerning/tracking |
| --- | ---: | ---: |
| Native tracking, auto/normal kerning |37.734375|37.721664429|
| Native tracking, kerning none |37.265625|37.262069702|
| Tracking normal/zero, any of auto/normal/none kerning |37.093750|37.089675903|
| Tracking0.1px, auto/normal kerning |38.156250|38.149215698|
| Tracking0.1px, kerning none |37.703125|37.689620972|

Low-level`"calt" 1` at the original nonzero tracking restores37.265625px, while`"calt" 0` retains37.734375px. Explicit`"liga" 1` or`"clig" 1` alone leaves37.734375px, isolating contextual alternates from common ligatures in this specimen. `text-rendering: optimizeLegibility`/`geometricPrecision` and variant-ligatures none do not change the native tracked width. These are diagnostic substitutions, not proposed product changes.

The copied-style Canvas is a second width observation, not an oracle expectation or proof of native glyph paint. The small DOM/Canvas difference is retained. Neither is a magnified glyph measurement.

## Consequence for the current sensor

The current source anchor records default advance3228. `observeSourceText` subtracts six tracking contributions, then infers physical size and lowercase height from that denominator:

```text
oldLower = (37.734375 - 6*0.0287451) * 500 / 3228
         = 5.818138847584
matchedLower = (37.734375 - 6*0.0287451) * 500 / 3268
             = 5.746925397797
independent current-law target = 5.749024268513
```

The original error is+0.069114579070px, outside0.05. The correctly matched source denominator gives−0.002098870717px, inside the **unchanged**0.05 tolerance. The no-tracking control similarly gives5.745624225527px, error−0.003400042987px. All denominators come from source shaping; none was reconstructed from browser width or expected lowercase size. `control-shaping-cause.json` retains the full tracking×kerning matrix and both inference routes.

## Recommended sensor repair and limits

Add independent source advance data for the effective native tracked feature profile, while retaining default advances for zero tracking. For the currently observed default CSS/real static faces, select the tracked table when computed tracking is nonzero; a kerning-none variant needs its own source shaping profile if supported. Do not reset product kerning/tracking/calt, alter font size or relax the scale tolerance.

The ready premise must identify the effective shaping profile. Explicit feature-settings, nondefault variant-ligatures, unsupported kerning/text-rendering states, language/script-dependent substitutions, variable coordinates or other unsupported profiles must remain diagnosed as unsupported/unverified rather than silently taking the default table. Existing histories must not be filtered to avoid them, and prior source/face/whole-run/paint limits remain. A richer profile can be supported with independently shaped source data and receiving checks; the present evidence is not a universal CSS-to-OpenType interpreter.

Retain default and nonzero-tracking Work Sans q+j controls together, plus explicit calt override and kerning-none neighbors as premise controls. The wrong default denominator on the native tracked history is the motivating sensor fault. Keep wrong physical-size/source/paint controls so denominator selection cannot mask real typography defects. The original-source font-size law already passing is supporting evidence, not permission to replace shaped-run receiving with computed size alone.

Evidence: `control-shaping-diagnosis.cjs/.json` (real fixture/DOM/Canvas/marker controls), `control-source-shaping.cjs/.json` (source feature lattice/version/resource receipts), `control-shaping-cause.json` (independent denominator calculations), and the pinned Blink source receipt. No production or oracle repair was implemented here.
