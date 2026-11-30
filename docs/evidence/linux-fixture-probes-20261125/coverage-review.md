# Independent combined Mac coverage audit

Reviewed November 25, 2026 by `/root/platform_runner_review`. This is an offline assertion-inventory and source-checkpoint audit. No browser, test, replay or inventory command was started, and no canonical file was changed by this reviewer.

**Final combined coverage is complete: all 2,281 current assertion identities have complete passing-file evidence across eight explicitly selected whole-file checkpoints.** The final prose/spacing run passes all 420 checks and has an exit-code-0 receipt. This is a combined coverage ledger, not one uninterrupted full-suite green run. The earlier incomplete checkpoints and registered failures below remain preserved as historical evidence; the final audit is recorded at the end.

## Source checkpoint and accepted resource correction

The captured source checkpoint compares all 603 ordinary selected files against the repaired Linux snapshot manifest `62778d08b63513224f1e9f656decac75468af7eec7c4b7a37d405bb621172e70`. Exactly one file differs: `oracles/integration-fixture-resources.oracle.test.ts`, from `f99a863bf92d6bbe9b7c207ea0ad5938f51aceed0a3336f5b65ef3e0edc068fa` to `d5109d080169a7180f00a6ed338d6f2a8417e2cb9e4231710a9c0d00e8ec9b21`. Installed canonical and candidate hashes match the latter. All other source bytes, including the three measurement files, production code, fonts, drivers and other oracle files, match that checkpoint. A read-back during this audit found no subsequent difference.

The old resource failure has now been attributed to its size expectation, rather than a stylesheet/resource leak. The adopted [apparent-size law](/Users/kyle.mathews/programs/typography-next/docs/apparent-size-law.md) already requires frozen 5:3 source normalization, with authored reference size controlling line height. The [independent resource model review](/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/implementation-20261125/linux-current/review-resource-model.md) accepts that correction and records 57 passing pure sensitivity/preservation checks.

The preserved trace independently supports this distinction for the failing witness:

- Both mounts contain 998 native component sheets; every owned sheet/root/body count is zero after each clear.
- Borrowed stylesheet/font premises remain intact.
- Source Serif body and button read 16.48 px on both mounts, with 20 px authored line height and identical remount readings.
- The documented exact-source inputs give scale `1.0299998749791521`, or physical size `16.479997999666434 px` for reference 16. The old physical-16 expectation rejects that valid result by approximately 0.48 px.

The repair changes the model's expected physical size through the independent source model and exact anchors; it retains reference-based leading. All nine histories, driver/action logic, tolerances and four existing calibrations remain. The current inventory retains all 15 prior resource assertion names and adds exactly one bound calibration, `uncorrected reference size on supplied Source Serif`, giving 16 checks. No production or style output was changed to make the oracle pass.

The original broad failed report/log and its session-70241 exit-code-1 receipt remain preserved. The explanation above does not rewrite that earlier failed execution into a pass.

## Exact assertion-name coverage

The inventory contains 2,281 unique `(absolute file, assertion name)` identities. The audit reconstructs reporter names from `ancestorTitles` plus `title`, then compares sorted name lists, including duplicate checks, against the inventory for each file. It checks assertion statuses as well as file status. Empty file entries and pending assertions receive no credit.

| Current file | Expected names | Evidence | Passing whole-file credit |
| --- | ---: | --- | ---: |
| `integration-composition.oracle.test.ts` | 130 | Original broad report, wholly passing file | 130 |
| `integration-config.oracle.test.ts` | 63 | Original broad report, wholly passing file | 63 |
| `integration-controls.oracle.test.ts` | 492 | Original broad report, wholly passing file | 492 |
| `integration.oracle.test.ts` | 1,085 | Original broad report, wholly passing file | 1,085 |
| `integration-fixture-resources.oracle.test.ts` | 16 | Fresh `resource-green.json` | 16 |
| `integration-focus.oracle.test.ts` | 75 | Remaining-file report, wholly passing file | 75 |
| `integration-prose.oracle.test.ts` | 392 | 2 passed, 1 failed, 389 pending | 0 |
| `integration-spacing.oracle.test.ts` | 28 | Not collected after bail | 0 |
| **Total** | **2,281** | Six complete passing files | **1,861** |

All six credited files have exact current assertion-name matches, no missing/extra/duplicate names and all assertions passed. The four older passing files contribute 1,770 unchanged checks; the fresh resource and focus files add 16 and 75. The old partial three resource passes are not recredited. The two partial prose passes are also excluded from whole-file credit.

The prose file's 392 names match the inventory, but statuses prevent credit. Standalone spacing has no assertion rows, so its 28 expected names are missing from the executed evidence. The resulting uncovered set is exactly 420 identities: all 392 prose assertions and all 28 spacing assertions. There are no duplicate credited identities.

This reuse follows the explicit source boundary: only the resource oracle model changed between the older passing files and the newer receipts. It does not permit carrying these results blindly across a later production/driver change or silently changing the current inventory. The frozen checkpoint and inventory remain available for subsequent audits.

## Separate failure in the remaining files

`mac-remaining.json` reports `success:false`, 77 passed and one failed assertion. Individual records contain 389 pending prose assertions even though the reporter's top-level pending/skipped count is zero. Focus accounts for 75 passes; the other two passes are only the first prose histories. Spacing's file entry has no assertion rows after `bail=1`.

The retained cause in the verbose log is:

- Test: `integration-native-prose-overrides > fixed seed 20261122: native end body`.
- Checkpoint: `composed`.
- Law: `native spacing priority`.
- Difference: `raw mui scalar receiving premise differs`.
- Shrunk case includes Inter, reference size 12, px/end spacing and amount `-0.06399974400000001`; the original seed/path and complete case remain in the report/log.

This is a registered `OracleViolation`, not browser acquisition failure or a mutation kill. This offline coverage audit does not attribute the underlying prose premise discrepancy to production, browser serialization or its model. It remains the actionable blocker for completing the requested coverage, with standalone spacing still unexecuted. No assertion, range, threshold or history was altered by this reviewer.

The remaining failed JSON/log are preserved as `review-combined-remaining-failure.json/.log`, and the exact 2,281-name list as `review-combined-inventory-resource-checkpoint.json`. These remain distinct from any future replay or repair.

## Durable audit outputs and limits

`review-mac-combined-coverage-checks.cjs/.json` records every selected file's expected/actual names, statuses, credited names, the exact uncovered set, the one-file source delta and the resource trace arithmetic. `review-combined-resource-checkpoint.json` records all 603 source hashes at this checkpoint. The audit deliberately has `coverageComplete:false`; it does not imitate Vitest's result schema or overwrite any full failed report.

Evidence spans multiple explicitly identified source checkpoints and commands. It is not one uninterrupted full-suite execution, does not certify the outstanding prose/spacing assertions, and does not revise the independently final Linux selected-spacing/fault result. No browser or test was launched during this audit.

## Prose reference-fixture checkpoint addendum

The next allowed change is now installed: `oracles/integration-prose-fixture.tsx`, from SHA-256 `5d5d1250500af28fa1947de13cadbea8be2148796666085f2099387120d13e68` to `60b761deca4bc814e745ff3bed6515a39d68966b2257350e44f5186874391995`. Independent exact-text comparison confirms one line: the raw native spacing unit changes from `(h.base * h.leading * h.density) / 2` to `(h.base * h.density) / 2`.

The [independent prose-premise review](/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/implementation-20261125/linux-current/review-prose-premise.md) accepts that correction under the already adopted body-size rhythm law. The shared unit feeds the raw MUI theme spacing and raw Radix spacing tokens. Product/engine rendering code, the prose model, histories, thresholds and assertion identities are unchanged. The raw native reference's spacing input is intentionally corrected; this is not described as zero observable change to that reference fixture.

The new 603-file source checkpoint has exactly two deltas from the repaired snapshot: the resource model above and this prose reference fixture. All other files remain byte-identical. All 102 font resources also still match the repaired snapshot. Installed, candidate and reviewed prose hashes agree. The prior failed full run, first prose failure, setup-only diagnostic error and original causal diagnostic remain separate preserved evidence.

### Follow-up receiving outcome

Despite its filename, `mac-prose-spacing-green.json` has `success:false`. The original `fixed seed 20261122: native end body` assertion now passes. The prose file then stops on a different registered history:

- Test: `integration-native-prose-overrides > fixed seed 20261122: native length flow body`.
- Checkpoint/law: `composed`, `native spacing priority`.
- Difference: `radix phase0 height 16.953125 != 16.753120000000003`.
- Shrunk case includes Work Sans, reference size 12, unit `ch`, recipe `length`, amount `-0.04251007618789815`.

The reported height difference is approximately `0.200005 px`. This audit preserves that observation without attributing its cause or proposing a tolerance change.

Current prose assertion records contain **47 passed, 1 failed and 344 pending**. Their 392 names exactly match the saved current inventory, but the file is not wholly passing and receives no whole-file credit. Standalone spacing again has zero collected assertions against its expected 28 names. The earlier 75-check focus file remains wholly passing and unchanged.

The six credited whole-file sets therefore remain exactly **1,861 of 2,281**, with zero duplicate credits. All 392 prose and 28 spacing assertions remain outside completed whole-file coverage. The 47 partial prose passes are recorded but not added to that total. This is still `coverageComplete:false`, across the explicitly identified checkpoints, not a fabricated full-suite green result.

`review-mac-combined-prose-checks.cjs/.json` mechanically verifies both source deltas, the exact one-line edit, all font resources, every credited/current name set and the open failure. `review-combined-prose-premise-checkpoint.json` freezes the 603 source hashes. The follow-up failed JSON/log are copied to `review-combined-prose-followup-failure.json/.log`, so later use of the original green-named output path cannot erase this result. No test, browser or canonical write was performed by the reviewer.


## Final complete combined checkpoint

The independent final audit reconstructs all assertion identities as the exact absolute canonical file path plus `[...ancestorTitles, title].join(" > ")`. Sorted multisets match the saved current inventory and the earlier frozen inventory exactly. All 2,281 identities are unique. Every credited file is complete and has file status `passed`; every assertion row in each selected file is `passed`. No partial-file passes, pending assertions, omitted rows or duplicated credits are included.

| Complete canonical oracle file | Selected report | Passing assertions |
| --- | --- | ---: |
| `integration.oracle.test.ts` | `review-mac-receiving-failed-suite.json` | 1,085 |
| `integration-controls.oracle.test.ts` | same preserved broad report | 492 |
| `integration-composition.oracle.test.ts` | same preserved broad report | 130 |
| `integration-config.oracle.test.ts` | same preserved broad report | 63 |
| `integration-fixture-resources.oracle.test.ts` | `resource-green.json` | 16 |
| `integration-focus.oracle.test.ts` | `mac-remaining.json` | 75 |
| `integration-prose.oracle.test.ts` | `mac-prose-physical-final.json` | 392 |
| `integration-spacing.oracle.test.ts` | same final report | 28 |
| **Total** | **Eight whole-file passing selections** | **2,281** |

The final prose/spacing JSON reports success, exactly 420 passed, zero failed and zero pending. `mac-prose-final-exit.json` independently records session 11003, exit code 0 and the matching report name. The root coverage ledger agrees on every file, assertion name, count and report hash. The globally failed broad/remaining reports supply only their complete passing unchanged files. Their registered failures remain failures of those historical executions; the audit does not rewrite either report or create a synthetic Vitest result.

### Final source identity and reviewed corrections

The Mac probe's protected source inventory has exactly 430 files. The current protected file set is identical. Exactly five files differ from that contemporaneous probe: the resource oracle and four prose test-provider/model files. Every current hash matches its explicitly recorded reviewed installation stage; the chained before/after hashes also match. `src/**`, package files, fonts and other protected source remain unchanged. The aggregate `final-source.json` is exactly the three measurement-refactor hashes plus those five later reviewed hashes, with latest stages winning.

The independently reviewed changes correct the resource model's physical-size expectation, body-size rhythm in the raw native fixture, physical font sizing and redundant alias handling in the raw provider, and the ordinary-text `1ex` floor premise. The corresponding independent reviews are preserved in `review-resource-model.md`, `review-prose-premise.md`, `prose-physical-provider/review-provider-physical.md` and `prose-ordinary-ex-floor/review-ordinary-floor.md`. This inventory audit checks their installed boundaries; it does not substitute receipt counting for those semantic reviews.

The Mac premise is Darwin arm64, Node 24.19.0, Chrome 158.0.8127.38, Playwright 1.62.1 and oracle pin 6d05f05. The browser executable hash is preserved in the probe. The probe began after the broad execution had already begun, so it establishes contemporaneous source identity rather than pre-run attestation. Vitest report JSON alone does not establish OS process absence or paint-level glyph clipping.

### Separate final transport audit

The fresh archive independently verifies at 707 listed files plus its manifest, with exactly 102 unchanged font identities, payloads, licenses and inventory entries. Its SHA-256 is `7e04c856b1371cd3a21ab46f6d811a2635ecfbe3033059c34f020b6e74807001`; manifest SHA-256 is `51e9fbc0e79d1edb4fb8a0d47af2641cfc100142ca90562de749c6c5e442e74c`. Against the original snapshot, seven source files change and `measurement-probes.ts` is added. Against the repaired 707-file snapshot, exactly the five reviewed oracle/provider files change; there are no additions or removals.

All 708 archive entries exactly match both export and receiving roots. All 708 committed Git blobs match the archive bytes in synthetic receiving commit `ec03d8fd2c03841e837b1b012abf5ea0bb11cff2`. All nine transport commands have exit code 0 and confirmed child close, with no timeout, signal, interruption, cleanup error or source drift. Root/cache/installed lockfiles agree. The 78-file oracle distribution matches the prior pinned hash. This is local Darwin transport evidence only: no Windows, Edge or browser execution is claimed.

### Final durable results and remaining limits

`review-mac-final-coverage-checks.cjs/.json` provides the independent exact inventory/source audit. `../final-source-transport/review-final-transport-checks.cjs/.json` provides the archive, font, dependency and Git identity audit. The original failed reports and both subsequent prose failures remain intact and hashed. The final coverage is **2,281/2,281 across combined checkpoints**, with no claim of one full-suite green execution or cross-platform parity. The independently final Linux selected-spacing/fault result stays separate.

The utility-neighbor report arrived during the final audit. Its JSON contains one wholly passing 666-assertion utility file; those assertions are not part of the 2,281 integration inventory and receive no credit in this combined result. This review does not attest its process exit or independently reconstruct its expected inventory.

## Separate utility-neighbor final addendum

The completed independent utility audit is now available in `review-utility-final.md` and `review-utility-final-checks.cjs/.json`. It verifies the exact canonical file, **666 unique source-derived assertion names**, eight complete passing property groups, zero failed/pending rows, session 8088's recorded exit code 0, and unchanged final protected source boundary. No test or browser was rerun. The 666 assertions stay separate from this document's 2,281 integration identities; this addendum supersedes only the earlier pending utility receipt status, not the combined-checkpoint or platform limits.
