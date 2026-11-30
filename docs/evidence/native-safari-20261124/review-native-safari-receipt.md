# Independent review — native Safari geometry receipt

Reviewed 2026-11-25 by `/root/platform_runner_review`. I read the native receiver, server, payload, setup and actual receipt, compared the frozen WebKit holdout, independently decoded the fonts/recomputed geometry, and ran pure data corruptions. **No native UI/browser run or production edit was performed.**

**Verdict:** the supplied receipt supports the unchanged continuous baseline candidate in actual native Safari27.0 on this macOS arm64 host for the frozen eight-face leaf experiment. All576 intended rows are present exactly once. Raw and continuous candidates each have0 failures in192 cases; the rounded Chrome rival fails172/192. The independent recomputation matches every published summary statistic. I found no blocking identity, completeness or geometry mismatch in this bounded result.

This is leaf CSS geometry evidence, not a registered full-library/integration certificate, glyph-paint/clipping result, native-control/caret result, older-Safari support floor, cross-OS result or production implementation change.

## Exact inputs and receiving path

The payload contains only the run ID, frozen experiment inputs and exact font bytes—not previous measurement rows. The client loads those bytes into unique FontFace aliases and executes fresh DOM measurements. Its `runGeometry` function is byte-identical to the function extracted from the frozen `webkit-baseline-holdout.cjs`, with SHA256`9fcbe9fe75d9276035c86087cef600ee08734374ce50b618847e983e58a50c70`. The prior probe source digest and canonical frozen-input digest also match their setup/receipt values. No Safari-specific change to the geometry function, corpus, sizes, threshold or candidate was introduced.

The eight faces are Inter400normal/500italic, Arvo400normal, Alegreya Sans400normal, Lato700normal, Crimson Pro400normal, Space Mono400italic and Literata700italic. I independently verified each payload byte digest against its declared resource and actual source file, its license digest, UPM and decoded hhea ascent/absolute descent/line gap. All eight actual files contain the specimen glyphs`Hgypqj` and no MATH table, matching the frozen premise. Aliases are unique; font synthesis and font-size-adjust are disabled, and each exact FontFace is awaited before use.

The served index/receiver/payload byte lengths and SHA256 match both setup and receipt, and all three asset requests are recorded with those digests. The run ID agrees across URL/setup/payload/report/receipt. The frozen face records, candidate, three fractional physical sizes, two line-height ratios, one/three-line cases, two fractional translations and0.05px threshold match the prior holdout exactly.

Recorded host identity is Darwin25.6.0/arm64, Node24.19.0, Safari27.0. Safari main-executable digest`393069fc90593dee929e2d110d8b663ced2d5b9fbcc794b8c12b7e96ff40d1ae` and Info.plist digest`beff3269b54050ecdf4f07eeddaae074954e0ffd1b6737d094d5bbaacf6766e9` are identical before/after and independently match the current files. Node digest also matches. The received Safari27 user-agent is internally consistent between page observations and report. Actual page metadata records DPR2, visual scale1 and1324×850 viewport; this is distinct from the earlier headless WebKit26.5/DPR1/900×700 host.

The recording identifies the Safari app/product endpoints, **not** all active WebKit/CoreText/system framework binaries or a source-commit-to-binary mapping. The frozen source commit remains explanatory input provenance, not proof of the installed engine build.

## Independent geometry and completeness check

The expected set is the Cartesian product8faces ×3sizes ×2ratios ×2line counts ×2translations ×3candidates =576 unique keys. I reconstructed it independently from the frozen inputs and required exact row/resource/family/weight/style membership, key uniqueness, baseline cardinality and finite measurements.

Expected raw first baseline uses the equivalent independent formulation:

```text
B = lineHeight/2 + physicalSize*(hheaAscent-abs(hheaDescent))/(2*UPM)
```

Portable first-baseline and total-height expectations use the frozen reference upper/lower room and explicit line-height/line count. Adjacent-baseline distance is checked separately. Browser-supplied targetFirst/targetHeight/sourceAscent annotations do not supply these expectations. Their recorded values nevertheless reconcile with the independently calculated targets within1e-12 arithmetic agreement.

| Candidate | Rows | Failures | Max first-baseline error | Max height error | Max adjacent error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raw hhea/continuous baseline |192|0|0.015625px|0.015625px|0.0146875px|
| Portable continuous |192|0|0.014636231px|0.015797933px|0.0146875px|
| Portable rounded Chrome rival |192|172|1.041301270px|0.023089600px|0.0146875px|

All are evaluated against the unchanged0.05px threshold. All576 marker-removal height, width and text-top sensor deltas are zero; none exceeds the separate0.02px premise bound. The positive raw result independently anchors the browser baseline before the portable trim is evaluated. The rival's large first-baseline failures supply a distinguishing wrong-design observation; its failures are not hidden by the candidate status.

All576 geometry rows are bit-identical to the earlier frozen WebKit holdout. The experiment function/inputs are also identical; actual app/user-agent/DPR/viewport metadata differ as recorded. This is a receiving handoff of the same finite experiment, not a second independent mathematical formulation or a claim of all WebKit/Safari behavior.

## Pure corruption sensitivity

I extracted the actual server `judge` function into a pure VM context without starting its server, reproduced the original result, and applied16 controlled data challenges:

- Wrong run, reported error, wrong resource, missing/duplicate/unknown/misidentified row and nonfinite baseline are rejected as premise failures.
- Displacing a raw or continuous first baseline, enlarging continuous height, and changing an adjacent baseline gap by0.2px each produce geometry rejection.
- Disturbing each sensor delta channel to0.03px produces a sensor-premise failure.
- Corrupting all client target annotations leaves the result unchanged, confirming that the server independently recomputes expectations rather than trusting those annotations.

These are pure observation/checker challenges, not registered `oracleProperty` mutant kills and not UI reruns. They establish the stated finite validator's sensitivity; they do not claim automatic mutation transport or broad bug-class closure.

## Setup versus receiving and remaining limits

The setup receipt records ready assets, exact font premises and app identity. A geometry result exists only after the matching client report POST. Missing/incorrect run/font/row premises or page errors do not count as positive receiving; the actual report has`errors:[]`. Identity changes and sensor disturbance have separate statuses from a geometric rejection. The observed final status`continuous-candidate-received` agrees with independently recomputed raw/continuous results and zero sensor disturbances.

The geometry validator itself is product-agnostic: changing a report's user-agent does not alter its geometric arithmetic. Actual native Safari provenance therefore comes from the supplied native-UI run and recorded app/page identities, **not** a claim that this generic HTTP judge authenticates the posting application. Current recorded identities are consistent; no cross-product identity mismatch was found. Capability metadata is also recorded rather than used to skip cases. In particular, changing the textBox-support flag does not change the verdict, and the tested portable fixture uses no text-box trimming. That flag is not evidence of an older-browser support floor.

The source experiment has complete leaf DOM runs, explicit line-height and fixed reference reserves. It does not measure glyph ink containment/accents, dynamic font swaps/fallbacks, editable text/carets, component integrations or arbitrary layout/content. It does not establish browser/OS versions other than those recorded. Safari app/plist/Node endpoints and exact font/asset hashes are not a full installed-dependency or system-framework closure.

**The prior access delay was the user's approval wait, not Safari rendering slowness.** No instrumented duration is recorded for layout/render execution. The setup→receipt wall-clock interval includes navigation and user interaction and must not be presented as a Safari performance measurement.

## Evidence

`review-native-safari.cjs` and `review-native-safari-verification.json` retain the independent decoded font records, geometry statistics, exact completeness proof,16 corruption dispositions, source/asset/result digests and explicit judge limits. Original `native-safari-ui/*` and frozen WebKit holdout inputs remain unchanged. This review supports the bounded native receiving claim; subsequent production/oracle work needs its own laws, receiving paths and validation.
