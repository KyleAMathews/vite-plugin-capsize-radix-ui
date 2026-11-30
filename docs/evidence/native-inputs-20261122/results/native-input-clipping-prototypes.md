# Native input clipping prototypes

2026-11-22; independent scratch prototypes only. No repository edits. Actual MUI TextField and production Typography/MUI theme adapter run in Chrome, Firefox and WebKit with the exact local demo fonts. Candidate and current normalization render beside an independently positioned ordinary DOM text reference. Samples are H, Ågypqj value, and Ågypqj placeholder. All comparisons use authored base12px, leading.8, compact profile, weights400/700, and small/medium native sizes. Plain padding experiment also covers Inter, Playfair Display, Bodoni Moda, Arvo and Source Code Pro. These are bounded probes, not oracle campaign or certified mutation evidence.

## Result

**Redistributing padding into content height is not a sufficient repair.** Neither is an explicitly large internal line height across all three browsers and placeholders. Appearance, shaping-context parity and equivalent explicit font-size do not explain away the lost ink. Protective face metrics repair Chrome paint but are not an available cross-browser implementation in the installed engines.

At Josefin400/small, Chrome reference sample has106 dark pixels, top21/bottom34; current input104, top24/bottom34. The ring is absent. Candidate padding0/content-height34.25 retains exactly the same loss, with editor/frame dimensions unchanged. Josefin700 and both MUI native sizes also fail. Firefox retains the complete sample. WebKit shows the same pattern as Chrome (109/112 pixels at the regular small witness).

## Compared minimal designs

| Candidate | Chrome Josefin value | Chrome placeholder | WebKit value/placeholder | Outer dimensions |
|---|---|---|---|---|
| Padding0, full old editor height assigned to content | Still clipped | Still clipped | Still clipped | Preserved; repeated application stable |
| Only line-height equal full native editor height | Restored | Still clipped | Still clipped | Preserved |
| Same line-height plus padding redistribution | Still clipped | Still clipped | Still clipped | Preserved |
| Only profile-sized internal leading | Still clipped | Still clipped | Still clipped | Preserved |
| Only oversized4×font-size internal leading | Restored | Still clipped | Still clipped | Preserved |
| Oversized leading plus padding redistribution | Partial/inconsistent | Still clipped | Still clipped | Preserved |
| text-box:normal reset | Still clipped | Still clipped | Still clipped | Preserved |
| appearance:none | Still clipped | Still clipped | Still clipped | Preserved |
| Copy complete font shaping context to reference | Still clipped | Still clipped | Still clipped | Preserved |
| Equivalent explicit font-size, adjustment disabled | Still clipped | Still clipped | Still clipped | Preserved by frozen editor width/height |
| FontFace alias ascent150%/descent50%/gap0 | Restored | Restored | Overrides ineffective; still clipped | Height preserved; Chrome intrinsic widths change |

The profile leading probe uses `(1.3+.3)*(1490/2048)*referenceSize+4px`. It is a measured experiment, not a newly adopted law or recommended policy. Firefox passed padding, leading, appearance and context probes. Replacing font-size-adjust with explicit size introduces its own Firefox normalization/quantization differences and is not recommended.

## Metric and context evidence

Josefin and Epilogue both show clipping at400 and700 in Chrome; WebKit has14 failing sample cases out of the16 failing Chrome cases. Copying optical sizing, variation, stretch, font variants, synthesis, text-rendering and text-transform, in addition to native tracking/kerning/features, leaves the failures unchanged. Appearance:none likewise leaves them unchanged.

A separate FontFace alias using identical source bytes plus ascent150%/descent50%/line gap0 restores all tested value/placeholder paint for both fonts and both weights/sizes in Chrome. Height remains34.25px for the Josefin small field, but its intrinsic width changes151→161px, so this is not contract-complete. Firefox applies the altered metrics and retains paint. Installed WebKit retains the original correction1.474609375px and the original clipping after selecting the alias, consistent with these descriptors not affecting its layout. Do not infer override support from acceptance of the FontFace constructor.

This supports a native font-metric clipping mechanism, but it does not prove every CSS option exhausted. A useful next independent experiment is a protected font whose binary metrics are changed while outlines, cap sizing and intended native frame remain fixed; descriptor-only aliases cannot establish that receiving premise in WebKit. Font transformation/intrinsic-width policy would need explicit design before production work.

## Lifecycle design consequence

The proposed generic WeakMap restore/reapply mechanism is not justified by these unsuccessful padding prototypes. If introduced later, restoring padding/height and rewriting them during every refresh would generate attribute mutations visible to overlapping observers. They could repeatedly trigger each other even though measurement lanes are filtered. Preserve per-property authored/written state and prove idempotence/overlap quiescence; do not restore an entire old style attribute over newer authored styles. The scratch prototype's whole-attribute restoration is only an isolated experiment, not proposed production architecture.

## Replay files

- `padding-content-fixture.tsx`, `padding-content-probe.cjs/json`: padding-only; six fonts,2weights,2sizes,3engines,3samples.
- `padding-leading-fixture.tsx`, `padding-leading-probe.cjs/json`: expanded padding/content plus explicit internal leading.
- `padding-modes-fixture.tsx`, `padding-modes-probe.cjs`: set PADDING_MODE to line-native, both-native, line-profile, line-oversize, both-oversize or text-box-reset. Per-mode JSON and PNGs retain observations.
- `native-context-fixture.tsx`, `native-context-probe.cjs`: appearance, font-context, metric-alias; PADDING_FONTS=josefin-sans,epilogue; all3engines.
- `manual-size-fixture.tsx`, `manual-size-probe.cjs`, `padding-manual-size-probe.json`: equivalent explicit size with native width/height frozen and target corrected back to original reference size.

The script accepts PADDING_ENGINES and PADDING_FONTS for bounded replays. All files live under the chat's work/input-geometry folder. The captures preserve original contrary evidence; no oracle thresholds or expectations were changed.

## Follow-up: pseudo-elements and protected binary metrics

All9 requested pseudo/raster experiments were executed for Josefin/Epilogue, weights400/700, small/medium native fields, all3engines, the same3paint samples and real native editing:

- input::first-line line-height2 or4 plus overflow:visible;
- input::placeholder line-height normal,2 or4 separately;
- input::-webkit-textfield-decoration-container overflow:visible plus line-height2 or4;
- zero-offset zero-blur currentColor text-shadow;
- tiny.01px currentColor text stroke, as a diagnostic only.

None repairs the Chrome/WebKit clipping. Every mode preserves editor/frame dimensions and every measured editing sequence succeeds. Firefox retains complete samples. Tiny stroke adds additional WebKit paint differences (22 failures versus14) and must not be proposed as a repair. Exact rules are in pseudo-modes.json; pseudo-probe.cjs and padding-[mode]-probe.json/PNGs retain observations. The StackOverflow first-line suggestion did not repair these tested native-input cases.

### Protected binary metrics distinguish the mechanism

`protect-font-metrics.py` creates4scratch-only TTFs from the exact Josefin/Epilogue400/700 demo WOFF2s. It sets hhea and OS/2 typographic ascent/descent to150%/50% of unitsPerEm, zero line gap, and matching Win ascent/descent. This is a deliberately generous experimental envelope, not an adopted profile policy. FontTools verifies that every other table is byte-identical after decoding/re-encoding; only hhea, OS/2 and head's checksum adjustment change. In particular, glyf outlines/hints, cmap, GSUB/GPOS when present, hmtx advances, cap height and x-height are preserved. `protected-fonts/manifest.json` retains before/after metrics, glyph hashes and output hashes. No files in the repository were changed.

The candidate input selects a distinct FontFace alias backed by the protected binary; the reference continues using the original face and authored Inter-reference geometry. Original control fields remain alongside it. Existing normalization is applied without changing the target or paint thresholds.

| Engine | Original sample failures | Protected sample failures | Editing failures | Dimension result |
|---|---:|---:|---:|---|
| Chrome |16|0|0|Height preserved; intrinsic widths grow9–10px|
| Firefox |0|0|0|Editor/frame dimensions preserved|
| WebKit |14|0|0|Editor/frame dimensions preserved|

There are24paint observations per engine (2fonts×2weights×2sizes×3samples) and8editing sequences per engine. Ink counts are complete and missing-pixel counts0 for every protected sample. Some regular small samples shift by1devicepixel against the reference, within the existing raster comparison; do not call this exact pixel-for-pixel equivalence. Native frame/input heights remain34.25/50.25px. Chrome Josefin400 intrinsic width151→161px,700170→180px; Epilogue400160→169px,700170→179px. This remains an unresolved layout consequence of the alias/metric design, not an accepted exception.

This is strong receiving evidence that WebKit's descriptor experiment failed because descriptor metrics did not affect the installed renderer; the same protection in font binaries restores visible value and placeholder ink. It also demonstrates that the clipping can be repaired without changing outlines. It does not yet establish production policy, all-font/all-glyph safety, fallback transitions or a width-preserving implementation.

Replay: PADDING_FONTS=josefin-sans,epilogue PADDING_MODE=binary-metrics node binary-metrics-probe.cjs. Source: binary-metrics-fixture.tsx. Results/captures: padding-binary-metrics-probe.json and padding-binary-metrics-[engine]-*.png. The FontTools environment/dependencies were installed only in the chat scratch UV cache; generated fonts remain scratch artifacts.

## Intrinsic width isolated; fixed external frames verified

The Chrome/macOS9–10px growth is native preferred input sizing, not changed glyph advances. `intrinsic-font-width-probe.cjs/json` compares raw WOFF2, the identical WOFF2 under another family, unchanged-metric reencoded TTF, protected TTF and font-face descriptor overrides. All faces are loaded before input creation. Original/alias/unchanged TTF agree. Protected TTF and descriptors agree. For both fonts, weights400/700:

- Rendered digit-run width, cap height, x-height,20ch width, field-sizing:content width and200px explicit width remain equal across all variants.
- Only Chrome size20+width:auto changes. Josefin400123→133px, Josefin700142→152px, Epilogue400132→141px, Epilogue700142→151px.
- Firefox/WebKit have no protected/original width changes.

Blink source identifies the relevant macOS-specific heuristic in [`simple_font_data.cc`](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/fonts/simple_font_data.cc#L190): its Apple branch assigns `max_char_width_ = std::max(avg_char_width_, font_metrics_.FloatAscent())`. This makes an ascent override affect preferred input width despite identical horizontal glyph metrics. The source calls this calculation nonideal and references crbug420901. The complete final input-width formula was not yet traced; do not claim this source excerpt alone establishes every width-rounding detail.

`late-intrinsic-probe.cjs/json` creates all fields before font registration, waits for real face load+fonts.ready+two frames, and compares fresh loaded clones. Chrome/WebKit match exactly; Firefox differs by at most0.000016px due to layout coordinates. The same Chrome protected/original auto-width differences persist, ruling out stale fallback/load order as the cause.

`binary-fixed-fixture.tsx` / `binary-fixed-probe.cjs` runs the same native MUI paint/editing experiment with fullWidth TextFields in explicit200px frames. In every engine:8 fields,24 sample/value/placeholder observations,8 editing sequences. Protected candidates have zero paint failures, zero frame/editor dimensional changes and zero editing failures. Original controls retain16 Chrome/14WebKit paint failures; Firefox originals are complete already. Results: `padding-fixed-binary-metrics-probe.json` and engine PNGs. This establishes the candidate for these fixed frames only, not all native auto-width controls or arbitrary font coverage. One-pixel raster allowance remains; protected paint is not exact pixel identity.

No repository implementation changes were made for these experiments. The generous150%/50% protected metrics are experimental and do not establish a profile policy. A production binary transform would need an explicit source/resource and licensing strategy, font-instance preservation checks, a domain for safe bounds, and a law decision about intrinsic native auto widths.
