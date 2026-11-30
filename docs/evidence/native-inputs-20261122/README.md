# Native input typography: current findings

The baseline-normalization prototype is implemented in `~/programs/typography-next`, but this slice is **not complete**. The full oracle found native accent clipping that the CSS prototype does not solve, plus a raster-comparison false positive that needs a better independent reference. No laws or thresholds were relaxed to make the sweep pass.

## What works

The browser helper measures a real native editor baseline and moves the editor to the Inter-reference position. It preserves native inputs, placeholders, selection and editing. It handles responsive updates, real late font loads, cleanup and overlapping scopes. Only native Radix/MUI text inputs receive the correction; Selects and textareas retain their layout.

Review exposed and repaired an observer loop, overly broad receiver selectors, a masked runtime no-op, missing responsive invalidation, and WebKit's absent font-completion event. WebKit also needs a populated baseline probe: an empty input can report a baseline that does not match either visible text or its placeholder. Independent paint probes confirmed the populated measurement.

Firefox can commit horizontal editor scrolling at the next render frame. The harness now waits for that checkpoint; clean and corrected native fields exhibit the same timing.

Verification so far:

- Neighboring protected-control oracle: **290 passed**.
- General integration oracle: **999 passed**.
- Targeted native-input histories: **12 passed in Firefox; 12 passed in WebKit**, including fractional sizes, overrides, repeated application and lifecycle checks.
- Final library/demo builds, dedicated type checks and changed-source lint passed.
- Full Chrome native-input campaign: **386 passed / 11 failed**. These failures include real clipping and false rejection of intact antialiased text; they are not eleven distinct product defects.
- All **8 manual browser-runtime semantic mutants** were rejected by registered placement/native-behavior laws, with exact source restoration. These selected-history experiments are distinct from CLI mutation ownership.
- Gap run: **16 mutants, 8 neighboring-helper kills, 8 blocked** by the failing native-input oracle. Blocked mutants are not kills. No complete native-input mutation certification is claimed.

## Why a larger box is insufficient

At 12px reference sizing, MUI Josefin Sans loses the ring above “Å” in Chrome/WebKit. The independent reference paints it; the native value and placeholder omit it. Enlarging the content area while preserving the field frame does not restore it.

Independent experiments tried vertical padding redistribution, normal/full/profile/oversized internal line heights, appearance resets, full font-context matching, explicit equivalent font sizes, first-line/placeholder/internal-decoration selectors, text shadow and a diagnostic tiny stroke. None reliably restored both values and placeholders across Chrome, Firefox and WebKit.

Protective `@font-face` metric descriptors restore Chrome paint, but the installed WebKit renderer does not apply those metrics. Checking that the descriptor parses would have missed this.

## A promising font-asset prototype

![WebKit native input: original metrics, protected metrics, independent reference](metric-proof.png)

Left: original native input. Middle: protected metric tables. Right: independent
text reference. These are enlarged, unretouched screenshot crops; the first
column has lost the ring over the initial letter.


A separate scratch prototype changes only the vertical metric tables in four actual font resources: Josefin Sans and Epilogue, weights 400/700. It preserves glyph outlines/hints, character mapping, horizontal advances, shaping tables, cap height and x-height. All unrelated decoded font tables are byte-identical.

With those protected assets, all three browsers retain the tested accents, descenders and placeholders:

| Engine | Original paint failures | Protected paint failures | Native editing failures |
| --- | ---: | ---: | ---: |
| Chrome | 16 | 0 | 0 |
| Firefox | 0 | 0 | 0 |
| WebKit | 14 | 0 | 0 |

Each engine exercised 24 paint observations and 8 editing sequences. This is a bounded prototype, not all-font/all-glyph certification. The prototype used deliberately generous vertical metrics; a production envelope policy has not been adopted.

The width mechanism is now understood: on macOS, Blink uses font ascent in its preferred-width heuristic for native text inputs (its maximum-character-width estimate is the larger of average character width and ascent). There is an unresolved Chrome consequence: native `width:auto` inputs can become 9–10px wider even though the actual text width and advances remain identical. Explicit widths and `20ch` are unchanged. The fixed-width native MUI prototype passes all 24 paint observations and 8 editing sequences in each browser with unchanged dimensions. We must resolve the native-width contract before accepting a production asset transformation.

## The oracle itself needs a raster repair

Counting pixels darker than one threshold rejects some complete thin glyphs at fractional positions. One intact Inter case has essentially the same grayscale ink and identical bounds, but 79 versus 84 dark pixels. Moving only the complete independent reference horizontally by 0.125px makes the existing check pass.

A global grayscale threshold is also insufficient: independent complete-glyph controls refute that shortcut. The next enforcement candidate is a small allowed set of complete reference rasters at nearby subpixel phases, with one whole candidate required to satisfy the check. Known clipped Inter and Josefin controls remain distinguishable in the experiments so far. A bounded independent holdout accepts 64/64 complete non-grid specimens and the intact native Inter witness, while both historical clipping controls fail all nine horizontal reference candidates. Full native/browser/DPR campaigns and the combined phase/coordinate tolerance still need review before changing the canonical check.

## Proposed next boundary

Design a font-asset normalization oracle before implementing that subsystem:

1. Preserve glyph outlines, advances, character mapping and shaping behavior.
2. Change only the vertical metrics needed for the declared protective envelope; retain exact source/output provenance.
3. Keep familiar Inter-reference sizing, requested line height and native control geometry under the existing integration laws.
4. Keep the original font available for unmodified reference measurements; use a protected face internally where native editors need it.
5. Distinguish a font with supplied, processed asset evidence from an already-loaded family whose source bytes are unavailable.

An approval question for this next boundary is pending. No production font-asset transformation has been implemented.

The last point adds an asset/evidence boundary to the current loaded-family-only approach. It needs a design decision before production work. The typography.js-style theme controls can remain the same; font asset registration belongs in the supporting registry/build integration.

Current code and the asset experiment remain local and uncommitted. The font binaries are research artifacts, not distributed package assets.
