# Independent review: asset/CSS normalization follow-up (research slice)

Reviewer: fresh Claude session. This is an independent review, not a self-review. I read `oracles-review/SKILL.md` in full. Under the 5-minute budget I did **not** read the linked checklist, glossary or instrument cards, and I did not re-read the canonical `geometry.oracle.test.ts` or `reference-composition-design.md`. Wherever I name a contract obligation below, I took it from `parent/PLAN.md`'s restatement of it. Treat those findings as checked against the plan, not against the source authority.

I did no replay. All evidence comes from reading the scripts and re-aggregating the existing JSON results with read-only Python one-liners. I wrote nothing outside `review/`.

Experiment root: `…/compatibility-20261128/asset-followup`. Paths below are relative to it.

## Verdict (bounded)

The narrow conclusions are supported, within the stated scope (macOS, DPR1 geometry, static 400 normal, three faces, two sizes, finite specimens):
- On engines with native `text-box`, the leaf geometry for native-trim (CSS and asset paths) matches an expected value A+(n-1)L+D that is not derived from emitted CSS.
- The Inter-metric pseudo backend fails in Chromium and in both Firefox builds, and that failure is kept.
- The certified fitting specimens lose no ink when clipped.
- The baked assets do not rasterize identically to originals at R×c.

Three things limit how far those results reach. Each one changes what the evidence can be said to show:

1. **The leaf geometry cannot see glyph scale (F1).** Passing native-trim leaf rows say nothing about whether the asset handoff gives the right glyph size. The marker that returns factor 1 is also essentially untested (F2).
2. **The integration "differential" does not compare widths or glyph size, and checks code x-ratio on asset rows only (F3, F4).**
3. **The engine named "firefox" (Playwright 153.0) has no `text-box` support.** Its native-trim results are an unsupported-engine control, not evidence for or against the normalization (F6).

Nothing here shows that font, caret or platform compatibility is solved. No artifact claims that it is, and none should be read that way.

## Findings

### F1. The leaf model cannot detect a wrong appearance scale (limitation; affects interpretation)
- **Claim challenged:** PLAN.md says "scale follows frozen 5:3 actual-x/visible-width policy" and that the asset and CSS paths hold the same guarantees. Leaf passes appear as support for both backends.
- **Evidence (read from source):** In `parent/probe-leaf.cjs:9` the expected A, D and L come only from the reference size, the profile and leading (`cap=size*1490/2048`). The driver measures the baseline positions and the box height (`:28-33`). Native trim sets padding relative to the emitted font's own ex/alphabetic edges. So a doubled factor, or a missing factor, changes ex and padding together and leaves the observed A, D and L unchanged. No wrong-scale control exists in the leaf, integration or clipping probes. PLAN.md requires "wrong-scale/source controls must demonstrate sensitivity", but only `appearance-review` has one (`wrong` = baked @1.05R), and that is a raster probe, not a geometry probe.
- **Consequence:** 36/36 asset/native-trim in Chromium, WebKit and firefox-stock is evidence about **trim and reserve geometry** only. It is not evidence that the handoff produces the right glyph size.
- **Next experiment:** Add to the leaf and integration probes an observed rendered x-height or run width, using a Range width or a glyph-only ink capture, compared against the independent prediction `R × refX` and the frozen-policy width. Add a wrong-scale mutant there too, such as a forced factor of 1.05 or removing the handoff for the original face, and show that it fails.

### F2. The handoff marker is nearly a no-op, and no perturbation of it was run (limitation)
- **Evidence (run on existing data):** In `parent/faces.json` the remeasured engine scale for the baked assets is already 1.0000024 (Josefin) and 0.99987 (Source Serif). The only effect of `__experimentAssetNormalized` (`parent/src/typography/font-normalization.ts:35-36`, the only diff against canonical `src`) is to remove a deviation of about 1e-4. At 16px that is roughly 0.002px, well below every screen used.
- **Consequence:** The finding "the asset path returns factor 1" is confirmed by the computed `fontSize: 16px` for asset rows (integration results). But a run without the marker would almost certainly give the same observations, so the marker's necessity, and whether it reaches the engine through `Typography({fonts})`, is not demonstrated by any observation.
- **Next experiment:** Run asset rows with the marker stripped and with the marker wrongly set on an original face. The second case should fail visibly: Josefin original at factor 1 is about 23% too small.

### F3. The code-x-ratio screen runs on asset rows only; the CSS path is never checked (confirmed defect in the probe)
- **Evidence (read from source):** At `parent/probe-integrations.cjs:63`, inside `for(const row of rows.filter(r=>r.kind==='asset'))`, `Y=planAnchor(row.family,'css')…` is computed but **never used**. `actualRatio` uses only the asset X. The CSS reference row's code-to-body ratio is never evaluated.
- **Consequence:** For the CSS path the .92 inline-code claim is "run but not checked". The screen is also not a differential.
- **Repair:** Compute the ratio for every row with that row's own body anchor, and report the result per kind.

### F4. The integration differential leaves out width and glyph-size observations (limitation)
- **Evidence:** `width` is recorded but never compared (`:63` compares only `height`, `y` and baselines). Probes are `<p>` blocks in 420px hosts, so the recorded width is the container width and says nothing about glyph advance. Inputs and buttons are compared on `y` only. Native-input glyph paint and baselines are explicitly unverified (scope string `:72`).
- **Consequence:** "Asset ≈ CSS" in integration means the line boxes agree. It does not mean the text looks or measures the same.

### F5. The .0001 code-x screen flags are Firefox computed-style quantization, confirmed by the Inter control (classification of the 18 firefox-stock code-x flags)
- **Evidence (run on data):** firefox-stock flags code-x for **Inter** (actual 0.920293 at 17.3) as well as for Josefin (0.920494 at 16). For Inter, the CSS and asset paths both have factor 1 and identical metrics, so the flag cannot come from the asset handoff. The flags line up with computed font sizes snapped to Firefox app units (1/60px).
- **Classification:** benign screen noise. It is not a product failure, and it should not be reported as one. As the task notes, it uses computed style, not rendered x.

### F6. Engine labels: "firefox" is the unsupported Playwright 153 build; "firefox-stock" is Firefox 161 (clarification)
- **Evidence:** `leaf-results.json` contains `('firefox','153.0',nativeTextBox=False)` and `('firefox-stock','161.0',True)`. The ~10.5px native-trim leaf errors and the 234 integration mismatches under "firefox" are expected on an engine without `text-box`. They show that the asset and CSS paths **diverge on unsupported engines**, because baked faces carry Inter's hhea metrics and so change the half-leading. They do not show a fault in the trim implementation.
- PLAN.md says "Test actual Firefox153 separately". The 153 run uses Playwright's patched Juggler build, not a branded release. This is fine as an unsupported-engine probe, but it should be labeled that way. The appearance review's "firefox" is the same Playwright 153 build (its Limits section says so).

### F7. The pseudo backend's expected baseline is a copied font-metric formula; its failure is kept correctly (supported, with a note)
- **Evidence:** `parent/probe-leaf.cjs:13` hard-codes `B=(L+size*(1984-494)/2048)/2` from the assumed Inter hhea values. The expected A and D for this backend still come from the independent leaf formula, so the check is not circular. Failures were kept: Chromium max endpoint error 0.633px, both Firefox builds 0.307px, WebKit passes. The cause is probably engine rounding of ascent and descent, but that is **unverified**. No browser calibration entered the CSS, which matches the plan.

### F8. Clipping certification is sound but sits far from the clip edge (limitation)
- **Evidence:** `parent/probe-clipping.cjs:12` certifies when the outline is at most A−2 and D−2. The actual clip edge is A and D, so every certified sample has at least 2px of clearance. The tightest case is Inter compact "Agypqj" (descender 6.04 vs 6.11). The method is sensitive: non-fitting Josefin compact accent loses 128–133px in Chromium, and certified cases lose 0. `geometryUnchanged` was true in the rows I sampled.
- For CSS faces the outline size is predicted as `size*sourceScale` (from the prior manifest), not from emitted CSS. That is independent by design, but no recorded check confirms that the emitted font-size equals that prediction. The integration data does show 19.6847px = 16×1.2303 for Josefin, which agrees.
- **Consequence:** "Certified ink is preserved under clipping" holds for these 14 cases per engine. It says nothing about the 2px bleed margin itself, interline collisions or native controls, as the probe's scope string says. The unsupported Playwright 153 Firefox was not part of the clipping run.

### F9. Small asset-vs-CSS line-box differences on supported engines remain unexplained (follow-up question)
- **Evidence (run on data):**
  - Chromium and WebKit: Josefin and Source Serif, semantic `list`, `list-inner`, `quote-inner` and `following`, `y` differences of 0.06–0.08px.
  - firefox-stock: MUI `large-inline`, `button` and `input` differ by **0.567px**. The value is identical for Josefin and Source Serif (asset height 74.883 vs CSS 74.317 for both), at 17.3 compact.
- That the delta is the same for families with different corrections (1.23 vs 1.03) suggests it comes from the shared Inter vertical metrics baked into the assets. Those metrics affect a mixed inline that keeps its own leading, and the list-marker or untrimmed `following` boxes. It does not look like a scale error. This is the "mixed inline own leading" domain, where PLAN.md correctly makes no plain-leaf claim.
- **Classification:** an observed backend difference, not a defect against an adopted law. It does falsify any claim that the asset path is layout-identical to the CSS path in all integration roles.

### F10. Appearance review: the Chromium DPR1 artifact. The identity control supports "not a font effect", but "regardless of font" overreaches (partly supported)
- **Evidence (run on `appearance-review/results.json`):** In Chromium DPR1, ink `minY`=49 (vs 56–67) shows up on alternating captures in a sequence that continues across rows. For example, in prose16 it hits `orig_repeat` and `baked`, and in accent16 it hits `orig`, `decoded` and `wrong`. Each row has 5 captures, so the phase flips from one row to the next. That pattern fits capture order. The **identity** pair (same bytes, same size) differs by about 2px, so the mark is not caused by baking. Screenshots use `caret:'hide'` and `animations:'disabled'` (`raster-probe.cjs:190`).
- **However:** the mark appears **only in the Source Serif block**. The Inter and Josefin blocks in Chromium DPR1 show identical `minY` across all five variants. The report's phrase "no matter which font is being drawn" holds within that block (orig, decoded, baked and wrong all show it), not across faces. The root cause is unknown. It could be page state left over from that face's `setup()`, a font-loading side effect, or a compositor tile.
- **Effect on observations:** the report says the mark was not masked and identifies it as the cause of the 8–18px `dMinY` in 6 baked rows. That is correct, and those rows' `changedPx` include up to about 2 spurious pixels. Other conclusions are unaffected.
- **Next experiment:** Reorder the faces, or run Source Serif first or alone, and repeat orig vs orig_repeat with a fresh page per block, to see whether the artifact follows the block or the capture count.

### F11. Appearance-review scope is stated correctly (supported)
- The wrong-scale control (+5% width, relL1 above 1.2), the container control (0 px) and the Inter control (pixel-identical) show the capture is sensitive and the bytes are equivalent. The ~2.7% Josefin ink deficit is reported as a magnitude, with an **unverified** CoreText hypothesis. The report proposes no pixel law and correctly makes no claim about hinted, Windows or Linux rasterizers. This fits the evidence.

### F12. The UPM variant was still being written during this review (status)
- At review time `upm-variant/` gained `faces.json`, `leaf-results.json`, `results.json` and `raster.log` ("rows 108 errors 0"), all timestamped 20:08. I checked only the build design and the leaf log.
- `build.py` asserts that only `head`, `hhea` and `OS/2` change, and it keeps every glyph, advance, GPOS/kern and hint table byte. Integer UPM gives relative scale errors of −0.023% (Josefin, U=813) and −0.013% (Source Serif, U=971), according to `manifest.json:46,72`.
- The UPM leaf log shows the same pass pattern as the parent. Because of F1, that pattern **cannot** confirm the UPM variant's scale. Only its raster results, which I did not review, could speak to appearance.
- This variant is an unreviewed experimental candidate. It is not a change to `compileFontSource`.

## Things that held up
- The leaf expected geometry is independent of emitted CSS, apart from the measured-ex floor in `:36`, `A=max(p.A, observed.ex)`. That floor uses an observation in the expectation, but it is never active: in all 432 rows `ex < A`.
- Marker removal changed element height by 0 in all leaf rows and all integration probes. Marker perturbation of the baseline itself was not separately measured in integration, only of height.
- Within each engine, CSS vs CSS is the reference, and no cross-engine pixel identity is required.
- Canonical `src` is unchanged. The scratch copy differs by exactly the 2-line handoff.

## Not reviewed / remaining uncertainty
- The canonical `geometry.oracle.test.ts` and `reference-composition-design.md` were not read under this time budget. Contract obligations were taken from PLAN.md.
- Several result details were not reviewed: all clipping rows for WebKit and firefox-stock, the `upm-variant` raster `results.json` and diffs, and `comparison.png`, which I did not view.
