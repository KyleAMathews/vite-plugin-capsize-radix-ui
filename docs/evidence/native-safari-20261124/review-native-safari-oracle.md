# Independent review: native Safari leaf-geometry receiver

Reviewed 2026-11-24 by `/root/research_oracle_foundations`, using the installed Oracles review skill, checklist v1 and glossary. Scope: `native-safari-ui/receiver.js`, `serve.cjs`, setup/payload/receipt, and the frozen WebKit baseline holdout. No native UI, browser/server run, HTTP submission, production edit or study edit was performed. `review-native-safari-source/` preserves the eight reviewed files. `review-native-safari-probe.{cjs,json,log}` extracts the actual saved judge/status expression and challenges them offline; it never executes the server startup.

**The recorded leaf-geometry result is internally reproducible and source/asset-bound. Additional offline validation now addresses S1/NS-001's metadata-consistency requirement for this archived receipt; the original server's generic attribution/authentication limit remains.** Raw and continuous-candidate geometry pass all 192 cases each at the frozen .05px threshold; the Chromium-rounding rival fails 172 of 192. These are finite prototype/geometry observations, not a registered production-oracle pass or evidence of typography adapters, native controls, caret, glyph paint, old support floors or a portable engine selector.

## S1 — successful status does not enforce Safari client identity

**Claim challenged:** `continuous-candidate-received` by itself establishes that the native Safari app supplied the geometry.

**Boundary:** `serve.cjs:46` validates run ID, errors, supplied source identities and complete geometry, but does not validate `report.identity`, `report.observed.userAgent`, their mutual consistency or Safari-specific client attribution. The status expression at line67 checks host binary stability, sensor perturbations and raw/continuous geometry only. Hashing the installed Safari executable/plist establishes a host-side asset, not which client made the request.

**Run evidence:** using the actual extracted judge and status expression with the saved complete report, replacing both UAs with `Not Safari`, changing platform/capabilities, or making duplicate UA/DPR reports contradictory still returns `continuous-candidate-received`. Geometry remains correct in those controls. This is an attribution-premise gap, not a geometry comparator failure or a claim that the observed session used the wrong app.

**Repair:** retain/link the session's actual native-app action evidence to this nonce/URL and receipt. Add an instrument-only expected-browser/version and internal client-identity consistency check, with a wrong-client calibration; do not use that research guard as a production UA-based CSS selector. A self-reported UA alone is not proof of the app, so the native UI action remains part of attribution even after validation. Preserve the original receipt and distinguish any later offline validation from the original server invocation. This reviewer was explicitly instructed not to reopen native UI, and did not independently re-observe that action.

All 576 native geometry rows are byte-for-byte equal to the previous Playwright WebKit holdout rows, despite reported DPR changing 1→2. That is consistent with the same CSS-layout arithmetic, and the frozen receiver is deliberately the same experiment. It also means the numerical vector alone cannot distinguish actual Safari from the earlier bundled WebKit driver. Client attribution needs the separate native-app witness; the server's status string cannot supply it alone. ORC-005/014 apply to this handoff premise.

## What the experiment predicts and observes

The frozen hypothesis is explicit physical-size baseline geometry for downloaded static non-MATH faces on this macOS/CoreText path:

```
A = source hhea ascent × physical size / units-per-em
D = positive source hhea descent × physical size / units-per-em
B = (explicit line-height + A - D) / 2
```

No whole-pixel A/D rounding or half-leading flooring enters the continuous candidate. WebKit primary sources pinned in `webkit-baseline-research.md` motivate continuous selected CoreText metrics and explicit half-leading. The hhea substitution is a tested premise for these exact files, not a universal CoreText table-selection law. The original research explicitly excludes MATH, local-family hacks, unknown/variable/synthetic instances and general engine selection.

One independently rebuilt point: Inter400normal, physical 13⅓px and explicit H 10⅔px predicts raw first baseline 10.18359375px and one-line height 10⅔px. The portable sample independently requests fixed reference protection with first baseline 27.23651123046875px and one-line height 36.807464599609375px. For N lines its expected height adds `(N-1)H`; adjacent measured baselines must remain H apart.

The browser creates a plain paragraph with explicit physical font size/H and forced newline count. It measures zero-size inline-block baseline markers, the paragraph rectangle, and text Range position. The continuous leaf CSS applies inward table-pseudo margins computed from the frozen source B and adds the fixed positive profile padding. There is also an unmodified raw representation and a deliberately rounded Chromium-rival representation. None uses an observed DOM baseline to generate its CSS.

The candidate emission necessarily uses the hypothesis under examination. It is not wholly self-confirming: the raw paragraph's measured baseline is compared with independently source-derived B, and the protected result is compared with the independently requested profile target. A wrong B can fail both raw and corrected geometry. The server recomputes expectations rather than trusting browser-returned `targetFirst`, `targetHeight`, `continuous`, `chrome` or source-derived display fields.

This is **not** a call to the production Typography emitter or a native adapter factory. It does not establish current production CSS correctness, SSR integration, normalized apparent sizing, native control frames/editing, nested/reentrant/portal ownership, clipping, caret, selection or paint. The protected envelope is one constant Inter23.125 reference profile, independent of the three physical source sizes; it is not a generated profile/appearance campaign.

## Frozen input and transport audit

I independently verified:

- The page-function text in `receiver.js` is exactly the function extracted from the frozen `webkit-baseline-holdout.cjs`. Its SHA256 matches the receipt, as do the prior-probe text hash and semantic freeze hash. The freeze's sizes, ratios, line counts, translations and .05 threshold are unchanged.
- Setup, payload, browser report and receipt have the same run ID. All three served assets—HTML, receiver JS and JSON payload—match the receipt's byte lengths and SHA256s and its recorded GET request hashes. The current setup/receipt are paired; a standalone old receipt should never be accepted without that pairing when the server is reused.
- All eight payload WOFF2 byte hashes match the frozen resources. Independent fontkit decoding reproduces each UPM and hhea triple; every source has the specimen's `Hgypqj` glyphs and no MATH table. Payload metadata matches the frozen face metadata. Aliases are distinct and each FontFace request carries the selected weight/style; the receiver awaits each load before adding/measuring it. These are original static sources, not edited metric fonts or local-family selection.
- Host before/after identity records match: macOS/Darwin arm64, installed Safari 27.0 binary/plist hashes and Node 24.19.0 identity. The browser self-report says Safari 27.0, DPR 2, visualScale 1 and a 1324×850 viewport. Those fields describe this receipt; they do not claim other DPR/zoom/viewport behavior and retain S1's attribution qualification.
- All eight reviewed files remain byte-stable during the audit. The actual pure judge recomputes the complete stored result exactly.

The recorded function hash is `9fcbe9fe75d9276035c86087cef600ee08734374ce50b618847e983e58a50c70`; receiver JS hash `17a26ec6d6190b251384d5371f03b771228ce2f7773310054bba179b151b8445`; reviewed server hash `039de1be0103148d02431a0ff2b9f78d47c902bcd0c14e4361b11db881f6a3c1`; receipt hash `e7ed6898792cf6c75f661e333e8246a63bce0541f8af0a746f7498e69c979a5e`. The server hash is reviewer capture, not a claim that the original receipt recorded its own server-source hash.

## Actual result and useful corruption controls

The finite grid is eight faces × three physical sizes × two H ratios × two line counts × two fractional parent translations: 192 cases per representation, 576 rows total. The judge constructs the expected key set independently and rejects omissions, duplicates, unknown case identities and mismatched face attributes.

| Representation | Rows | Failures at .05px | Max first-baseline error | Max height error | Max adjacent advance error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raw continuous hypothesis |192|0|.015625|.015625|.0146875|
| Portable continuous candidate |192|0|.014636230469|.015797932943|.0146875|
| Portable Chromium-rounding rival |192|172|1.041301269531|.023089599609|.0146875|

Removing all markers changes no recorded height, width or first text-Range top by more than .02px; the receipt has zero changed-sensor rows. The helper does not invent marker-free baseline coordinates. This is finite sensor noninterference for these specimens, not a paint, arbitrary-glyph or arbitrary-composition certificate. Adjacent-baseline and outer-height checks additionally constrain multi-line geometry.

The offline actual-judge challenge rejected all 19 structural/numerical/sensor corruptions:

- Wrong run ID/page error, missing or wrong font resource, missing/duplicate row, wrong row resource/family/size, and missing/nonfinite baseline data fail the premise/schema check.
- A 1px wrong raw baseline, continuous baseline, continuous height or adjacent advance produces `geometry-rejected`.
- A wrong continuous baseline cannot be hidden by setting its client-returned target to that wrong value; the server still rejects it.
- A .03px marker height/width/text-top perturbation produces `sensor-premise-failed`. A changed host identity separately produces `identity-changed`.

Overwriting every client-returned target/derived source metric leaves the clean verdict unchanged, correctly demonstrating independence from those convenience fields. The two wrong-client identity corruptions remain accepted (S1).

Making the rival observations equal the continuous candidate also leaves the overall success status unchanged. That is consistent with the status meaning “raw and continuous received,” not “every alternative was rejected.” The actual saved 172 rival failures are therefore a separately inspected distinguishing observation, not an invariant enforced by the success label. They are not a registered `oracleProperty` mutant kill, and no complete gap-audit claim follows. The 19 offline corruptions likewise calibrate this scratch comparator without becoming registered production kills.

## Checklist v1 assessment and limits

| Requirement | Outcome/applicability |
| --- | --- |
| ORC-001 | Frozen, source-motivated research hypothesis and finite limits are explicit. It is not an adopted general production law. |
| ORC-002 | Source metrics and authored F/H/profile predict geometry; judge ignores emitted client targets. Raw receiving prevents a correction-only tautology. No production semantic helper imported. |
| ORC-003 | Frozen model, input grid, receiver and server check are separable with the research record. Do not promote the short scratch script as a fully documented production oracle. |
| ORC-004 | Not a generated grammar; explicit bounded Cartesian experiment is accounted for. No prior threshold/domain was narrowed for Safari. |
| ORC-005 | Leaf DOM/prototype path and complete geometry are observed. No product entry point ran; actual-browser attribution needs S1's external witness/guard. |
| ORC-006 | Saved rounded-rival rejection and 19 offline corrupted-report controls support comparator sensitivity. Not registered production mutant kills. S1 identifies an accepted wrong provenance. |
| ORC-007 | Fixed/random generated-campaign requirement does not apply to this bounded research replay. It would apply if promoted to an important generated property. |
| ORC-008 | No stateful semantic model is introduced. |
| ORC-009 | Raw/continuous/rival denote three handwritten leaf representations; hhea-derived values are source inputs, not measured browser metrics or production tokens. |
| ORC-010 | Setup/font/report/geometry/sensor/host-identity outcomes are distinct. Preserve run pairing and original receipts before reuse; this audit mutates none. No performance inference from tool permission delay. |
| ORC-011 | Raw relation, marker-free bounds/Range check and rounded rival challenge different instrument assumptions; they do not replace glyph paint or native-control receiving. |
| ORC-012 | Exact frozen input/function/asset/font hashes, current receipt and offline challenge evidence retained. Versioned archival still needed for durable project claims. |
| ORC-013 | Frozen fractional-size/leading/translation holdout distinguishes continuous arithmetic and the rounding rival. It supports these finite points, not a universal hhea policy or error bound. |
| ORC-014 | Exact downloaded static-face premise is transported; native-app attribution has S1's limitation. No integration/control/other-platform handoff is established. |
| ORC-015 | No registered generated oracle or bug-class repair is claimed. Full bounded row-key set, rather than formal constructed-state reach, is checked here. |
| ORC-016 | Standalone research probe, not an oracle/campaign source file. Do not count its plain checks as registered kills. |

The user's clarification that the tool delay awaited permission is retained: it is not evidence of Safari slowness. This is no timing/performance measurement. No native UI action, browser configuration, production sizing, frozen study or baseline was changed by this review.

## Addendum: archived client-metadata finding addressed

I reviewed and independently executed `validate-native-safari-client.cjs` against the preserved receipt. It accepts the historical packet and rejects all 15 supplied corruptions. Its fixed expected run/version/display premises are checked separately from the report; duplicate UA/DPR and capability reports must be consistent, the host must be the expected macOS/arm64 Safari version with stable before/after identity, and malformed/missing fields fail. The validation record names the exact original receipt hash and explicitly labels this as additional offline consistency validation.

`review-native-safari-client-validator.{cjs,json,log}` independently exercises 24 additional rejecting cases and three scope controls. Wrong/coherently wrong host metadata, outer/inner run, old or malformed Safari-shaped UA, duplicate UA, navigator platform, DPR/type, visual scale, viewport and capabilities all reject. Geometry corruption still passes this metadata-only function, as it should: the earlier geometry judge remains required. Coherently changing an unpinned binary hash is not process authentication, and a consistent capability pair is not an independently verified capability. Those limits are explicit rather than hidden.

The original server, receiver, payload, setup and receipt hashes remain unchanged from the first review; the validation record's receipt hash matches `e7ed6898792cf6c75f661e333e8246a63bce0541f8af0a746f7498e69c979a5e`. Validator SHA256 is `35d713402ae5fca6649e0eb6f0663f2415d4fdf1377b10ff50a7b3a3dd3e1ac5`. Evidence remains a conjunction: **original geometry check + additional metadata consistency + the separately recorded CUA/native-app observation**. The observed display constants describe this historical run, not universal Safari properties or an independent physical display measurement.

This closes NS-001's metadata-consistency finding for the archived evidence. It does not retrofit validation into the unchanged generic POST server, authenticate a browser process, or claim a second live Safari run. Native-app attribution remains supplied by the CUA navigation/run observation. No native UI, original server/receipt, production or study was changed during this recheck.
