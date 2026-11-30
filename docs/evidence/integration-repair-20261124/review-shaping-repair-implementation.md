# Independent implementation review — shaping instrument repair

Reviewed 2026-11-24 by `/root/platform_runner_review` with the installed `oracles-review` skill/checklist v1. Scope: the three changed oracle/helper files, unchanged control geometry receiver, before copies/design under `shaping-repair/`, retained GREEN and20-test receipts, and the manual isolated-source A/B/A′ witness. No repository source edits or browser/campaign runs by this reviewer.

**Verdict:** the source-shaping/observation repair is justified under the already adopted appearance law. Actual source advances now match the native tracking/kerning premise; physical font sizing, appearance coefficients, CSS and tolerances remain unchanged. Exact receiver-key enforcement closes a real omission hole. The targeted tests and manually rebuilt observer fault support this bounded repair. **Declared-reach finding closed in the final addendum:** `tracked-shaping` now requires actual received nonzero tracking, matching source resource and tracked policy, and its final20-test rerun passes. The older utility editor/reference-leading mismatch and the subsequently confirmed own-prose guard regression are now repaired and verified by44 utility and20 neighboring control checks. The final addendum closes these bounded findings while retaining the earlier failing receipts and broader coverage limits.

This review does not certify Firefox/WebKit shaping policy, arbitrary CSS feature settings, utility-integration receiving regressions, complete browser campaigns, anonymous native input paint or automatic external-build mutation transport.

## Open finding: declared tracked reach does not observe tracking

**Claim challenged:** the new declared `tracked-shaping` state establishes entry into the native nonzero-tracking measurement path.

**Source/authority:** ORC-015/009 and the slice design's guaranteed tracked Work Sans receiver. In `reached(h)`, the predicate currently compares `anchor(h.font,h.bodyWeight).advances["Ågypqj"]` with its `trackedAdvances` value. It reads no observation. It can count the state when no received control actually uses nonzero tracking, and it does not inspect that control's effective selected weight/text/policy/resource. This predicate establishes a source font's sensitivity, a different concept.

**Evidence status:** source review. The current actual1-select tracking path is independently supported by diagnosis, the passing policy calibration and manual fault. The weakness is the declared state's definition, not a claim that the current fixed Work Sans history is untracked.

**Smallest repair:** require a received measured native text run with finite nonzero tracking, matching resource and tracked policy/advance, where the selected sample's tracked source advance differs from its default source advance; retain source-sensitivity as a separate predicate if useful. A trace-based `reached` predicate can express this without changing laws, tolerances, budgets or the legal history domain. Rerun the bound tracked constructed history/calibrations after the trace repair. The parent has accepted this change and deliberately deferred it until the current frozen full run finishes. No approval request is needed for stronger enforcement of the adopted state.

## Rebuilt observation

The adopted size law is the provisional geometric blend of5/8 actual lowercase height and3/8 visible width, approved by Kyle Mathews (`KyleAMathews`),2026-11-23. It predicts a selected face's lowercase height at a normalized native role; it does not predict identical x-height across fonts. The old prose “matches Inter” was stale while the actual model already used this blended prediction. The changed prose/authority now describes that existing rule; no expected size or coefficient changed.

For exact Work Sans400 at the retained Radix size1 select, the native physical font size and frame law already pass. A native nonzero-tracking run can choose different glyph substitutions before letter spacing is added. Therefore subtracting additive tracking from its width and dividing by the untracked run's source advance can falsely report wrong scale.

The supplied diagnosis records a real Chrome158.0.8127.38/macOS arm64/DPR1 native run of`Ågypqj`, physical11.498px, tracking0.0287451px, width37.734375px. Independent source shaping gives3228 untracked versus3268 tracked units. The old denominator infers lowercase5.818138848 versus expected5.749024269, outside the existing0.05px allowance. The matched source denominator infers5.746925398, within it. The browser/Canvas/marker experiments and independent HarfBuzz/fontkit lattice distinguish shaping from a font-size or marker issue.

I independently loaded the actual hash-matched Work Sans source through the installed fontkit and reproduced the four complete-run advances:

| Source policy | Advance |
| --- | ---: |
| Default |3228|
| Optional liga/clig/calt disabled |3268|
| Kerning disabled |3228|
| Both sets disabled |3228|

Actual lowercase outline height500 and UPM1000 also match. This uses source data only; no source advance is fitted to DOM width or to the expected apparent-size answer.

## Implementation path

`code-font-inputs.ts` preserves existing default `advances`, exact outline/appearance inputs and resource records. It adds three tables by explicit independent `font.layout` feature requests: no optional liga/clig/calt, no kern, and both. These are source input tables, not adapter output. No font bytes or production normalization behavior changes.

`observeSourceText` continues to measure original-size complete DOM text runs. The native input fallback remains a copied-style sidecar, with `origin:"style-probe"`; it does not become anonymous native-input paint or baseline evidence. For the finite native static-face contexts, the observer selects one of the four source tables from computed zero/nonzero tracking and auto/normal/none kerning, then records text, tracking/context, chosen policy, source advance and resource along with inferred physical/lowercase size. The copied-style probe now also copies `font-variant-ligatures`.

The scale check independently predicts appearance from authored native roles and exact external outline data. It verifies context/policy/advance provenance before comparing the measured lowercase result with the unchanged prediction. Although checker and observer express the same finite policy table choice, the appearance consequence is not derived from the observer's inferred size: a wrong denominator can still be distinguished from the externally predicted role. The authored fault and policy/advance corruption controls demonstrate those observations reach the registered check.

Unsupported explicit features, ligature modes, variations, nonnormal stretch/word spacing, unsupported kerning or invalid tracking become a failed measurement premise, with null lowercase and a reason when an exact face exists. They are not filtered out or silently certified. Missing exact faces stay unverified. The controls checker rejects unsupported/incorrect premise records; this does not silently expand the product's font-feature API.

I ran a **controlled DOM/style collaborator probe**, `shaping-repair/review-observer-context.{cjs,json}`, without a browser. It verifies all four table-selection paths and seven unsupported-context branches. It supplies the width/source tables as explicit premises and is evidence only that this helper selects/declines them correctly; it does not validate actual CSS shaping, font loading or native paint for those contexts.

The supported mapping is grounded in the pinned Blink behavior plus actual Chrome controls and source/HarfBuzz evidence. `font-kerning:auto` behavior, optical sizing/language/script behavior and optional-feature policy on other engines are not universally determined by these computed CSS strings. Keep the promise bounded to the verified static normal-face/native fixture contexts. Do not apply this table mapping as a universal CSS-to-OpenType interpreter or an untested Firefox/WebKit result.

## Receiver identity and observation completeness

Each host/phase now requires exactly the12 keys formed by sizes1/2/3 × button/icon/select/input, uniqueness and membership. Previously12 duplicate rows could hide11 absent receivers. The new cardinality + uniqueness + allowed-key relation implies the exact expected set, without depending on order. The check runs for main Radix, main MUI, standalone MUI and both nested host contexts. Existing native role/frame/profile checks remain after identity validation.

The new duplicate/missing/unknown-key controls are bound to each of the three laws, providing nine rejecting calibrations. Policy and source-advance corruptions add two more for lowercase scale. `shaping-repair/targeted-results.json` records **20 passed,0 failed**: fixed/random/determinism for the new tracked constructed history under each of three laws (nine tests), plus all11 calibrations. There is no file-level error. The other472 tests are unselected, not certified.

The retained exact Work Sans replay in `control-shaping-green-replay.log` passes with the unchanged .05px scale comparison; it is one selected route, with491 tests skipped. Its long replay explores/shrinks the retained stream and must not be described as the entire campaign or a performance result.

## Related utility-integration consumers

The source observer is also used by `utility-integration-fixture.tsx`. I traced that receiving path: its driver loads the actual same selected `codeFontSources` into FontFaces and forwards the complete `codeAnchors` objects to the fixture, so the added tables are not lost by a projection or serialization mapper. It does not copy source advances from CSS or calculate them in the browser.

The utility checker still verifies actual run family/weight/style, exact resource/readiness and independently predicted lowercase height; physical CSS overrides also retain the ordinary-width comparison. Unknown exact weights stay unverified. The default/zero-tracking table remains unchanged. These source facts support continued data compatibility, but **no utility browser regression campaign was run in this review**. Its bounded Chromium/macOS and native-input sidecar limits remain.

## Manual actual-source receiving witness

The parent supplied `shaping-repair/source-fault.cjs`, results, per-phase source inventories and actual test/log receipts. I independently checked them with `shaping-repair/review-verification.cjs`:

- Before copies match their four recorded original hashes; control geometry source is unchanged.
- The isolated snapshot has691 inputs and102 exact supplied font resources. Every current restored input and every exact source font destination matches its digest.
- Clean and restored input inventories are identical. Fault differs only at `oracles/source-text-observation.ts`, replacing the chosen source table with unconditional default `face.advances[sample]`.
- All three run the same registered `integration-control-lowercase-scale random seed: tracked exact source controls` history, seed20261122/path0.
- Clean passes (exit0); the source fault fails (exit1) specifically at`controls` /`lowercase scale`, difference`radix 1-select source shaping premise differs`; restored passes (exit0). There is exactly one executed assertion per phase and no separate file-level receiving failure.
- 21 current production CSS source fingerprints match the prior CSS benchmark source receipt. No production change is hidden in this instrument repair.

This is a genuine **manually applied isolated-source/Vite receiving witness** for the observer defect. It is not automatic gap-check transport of external browser-compiled observer mutations, and it is not a production-CSS mutation kill. The trace corruption calibrations are separately registered checker calibration evidence.

The witness reuses local installed dependencies and records the lockfile, not a full dependency-byte closure/fresh install. It records stable executable-path/product-version/executable digest and Node endpoints, not full active Chrome framework/renderer/runtime-browser identity as the earlier artifact identity experiment did. Compiled Vite JavaScript is not retained/content-hashed here. Therefore do not claim a full browser-bundle identity closure, another OS/engine result or automatic mutation-transport closure. These limits do not replace or erase the observed source-fault rejection.

## Checklist v1 outcome

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Existing blended appearance/native-role authority is now stated accurately. Finite contexts and receiving limits retained; broader shaping/browser claims remain open. |
| ORC-002 | Source shaping is independent of DOM; apparent-size prediction remains independent of observer-inferred size. No production sizing helper imported into the model. |
| ORC-003 | Source tables, computed premises, whole-run observer and checker remain distinct. Law prose now matches the already adopted numerical model. |
| ORC-004 | No input/history filters or bounds removed. Added tracked constructed history and identity enforcement strengthen existing legal coverage; unsupported contexts fail visibly rather than skipping. |
| ORC-005 | Real configured native components and exact font sources feed the source observer; policy/provenance and measured lowercase reach `controls`. Utility forwarding traced by source, with its receiving rerun not claimed. |
| ORC-006 |11 registered corruption controls pass, and actual manual old-denominator source fault is rejected at the intended law. This is not credited as automatic external-graph gap closure. |
| ORC-007 | Existing25-run budget/fixed seed unchanged; tracked history fixed/random/determinism targeted tests pass. Full campaign is separate. |
| ORC-008 | No stateful model representation change. Four shaping policy names distinguish source contexts with different advances; measured/missing status is preserved. |
| ORC-009 | Default/tracked/unkerned tables and text-run/style-probe distinctions are explicit. **Open:** `tracked-shaping` currently names a received condition but counts only source sensitivity. |
| ORC-010 | Setup/runtime/unsupported-premise limits remain distinct from successful scale observations. Manual fault log proves the intended shape-premise rejection; no timeout/setup failure is credited as a kill. |
| ORC-011 | HarfBuzz and fontkit source formulations plus actual fixed-size DOM/Canvas controls distinguish the shared-denominator hypothesis. Canvas is supporting observation, not a native-paint expectation. |
| ORC-012 | Review receipts preserve before/current hashes, actual source/fault inventories, registered results, limits and open finding. Versioned archival still required for final repair evidence. |
| ORC-013 | Work Sans tracked and zero-tracking source/DOM neighbors distinguish wrong default denominator without tolerance change. Exact-key corruption witnesses distinguish omitted/duplicated receiver identities. |
| ORC-014 | Actual Chrome receiving supplied the finite shaping premise. Controlled DOM probe is not promoted into real browser proof. Other engines/OSes and fuller input identity remain unresolved. |
| ORC-015 | Constructed history exists and targeted run reports reach, but **open** predicate currently counts source sensitivity rather than actual nonzero-tracking/policy/resource observation. |
| ORC-016 | New wrong observations are bound calibrations within the registered properties, not standalone tests in oracle files. Review-local controlled helper probe is not counted as a registered kill. |

Independent verification receipts: `shaping-repair/review-verification.json` and `review-observer-context.json`. The measured observer source SHA256 is `809713f86fd2e59fec37c871a0eea21e847f117c746fd9b2c54b0921389b1b45`; the manual fault hash is `a444f4949d9170ae6543dd4adec3f2b219e951996e5c649040d61c39595af8ea`. The source-fault snapshot is`b1972a935dfe2170e6204b0936fa127cbbb5a1ea0127fb3e886756ce94b3d012`.

## Utility receiving follow-up — 2026-11-24

The parent ran utility neighbors after the source-only consumer review above:8 passed/16 failed. I investigated one exact default-reporter replay in a **new isolated snapshot**, comparing current observer+anchors, both pre-repair files, and restored current files. All three fail the same input-role assertion: computed editor `line-height: normal` parses to NaN/null while the utility checker expects authored15.4px. Font size/family/weight, exact source and lowercase inference agree in all phases. This is a preexisting utility observation/model mismatch, not a shaping regression; it remains an actionable open integration counterexample under the adopted native frame/reference-leading law.

Additional scratch-only observations establish actual input frame31.5px, matching native h-9 at base14/effective density1, and role-local reference-leading15.4px, matching independent14×1.1. The editor's internal `normal` policy must remain distinct from this reference output. Raw CSS overrides keep physical semantics and no new normalized-geometry promise. No production change or universal native-input paint claim follows.

See `review-utility-neighbor-diagnosis.md` and `shaping-repair/review-utility-diagnosis.json` for exact plans, outputs and source/log hashes. All691 source rows in both scratch and original retained source-fault snapshots still match their clean manifests after this work; the working checkout was not edited. This follow-up supersedes only the earlier absence of a utility receiving run. It does not close the tracked-reach finding or certify the remaining utility failures.

## Final reach addendum — 2026-11-24

The parent completed a stable-input four-file run with1735 passed/0 failed, then changed only the `reached` region of `integration-controls.oracle.test.ts`. I independently compared the current file with the retained source-fault snapshot version after removing that region; all other bytes match, including numerical model/checks, budgets and tolerances.

The new trace-based condition requires the source advance distinction **and** an actual Radix row with the matching exact resource, finite nonzero received tracking and one of the tracked source policies. A source-sensitive font alone can no longer increment `tracked-shaping`. The bound final rerun (`shaping-repair/final-targeted-results.json`) passes20/20; all six fixed/random constructed-history reach reports (three laws) record the tracked state. Original reach finding ORC-009/015 is closed.

`shaping-repair/review-final-reach-receipt.json` retains the final source/result/log digests and the independent only-reach-region comparison. The four-file1735/0 result belongs to the earlier stable source interval; the20/20 rerun validates the later reach-only correction. This addendum does not close the separate utility editor/reference-leading contract repair or broaden any manual external-build/browser identity claim.

## Confirmed utility regression follow-up — 2026-11-24

After the parent separated input reference leading from internal editor `normal`, targeted utility receiving still fails10/26. An exact default-reporter replay reveals a **new shaping-observer regression** behind the older input mismatch: `portalInside:true` inherits the engine's own `.type-prose` declaration `font-variant-ligatures: common-ligatures contextual`, while the new helper only accepts literal`normal`. Its body measurement fails as unsupported despite correct size14/line15.4 and exact Inter400 source. This legal engine composition context must not be filtered or dismissed as an arbitrary override.

A matching isolated control with the **new utility-leading check/current anchor tables but only the pre-shaping observer** passes the exact same case. Current observer fails. This confirms the guard regression separately from the preexisting input-line checker mismatch and prevents accepting shared-consumer closure from the20-test/native-control campaign alone.

See `review-utility-leading-repair.md` and its two exact scratch receipts for source attribution, policy/limits and preservation. All six new input-leading calibrations are blocked by failed clean runs, not counted as kills. The reach-definition finding remains closed, but utility/shared-observer acceptance is open pending an independently justified prose-feature profile and receiving rerun.

## Final prose/utility addendum — 2026-11-24

The own-prose context regression is now repaired: normal and common/contextual default serialization select the same independently shaped ordinary profile; nonzero tracking still disables optional features per the pinned Blink formulation. `text-rendering` is copied/recorded and optimizeSpeed stays visibly unsupported. The same accepted profile is checked at native-control receiving. This is a premise repair for an existing legal engine context, not a new user font-feature policy.

I verified actual final utility receiving44/44 (including six input-leading and two supported-prose-status controls) and neighboring native-control receiving20/20; no browser duplicate was run. The controlled source-copy/policy probe37/37 and392-input review freeze, with all36 production files unchanged, are retained in `utility-leading-repair/review-final-source-freeze.json` and `shaping-repair/review-observer-prose-context.json`. The review freeze and earlier1735 full campaign remain distinct source intervals.

The tracked-reach and identified utility/shared-observer findings are closed within these finite routes. See `review-utility-leading-repair.md` for the final accounting, semantic reasoning and remaining broader-campaign/OS/paint/automatic-transport limits. Earlier false failures and successful distinguishing controls remain part of the evidence rather than being erased.
