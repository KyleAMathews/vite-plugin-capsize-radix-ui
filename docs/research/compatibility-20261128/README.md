# Compatibility prototypes — November 28

Three Claude Code agents ran with `claude -p` in isolated source copies and completed executable prototypes. This round changes the diagnosis and provides implementation candidates; the canonical production source has not been changed.

## Follow-up: shared asset/CSS engine

The [next experiment](asset-followup/README.md) receives compact profiles, clipping and real mixed-inline content, plus direct glyph-advance controls and DPR1/2appearance comparisons. Final engine source is unchanged: measuring final asset bytes avoids the proposed runtime normalization flag. Small raster differences and a Firefox mixed-role witness remain, and common metrics alone still do not fix older-engine trimming.

## What actually fails today

**Installed stock Firefox 161 supports native `text-box` and runs the existing demo.** The parent tested all four integrations (Radix, Base UI, shadcn and MUI), all three demo pages, and both Inter/regular and Work Sans–Fraunces/compact settings: **24 readiness/content smoke histories, zero page errors**. The public Inter text-style helper also meets the existing exterior/line-height tolerances.

**Pinned Playwright Firefox 153 does not support `text-box`.** The unchanged demo rejects it, and the public helper adds about 14.5px of exterior height to the two-line sample even though its requested 23.2px line height is retained. Earlier statements about Firefox need this version distinction. A successful stock-browser smoke is not a full clipping/caret certificate.

The declared floor still reaches Firefox 113, Chrome 111 and Safari 16.4. Several emitted critical features exceed those floors. The size agent's saved MDN BCD research reports these first supported versions:

| Feature | Chrome | Firefox | Safari |
| --- | ---: | ---: | ---: |
| text-box-trim | 133 | 154 | 18.2 |
| @scope | 118 | 146 | 17.4 |
| @property | 85 | 128 | 16.4 |
| lh units | 109 | 120 | 16.4 |
| cap units | 118 | 97 | 17.2 |

That research also flags Safari 26.0–26.3's partial @scope behavior on inputs/textarea. This has not yet been reproduced here. Current-browser success does not clear the existing older-browser compatibility gate.

## What the agents built

**Original-font CSS guides.** Empty inline pseudo-elements can supply the requested first/last extents, including ordinary nested lists and quotes, without new markup or rewritten fonts. They only work when the requested envelope can contain the natural line boxes. The parent found an omitted common failure: compact profile at 16px/1.45 leading. Inter, Josefin Sans and Arvo get different exterior heights. Larger inline roles can also exceed the envelope. This is useful research, not a universal drop-in backend.

**Symmetric font metrics plus CSS pseudo trimming.** A separate prepared face changes only vertical metric/checksum fields, retaining outlines, advances, shaping and hint tables. The parent checked nine unique aliases' binary tables and replayed the held-out Firefox experiment: **144/144 leaf cases fit the existing per-line height and endpoint/advance budgets**. Eight five-line totals miss a stricter flat 0.05px height budget by about 0.002px; that stricter budget is not the existing law. The route needs build-time assets, prepared naming/license metadata, separate native-input handling, and more integration work. Old Chromium rounding and larger inline roles remain open.

**CSS sharing.** The third agent prototyped shared derivations and responsive templates, measured substantial savings, and ran eight existing suites (1,483 tests on its final prototype). Its broad candidate also changes MUI viewport precedence and makes more behavior depend on mounting the stylesheet. The parent found additional regressions in standalone sizing and responsive hex colors, so that whole patch is not ready for adoption.

## Prepared fonts with ordinary framework CSS

The parent tested a different use of the retained build-time experiment: uniformly scale glyph outlines/advances by the frozen appearance factor, then use Inter's vertical metrics. Radix and MUI received these fonts through their normal family settings and otherwise used ordinary framework CSS. No typography-engine stylesheet or framework font-size correction rules were mounted.

Across Chromium 151, Firefox 153 and WebKit 26.5, all **117 prepared-face probe observations** matched the corresponding original Inter reference for the measured line heights, body/heading baselines, control frame heights and editable input element heights. Another 39 reference observations served as controls. Removing the baseline markers changed none of the measured heights. The tested prepared faces were Inter, Josefin Sans and Source Serif 4, all static 400 normal; the pre-existing baked-asset hashes were checked before loading.

A second run added the unmodified original fonts. Josefin Sans's body/heading baselines differ in every tested engine; Source Serif differs in Firefox/WebKit but already matches in Chromium. The prepared versions match in that run too. Control and input frame heights already match with the original fonts, so equal frames alone are not an improvement delivered by preparation. The experiment establishes corrected text baselines and native-style compatibility, not improved input paint/alignment. A first sandboxed control-run launch aborted before testing; the permitted local-browser rerun completed.

This is evidence for a useful simplification: prepared assets could let native component size rules work directly, removing the need to reproduce much of their sizing CSS. It is not yet a complete backend. Exact compact/profile envelopes, mixed-size inline text, native input glyph baselines, clipping, carets, variable faces, synthesis, other operating systems and transformed-font hinting/rasterization remain outside this experiment. All layout comparisons are within each browser, not pixel-identical output across engines. Visible-size accuracy remains governed by the frozen sizing study rather than these box measurements.

The existing public `compileFontSource` preserves source bytes; this experiment does not change that contract. A transforming preparation mode would need its own artifact/provenance/once-only-sizing laws and complete family/weight/style/subset handoffs. Font asset bytes and build cost also need separate reporting alongside CSS savings. Do not equate this route with the symmetric-metrics-only alias: the latter preserves glyph outlines, while the baked route scales them.

## A narrower size experiment

The parent isolated only responsive-template sharing on otherwise unchanged production code, retained all existing helpers and MUI native options, and added conservative fallback for hashes, quoted/escaped strings and URLs. The standalone sizing and responsive-color counterexamples pass. The tested Radix fixture (408 elements at eight widths) has no observed differences in Chrome 151, Firefox 153 or WebKit 26.5.

| Fixed three-snapshot output | Before raw | Narrow candidate raw | Before gzip | Candidate gzip |
| --- | ---: | ---: | ---: | ---: |
| Radix | 1,039,374 | 440,889 | 69,854 | 27,441 |
| Base UI | 117,066 | 69,061 | 9,506 | 7,383 |
| shadcn | 313,260 | 313,260 | 20,792 | 20,792 |
| MUI core + native SSR | 2,131,186 | 2,083,459 | 90,372 | 88,347 |

This is a bounded preservation experiment, not a compatibility fix or a 50× result. Canonical owning-oracle receiving and independent review are still needed before promotion.

## Implementation choice and next work

For exact tight boxes on older engines, CSS-only guides cannot handle every existing legal case. An optional SSR text/prose renderer could supply internal structure where needed without browser measurement JavaScript; high-level theme settings would remain the same. **The question about allowing that additional integration surface is pending.** No exact-box law has been weakened. This choice concerns the fallback for older engines; Firefox 161 already uses native trimming. The prepared-asset/native-CSS result is a separate promising simplification and does not establish that wrappers are necessary for all ordinary text.

The next implementation slice should test the prepared-asset/native-CSS handoff against the real integration oracles, beginning with family/role selection and once-only sizing. Keep the original-font path explicit. For the older-engine exact-box fallback, receive compact/large-inline/nested cases before selecting the rendering surface. Removing @scope/@property/unit dependencies is separate work required by the declared older floors. Current experiments do not justify raising browser floors or weakening geometry laws.

The size experiments are preserved for later adoption. One-ULP arithmetic differences are technical receiving questions against existing tolerances, not automatically new product decisions. A claimed production inline-code line-height defect in the font report is unproven because that probe omitted the production zero-leading code rule; the parent review records this qualification.

## Reports and reproducible evidence

- [CSS-only layout report](reports/css-guides.md)
- [Font-metric report](reports/font-backend.md)
- [CSS-size report](reports/css-size.md)
- [Parent review and qualifications](PARENT-REVIEW.md)
- [Narrow core-sharing prototype](prototypes/responsive-sharing.md)
- [Actual Firefox 161 demo smoke](receipts/firefox161-demo-smoke.json)
- [Older Firefox/Chrome baseline](receipts/firefox153-chrome151-baseline.json)
- [Independent font replay](receipts/font-replay-summary.json)
- [Compact-profile counterexample](receipts/css-guide-compact-counterexample.json)
- [Prepared fonts with native Radix/MUI CSS](receipts/native-baked-fonts.json)
- [Prepared/native CSS original-font controls](receipts/native-baked-fonts-controls.json)

All tests here ran on macOS. No Windows/Linux or actual old Safari execution is claimed. Official old-Chromium metadata was available, but archive downloads returned HTTP 400 through the current gateway; no old Chromium binary was downloaded. The previously published preview remains unchanged.

## Archive and reproduction boundary

The reports are retained agent findings; the parent review and qualifications take precedence over unverified agent claims. The selected receipts and parent probes are copied here. Full isolated source trees, font files, build artifacts and browser logs remain in the local chat workspace; none are implicitly adopted production dependencies. The .cjs.txt files are source snapshots. Run the originals under /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/compatibility-20261128; they depend on that directory layout, retained assets and installed browsers. They are not portable CI runners.

The responsive-sharing patch is an unmerged candidate against the recorded 42-file source graph. It needs receiving through the owning oracles and independent review before adoption. Native-CSS prepared-font results are an experiment over pre-existing transformed assets, not a change to the byte-preserving compiler.
