# Parent review of the compatibility prototypes

Research only. The canonical production source is unchanged. These are findings over bounded experiments, not a completed Firefox repair or stable browser certification.

## What was independently checked

- Reproduced the unchanged actual demo: Chrome 151 becomes ready; Firefox 153 stops at the text-box support check. The unchanged public text-style helper keeps the requested 23.2px line spacing in Firefox but adds about 14.5px of unwanted exterior height for the two-line Inter specimen.
- Subsequently tested the installed stock Firefox 161 through Playwright's moz-firefox channel. It supports native text-box trimming. The unchanged actual demo passes 24 readiness/content smoke histories (four integrations, three pages, two font/profile combinations), with no page errors; the Inter helper meets the existing geometry tolerances. The older 153 failure is not evidence that all current Firefox versions fail. No full native-paint/caret certification follows from the smoke.
- Checked nine unique symmetric font aliases (ten manifest records): original resource hashes, prepared hashes, symmetric metric pairs, and byte equality of all unchanged binary tables. Glyph, advance, shaping and hint tables remain unchanged.
- Replayed the font prototype in a separate output directory: 144/144 Firefox held-out leaf cases meet the existing per-line height budget and endpoint/advance tolerances. The agent's stricter flat total-height check passes 136/144; the remaining five-line totals miss by about 0.052px. This is a replay of the prototype driver, not a new independent canonical oracle.
- Checked the CSS guide prototype against an omitted everyday configuration: compact profile, 16px body size, line-height 1.45. It fails the exact exterior law for Inter, Josefin Sans and Arvo; the regular-profile neighbors pass. Results: parent-guide-compact-check.json.
- Checked the current CSS-size prototype's standalone fontStyle result without a mounted theme stylesheet. The baseline requests and computes 18.5px; the candidate inherits the parent's 11px because its scale derivation is missing. Results: parent-standalone-font-style.json. This must be preserved or explicitly redesigned before adoption; mounted-page equivalence alone misses it.
- Checked responsive colors through the public Typography compiler. Changing bodyColor from #111111 to #222222 works in the baseline. Numeric-literal interning emits an invalid #var(...) token in the candidate, so both viewport sizes render black. Results: parent-responsive-color.json. A token-aware or conservatively guarded interner is required; size-only responsive fixtures do not cover the whole patch API.

## Qualifications to the agent reports

The guide mechanism only enlarges the first/last line boxes. It cannot trim a line box below its natural height. The compact example is therefore a practical restriction, not just an exotic large-inline edge. Font-file metric differences can reappear as different box heights outside the guide's fitting window. Do not call it a generic drop-in replacement.

The symmetric-font fallback handles tighter leaf boxes without changing outlines. It does not establish full mixed-inline, native component, native-input, old-Chromium, old-Safari or cross-OS behavior. Input fonts must remain separate, and prepared font naming/license metadata needs finishing before distribution.

The font report's claim about a pre-existing production inline-code line-height bug is **not established**. Its composition stylesheet sets code family and size but omits the production zero-leading code rule. It also approximates inline-code sizing using the code face's blended scale rather than resolving the production surrounding-lowercase relationship. The observed growth is real for that probe, but it is not evidence of a regression in the actual engine. Test the real compiled typography output before opening a product bug.

The guide report's larger-inline witness is an implementation limitation under the existing exact exterior guarantee. It does not, by itself, require weakening that guarantee. Extra internal rendering structure is an alternative implementation, while accepting larger boxes would change the promise.

## Remaining integration choice

An optional SSR text/prose rendering surface could supply the internal structure that the exact tight/mixed cases need, preserving authored size, leading and spacing without browser measurement JavaScript. The current stylesheet-only API cannot insert markup. A question about allowing that additional integration surface is pending with Kyle; the exact-box law has not been weakened.

The CSS-size experiment remains separate from compatibility. Its safe pieces need to preserve standalone helpers and native options-only usage as well as mounted sheets. No prototype change has been promoted on the strength of raw byte counts.

The size agent's final MUI candidate deliberately changes rendered colors/leading at responsive thresholds and loses additional options-only behavior. Its proposed native-precedence bug fix needs separate native-reference receiving, and the mounting-contract choice remains explicit. It is not a pure preservation refactor.

The P3a arithmetic experiment is not automatically blocked by a numerical-policy decision. Its reported one-ULP/1/64px differences must be compared with the already adopted behavioral tolerances, not an incidental exact computed-style-string comparison. No request to widen tolerances is justified yet. The reported sub/sup capture difference still needs actual histories and judgment under the current source-sizing law. These are technical follow-ups until evidence establishes a genuine conflict in authority.

## Actual old-browser acquisition

Official package metadata identified Playwright 1.31.2's Chromium 111.0.5563.19 (revision 1048). Two official CDN HEAD requests and one small-range request to Microsoft's mirror returned HTTP 400; the latter body was GatewayExceptionResponse. No old browser binary was downloaded or launched. Current-engine forced-fallback results are not old-floor execution evidence. See old-chromium-acquisition.json.

## Narrowed responsive-sharing experiment

The parent isolated only the responsive interner/native rule hook on unchanged canonical source, retaining all original normalization helpers, source/code derivation and MUI native options. Varying values containing hashes, strings, escapes or URLs use the original emitter. This passes the parent standalone-size and responsive-color counterexamples. Its Radix comparison has zero observed mismatches over the 408-element fixture/eight widths in Chrome151, Firefox153 and WebKit26.5. Three-snapshot raw CSS falls 1,039,374 → 440,889 bytes for Radix and 117,066 → 69,061 for Base UI. shadcn stays unchanged; MUI's native output stays unchanged while core CSS shrinks slightly. See parent-core-intern/README.md. This remains a research candidate pending canonical owning-oracle receiving and independent review; it does not fix compatibility.

## Prepared assets as an adapter simplification

The font agent assessed baked appearance assets mainly as a leaf-trimming backend. It did not test whether putting the appearance factor and Inter metrics into the face lets component frameworks retain their native sizing CSS. The parent added that comparison, using the retained November25 baked Inter/JosefinSans/SourceSerif4 assets with original hashes, normal static400 faces, no engine CSS and no font rewrite during the run.

In Chromium151, Firefox153 and WebKit26.5, all117 prepared-face probe observations match original Inter's measured native Radix/MUI element geometry and ordinary CSS sizes/leading. There are39additional original-Inter reference observations. The cases include two-line body/heading baseline markers, four Radix/three MUI button sizes and one input each. Marker removal changes no measured height. Input glyph baselines, clipping and caret paint are not measured; element-box equality does not certify them. This neither proves optical matching nor solves exact compact envelopes and large-inline composition.

The original-font control rerun preserves zero prepared-face mismatches and exposes Josefin text-baseline differences in all three engines, plus SourceSerif text-baseline differences in Firefox/WebKit (Chromium already matches). Original-font control/input frame heights already match. The benefit shown by those controls is text baseline normalization, not fixing frame heights. The initial sandboxed control-run Firefox launch aborted before a page was tested; the permitted rerun completed. See native-baked-fonts-controls.json.

This suggests a substantially smaller native adapter path worth receiving under the existing integration laws. It does not change the byte-preserving compileFontSource contract. Scaled outlines/advances, hinting/rounding, asset naming/licenses, exact family/weight/style/subset ownership and once-only normalization need an explicit transforming-artifact contract before production. Source/asset/build bytes must be counted separately from CSS savings. No production or frozen study file changed.
