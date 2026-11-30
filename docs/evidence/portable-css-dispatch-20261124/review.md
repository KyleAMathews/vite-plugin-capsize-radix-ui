# Independent review: scratch CSS feature dispatch

Reviewed November 24–25, 2026 with the installed `oracles-review` skill, glossary and checklist v1. Read the script and all three saved receipts; independently audited source/font bytes and recomputed saved geometry results. Ran pure checker corruptions and a cleanup-failure probe. **No browser, native UI, production or full-campaign rerun was performed.**

**Supported conclusion:** the original scratch experiment receives the three previously frozen leaf formulas through CSS feature-query dispatch on the recorded macOS browser installations. All 192 clean cases per engine pass the unchanged 0.05px bounds. It does not establish a production implementation, broad browser/OS support or an oracle bug-class closure. Two scratch-instrument enforcement findings are recorded below; neither changes the clean saved measurements.

## Reviewed identity and independent reconstruction

Original script SHA-256: `c7b8fe369af82e85e246fab4ff58df54ca06f4ef4010a03bb2f5066337ee6157`.

Frozen input bytes SHA-256: `6d3935f644334fa647261dbc2df291f51a0898bb727ac06a73108a0d76f4daa7`. The freeze predates these receiving launches and identifies source commit `3d3cd6fd009507fb530e5422db3aea040f5186c8`. All three receipts embed the same parsed freeze and record matching script/freeze hashes before and after the run.

Pure audit files: `review-portable-css-dispatch-pure.cjs` and `review-portable-css-dispatch-pure.json`. This audit independently reopened all eight font resources and confirmed byte hashes, units per em, hhea ascent/descent/gap, OS/2 typo metrics, use-typo flag and absence of MATH against the freeze. Every font contains the complete `Hgypqj` sample. This reduces the risk of a loaded face silently falling back for sample glyphs. Unique aliases and explicitly loaded exact-source FontFaces avoid dependence on a local family with the same name.

The script hashes the Node executable and launched browser entry path before/after; all receipt pairs match and the current entry-file hashes still match. Reported browser versions are Chrome 158.0.8127.38, Firefox 153.0 and Playwright WebKit 26.5 on Darwin arm64. These are **entry-file fingerprints**, not complete browser-installation hashes. In particular, WebKit's hashed path is `pw_run.sh`, which launches other executable/framework files; Chrome also has framework/resources outside its launcher. Do not call this an immutable fingerprint of every loaded browser dependency or native Safari.

Independent expectation for one three-line portable leaf: first baseline equals the authored top reference inset; subsequent baselines differ by requested explicit line height; total height equals top inset plus bottom inset plus two line heights. The checker derives these target relationships without using the selected engine formula or browser output. The per-engine raw-baseline expectations repeat the prior frozen leaf hypotheses; they are controls for those hypotheses, not a new derivation of engine behavior.

The clean route computes every candidate before CSS selection and assigns the whole candidate values to custom properties. `@supports(font:-apple-system-body)` selects WebKit's candidate; the later `@supports(-moz-appearance:none)` deliberately gives Gecko priority. JavaScript reads the resulting `--selected` value only to choose a different rival formula. It does not choose the clean branch from navigator data or engine name. The outer driver uses the engine name for launch and checking the expected branch token; those responsibilities remain separate.

## Receipt completeness and independently recomputed results

Eight faces × three sizes × two line-height ratios × two line counts × two translations = **192 cases per kind**, or 576 rows per engine. The three kinds are raw, portable CSS and deliberately wrong rival. Exact key membership, row count, uniqueness, face fields, finite geometry and baseline-array length are checked. These jointly prevent a missing case from being covered by a duplicate.

| Recorded engine | Raw failures | Portable failures | Rival failures | Maximum portable baseline/height error |
| --- | ---: | ---: | ---: | --- |
| Chrome 158 | 0/192 | 0/192 | 164/192 | 0.010052 / 0.038715px |
| Firefox 153 | 0/192 | 0/192 | 192/192 | 0.026402 / 0.031218px |
| Playwright WebKit 26.5 | 0/192 | 0/192 | 172/192 | 0.014637 / 0.015798px |

The independently calculated rival failures are baseline failures; rival block heights and inter-line advances stay within bounds. Raw controls have zero baseline/height/advance failures. All 1,728 rows report no marker-induced height, width or text-top perturbation above 0.02px. Actual receipts all report DPR 1, no page errors and correct branch token on every row.

These rival results show a wrong baseline formula is distinguishable in the bounded domain. They are scratch receiving controls, **not registered oracle mutation kills**. The remaining individual rival cases that fit within tolerance do not justify an assertion that every case distinguishes every formula. No such exhaustive-distinction claim is needed for the reported aggregate control.

## Finding D1 — declared context premises are recorded but not enforced

- **Challenged claim:** the terminal bounded-receiving status requires the declared browser context to have been received.
- **Authority:** controlled-premise and information-sufficiency requirements ORC-005/014 when this research is cited as evidence, and the script's DPR-1/macOS feature-dispatch scope.
- **Smallest witness:** retain every geometric row and change only `observed.dpr` from 1 to 2, or remove `observed.capabilities`. The extracted original checker still returns `bounded-candidate-received` on every engine.
- **Evidence:** pure corruption of saved observations using the exact original checking block; all three valid receipts first reclassify to their original success status. Results are in `review-portable-css-dispatch-pure.json`.
- **Meaning:** current receipts contain the expected data, so this does not invalidate their measurements. It shows the terminal classification would not guard those premises if a receiving environment or receipt became inconsistent.
- **Repair:** validate received DPR/context schema and feature flags needed for dispatch; derive the token expected from the recorded capability result and the declared priority. Require the intended platform where the candidate is explicitly platform-bounded. Reject missing/nonfinite context as acquisition/premise failure. Keep future unsupported combinations explicit rather than relabeling them as a geometry success.

## Finding D2 — a cleanup rejection can erase the entire receipt

- **Challenged claim:** an acquisition/receiving failure can always be inspected independently of cleanup failure.
- **Authority:** ORC-010 when this script supplies evidence; preserving raw observations is also the script's explicit new-output-path policy.
- **Smallest witness:** an existing acquisition error has populated `record.error`, then `browser.close()` rejects. The `finally` block awaits close before writing the JSON, so it never saves the record.
- **Evidence:** pure execution of the actual finalization statements with a rejecting browser collaborator returns only `injected-browser-close-failure` and `receiptWritten:false`. No real browser was launched. Saved under `cleanupFailureProbe` in the pure audit JSON.
- **Repair:** attempt close, retain any cleanup error separately, and write the primary record regardless. Preserve primary status/error plus cleanup diagnostics and a failing process outcome when the receipt cannot be completed. Do not overwrite a prior receipt.

## Corruption checks performed and further useful checks

After confirming each unmodified receipt still yields `bounded-candidate-received`, the pure audit showed that these corruptions are rejected or downgraded correctly in all three engines:

- Omitted row, duplicate row, wrong face identity, nonfinite baseline, or altered source-resource receipt.
- Wrong first baseline, block height, inter-line advance, or CSS-selected token.
- Marker-induced geometry change above 0.02px, or changed before/after identity.

DPR change and missing capabilities are the D1 gaps above. A first attempt at the review-only extraction omitted its lexical `errors` input and failed with ReferenceError; that setup mistake is preserved separately as `review-portable-css-dispatch-pure-setup-error.json`, was corrected, and is not counted as a rejection.

Useful next pure controls: missing/invalid capability fields, simultaneous feature support and its explicit precedence, unknown platform/context, missing/extra source identities, mutated embedded freeze, malformed metric inputs, and simultaneous primary/close/write errors. A narrow later receiving witness could check that the chosen branch still applies when optional modern CSS features are absent, while retaining exactly the same geometry targets and tolerance. Do not rerun the whole campaign merely to validate receipt shape.

## Independence and honest limits

- The portable relationship model is independent of the formula selected by CSS. The raw engine formulas are deliberately the same frozen hypotheses under test; their agreement is observational evidence, not contractual authority.
- Source data hashes, metrics and sample coverage are independently confirmed. The browser's `resources` array echoes the requested hashes after FontFace load; it is not a browser API that proves which source shaped every glyph. Exact data URLs, unique aliases, matching descriptors, synthesis disabled and independent glyph coverage make the bounded original-font premise reasonable; production fallback or script coverage needs its own receiver.
- Feature-query dispatch is an **engine proxy**, not a semantic probe of baseline rounding. The CSS conditions currently correlate with the recorded engine formulas. Their continued correlation across versions, forks, operating systems and native Safari remains unverified. No automatic rounding-behavior detection was demonstrated.
- The existing freeze/leaf candidates were reused. This is a new CSS selection/receiving experiment, not a fresh independent holdout proving the formulas generalize.
- The probe uses explicit px font size/line height, supplied original static faces, an isolated leaf, one DPR, one text string and two translations. It does not certify `normal` leading, nested mixed fonts/roles, minimum line-height floors, native inputs/carets, fallback loading, paint clipping, glyph scaling quality, vertical writing, responsive composition, SSR output or arbitrary authored CSS.
- Firefox 153 here reports text-box support false and still receives the experimental leaf geometry because this path does not use text-box. This is promising evidence for removing that particular leaf dependency, **not** proof that the current full demo or production adapter works there.
- No production compiler/adapter ran. No registered generated oracle or gap check ran. Therefore RED/GREEN production repair, generated reach, random campaigns, replay/shrinking, mutation closure and full release readiness cannot be claimed from these files.

## Checklist disposition for research scope

ORC-001/003: bounded empirical candidate and limitations are stated; not a newly adopted law. ORC-002/011: independent portable target relationships plus raw/rival/sensor controls are present. ORC-004/007/008/015: generated/stateful oracle requirements do not trigger for this finite scratch probe; its complete enumeration was independently checked. ORC-005/014: actual browser leaf observations exist, with D1 premise enforcement still to repair. ORC-006/013: wrong-formula distinction is received, without a registered-oracle kill claim. ORC-009: terms and requested/observed quantities remain distinct. ORC-010: D2 requires repair. ORC-012: hashes/raw findings retained here; version this evidence if later cited for a product claim. ORC-016: no unit/example test was inserted into an oracle file.

## Follow-up: v2 enforcement repairs independently checked

The parent preserved the original source as `portable-css-dispatch-v1.cjs` and left all original receiving receipts unchanged. V2 source SHA-256 is `18ed38c189679c1889398c74bc5dab1153cb5764db9d82f9d5cf66029516b67c`. The diff changes context observations/guards and cleanup finalization only; the formulas, complete case domain, frozen source data, 0.05px geometry tolerance and 0.02px marker-perturbation threshold are unchanged.

**D1 resolved for the reported context/capability enforcement defect.** The v2 checker rejects the original DPR-2 and absent-capability counterexamples on every engine. Independently added nearby pure controls also reject changed zoom, absent/wrong viewport, absent individual capability field, nonboolean capability and capability/engine mismatch. The valid receipts first reclassify successfully, so these rejections are not caused by a generally broken extraction. The received capability priority matches CSS: Gecko wins when its flag is true, otherwise the Apple body-font flag selects WebKit, otherwise Chromium is expected.

**D2 resolved for the reported lost-receipt cleanup defect.** Pure execution of the actual v2 finalizer with a primary acquisition error and rejecting close now writes a receipt retaining `error:original-acquisition-failure` plus a separate `cleanupError`, classifies overall completion as `receiving-failed`, and sets exit code 1. The original v1 probe's `receiptWritten:false` remains intact. This does not claim a disk-write failure can produce a saved JSON file; write-failure reporting remains a separate suggested fault control.

Follow-up audit files: `review-portable-css-dispatch-pure-v2.cjs` and `.json`. The review performed no new browser launch. The parent's three new actual v2 receiving receipts were inspected and independently recomputed from saved rows:

- All three report DPR 1, visual scale 1, viewport 900×700, complete capability packets, matching selected token, stable identities and no page errors.
- All 192 raw and 192 portable cases per engine still pass; wrong-formula failures remain 164/192, 192/192 and 172/192.
- Both marker perturbation and wrong-selection counts remain zero.
- Each new receipt's script hash matches v2; the unchanged freeze hash and eight source resources match the independently reopened files.

The focused checklist dispositions for ORC-005/014 and ORC-010 therefore update to repaired for D1/D2's stated witnesses. No new adopted typography law, production fix, native UI claim, full oracle campaign or cross-OS conclusion follows from these scratch enforcement changes. The engine-proxy, binary-entry fingerprint and other research limits above remain unchanged.
