# Independent control integration oracle review

November 24, 2026. Reviewed with installed `oracles-review`, glossary and checklist v1. This is a review of the shared control laws through the new decorated-editor receiver. No production files were edited by this reviewer. Source hashes are in `review-controls-source-hashes.json`; later main-agent repairs require re-review.

## Authority and independent reconstruction

Kyle approved preserving source size, authored frame geometry and reference alignment, and explicitly approved spending existing vertical padding for a decorated input without increasing its total. Insufficient nonnegative padding remains unverified. Kyle separately adopted a shared focus-frame law and clarified that these are general integration laws, rather than a distinct shadcn typography policy.

Independent prediction: an authored top4/bottom4 budget and +1.25px baseline correction must become top5.25/bottom2.75. A +4px correction fits exactly; +4px plus a positive representable increment does not. A 36px frame at reference size16 has target Inter-reference baseline `(36 + 16 * 1490/2048) / 2 = 23.8203125px`. Changing the selected font's native baseline changes only how existing padding is distributed. The frame, font size, horizontal padding and total vertical padding remain unchanged. A remaining observer must continue to apply that law after another owner stops.

The numeric oracle derives affordability independently as a closed interval. The decorated receiver obtains the browser's untouched native baseline from a separate input and reads the actual exported baseline with a zero-height marker; it does not use the production geometry helper. The App paint receiver checks exact original-source provenance, independently predicted physical size, frame dimensions, original-font ink, placeholder ink and restoration. The focus receiver exercises all four integrations under the same frame promise. Those are appropriate separate checkpoints for one shared set of integration contracts.

## Findings

### 1. Logical padding updates lose their authored cascade order (confirmed production defect)

**Claim challenged:** an observer receives input-only authored padding changes and final cleanup restores authored padding semantics.

**Smallest run witness:** start with a 36px border-box native input, `padding:4px 10px`, Arial16px, normal line-height, `data-slot="input"`. Attach the observer, then set `input.style.paddingBlockStart = '8px'`.

An independently authored untouched input computes top8px/bottom4px, total12px. The observed production input continues to normalize top4.82031px/bottom3.17969px, total8px. Final cleanup computes top4px/bottom4px despite retaining a serialized `padding-block-start:8px` declaration. The independent source clone establishes the expected native cascade rather than deriving it from production.

`restoreDecoratedPadding()` restores stored physical `padding-top` and `padding-bottom` with `setProperty()` after the newer logical declaration. That changes their effective cascade order. The oracle currently varies only physical top writes and misses this ordinary CSS spelling of the same padding relationship. This is not a request to infer arbitrary overridden font sizes or take ownership of unrelated CSS.

**Evidence:** `review-probe.cjs`, `review-probe.json`, `review-probe.log`; `logical` record includes `independentlyAuthored`. Chromium run, actual public observer, source unmodified by reviewer.

**Repair:** strengthen the authored-padding history grammar with logical and shorthand updates and preserve ordered authored padding declarations through normalization/cleanup. Predict expected computed padding from the untouched native authored declaration history. Do not narrow the existing external-update law or loosen numeric checks.

### 2. Border position is recorded but never judged (confirmed oracle enforcement gap)

**Claim challenged:** normalization preserves a decorated input's border position.

`decorated-input-fixture.ts` records x/y only after normalization. The padding-alignment check compares height, width, physical size, padding sum and baseline, but never compares x/y with an unnormalized control position. Moving the entire decorated frame/containing lane before capture can therefore retain all compared quantities. The App paint receiver's initial packet is likewise captured after normalization, so its stage-restoration comparison does not independently establish original pre-normalization border position.

**Evidence status:** source inspection; this review does not count a concrete source mutation as killed or surviving because it was not run.

**Repair:** capture a pre-normalization frame rect (or stable sibling-relative position), compare x/y at each update checkpoint, and add a translated-whole-frame calibration. This strengthens the already-approved frame law; no new policy approval is needed.

## Independent probes that passed

A native Chromium probe additionally tested full shorthand replacement (`padding:8px 12px 2px 16px`), physical top replacement, and detach/release. Normalized vertical sums and frame dimensions stayed intact; final cleanup preserved the new shorthand values and horizontal padding, the new physical top request, and released a detached input's owned padding/diagnostics. These observations support those finite histories only.

Type and data-slot removal do not currently trigger normalization cleanup because the observer filters attributes to class/style. The reviewed contract explicitly targets native text editors; entry/exit behavior for dynamic input-kind changes is not certified here and is not used to dismiss either finding above.

## Evidence accounting

- **ORC-001:** Laws and Kyle's authority are present. Keep release prose explicit that these are general input contracts received through shadcn anatomy.
- **ORC-002:** Numeric interval model, independent native baseline control, original-source ink reference and native focus ownership are meaningfully separate from production.
- **ORC-003:** Opening law blocks and distinct model/driver/check structures are present. General shared-law wording should remain consistent with the user clarification.
- **ORC-004:** Current finite physical padding/priority/owner axes have jobs, but logical/shorthand update grammar needs the strengthening in finding1. Do not claim arbitrary CSS coverage.
- **ORC-005:** Baseline/frame size and paint reach their comparisons. Frame position does not yet reach a pre-normalization comparison (finding2).
- **ORC-006:** Registered trace corruptions are present. Original paint/lifecycle REDs are retained. A frame-position calibration and logical-update RED/GREEN are needed to close the findings.
- **ORC-007:** Numeric property uses the same100-run budget at fixed seed20261124 and random seed. Browser receiver is bounded enumeration rather than a claimed generated campaign.
- **ORC-008:** Model state stays small. Production authored/applied receipts and owner membership have real distinguishing continuations: external edits, one owner stopping, detached release and final cleanup. Ordered authored declaration state is necessary for the logical witness.
- **ORC-009:** Reference em, physical font size, authored frame and native baseline terms are kept distinct. Observer ownership is lifecycle machinery, not a new typography setting.
- **ORC-010:** Browser receiver records errors/close diagnostics; lifecycle finally restores the instrumented observer and removes fixtures. No setup failure is counted as a semantic kill.
- **ORC-011:** The independently authored untouched-input clone is a second formulation for the physical/logical cascade hypothesis shared by production and the prior physical-only model.
- **ORC-012:** This report and hashes record review evidence. Findings prevent a full repaired-boundary claim until independently checked after fixes.
- **ORC-013:** Numeric equality, insufficiency and invalid-measurement edges have explicit histories. Logical update and unchanged-frame-position distinguishing witnesses are now named.
- **ORC-014:** Plain-native baseline control is complemented by actual App source/placeholder receiving. Review inspected those paths; it did not independently rerun the entire App/browser/font matrix.
- **ORC-015:** Numeric generated states have constructed histories. Finite receiver states are enumerated; logical/shorthand histories must be included in the final run and reach accounting.
- **ORC-016:** Reviewed regressions and corruptions use oracleProperty routes; reviewer probes are exploratory evidence, not substituted unit tests or campaign kills.

## Limits and current verdict

The previous Chromium lifecycle88 pass and Josefin paint8 pass are useful author-run evidence, not independent proof that all shared control laws are satisfied. This review independently ran six native Chromium lifecycle probes; it did not run full Firefox/WebKit paint, every font/DPR/OS, IME, forced-colors or fallback transitions. Existing Firefox caret instrumentation limitations remain separate.

**Verdict:** repair and rerun the two findings before calling this slice complete. No claim of a general integration design flaw is supported; the main repair correctly reuses shared source/frame/reference/focus relationships and changes only the decorated-editor mechanism.

## Follow-up on ordered-padding repair

The retained independent single-owner probe now passes the original logical witness: normalized top6.82031px/bottom5.17969px preserves total12; final cleanup top8px/bottom4px matches the untouched clone. Before/after snapshots are saved separately as `review-probe-before.json` and `review-probe-after.json`.

Pre-normalization initial x/y observations and comparisons have been added to the receiver. A whole-frame translation calibration/source fault remains needed to demonstrate enforcement, rather than infer it only from reading the comparison.

### 3. Ordered-padding writes cause overlapping-observer runaway (confirmed follow-up defect)

Independent command: `pnpm exec vitest run --config oracles/decorated-input.vitest.config.ts -t '(logical|shorthand)'`. `review-oracle-after.log` records8 semantic failures, with `callbacks:62,runaway:true` in the logical and shorthand overlap histories. This is a registered shared lifecycle-law violation, not a setup error.

The ordered repair's `putPadding()` removes and reinstalls every padding declaration. Its intermediate mutation records may therefore lack left/right or logical declarations. `internalStyleWrite()` still strips only physical top/bottom before comparing each record's old value with the final completed receipt. Another observer sees those legitimate intermediate writes as external edits and refreshes again, until the fixture's explicit runaway guard records failure. This explains why the independent single-owner logical witness passes while overlapping-owner histories fail.

Repair the completed-write classification for every padding declaration the helper now writes, retaining the requirement that the current whole style equals the completed receipt. The same registered overlap histories are the RED/GREEN witness. Keep real external logical/shorthand edits distinguishable; do not ignore all padding records unconditionally. Both main-agent production and the final oracle matrix remain under active repair; no final GREEN verdict is issued here.

## Final independent disposition

The main agent repaired the ordered declaration merge, broadened completed-write receipts to all padding declarations the helper writes, retained pre-normalization frame x/y in the receiver, and added the `entire decorated frame translated` calibration.

Independent rerun: `pnpm exec vitest run --config oracles/decorated-input.vitest.config.ts -t '(logical|shorthand|entire decorated frame)'` is GREEN, **9 passed /88 unselected**. These are registered property histories and a registered calibration, not ordinary unit tests. The corresponding preceding independent run was RED with8 assertion failures under the same logical/shorthand update histories; the final additional pass is the new frame-position calibration. Log: `review-oracle-final.log`.

Finding1 is closed for the witnessed logical update and its same-model shorthand/important neighbors: authored total and final cleanup semantics match the independent native clone. Finding2 is closed by an early frame observation reaching each check and a deliberately translated complete-frame packet that the law rejects. Finding3 is closed by the same overlapping-owner histories that previously recorded runaway; their callback guard now settles. These repairs strengthen the existing contracts, with no narrowed input grammar or loosened tolerance.

Updated reviewed bytes are bound by `review-controls-final-source-hashes.json`. This reviewer found no remaining blocker in this bounded control/lifecycle slice after those repairs. This is not an independent full font/browser/OS paint certification: actual App/source/placeholder paint, final3-engine matrix, packaging and the broader mutation gap audit still need the author's separate final evidence. The dynamic text-kind exit and Firefox caret instrument limits noted above remain uncertified; neither is represented as a passing result.

## Browser-process rotation follow-up

Independently reviewed the harness-only `launchBrowser()` / `freshPage()` change in `oracles/demo-editor-paint.oracle.test.ts`, the selected Vitest configuration and page-finalization paths. Source hashes are in `review-browser-rotation-hashes.json`.

**Verdict:** no resource/failure-fidelity blocker found in this change. The existing histories promise fresh pages and contexts; they do not promise one browser process for the entire unrelated campaign. The new collaborator closes the preceding process and then launches the same configured engine after every32page acquisitions, before acquiring the next page. It does not reset during a history. The selected Vitest configuration runs this file with one worker, and its registered tests use ordinary sequential execution. No parallel page acquisition path was found in this file. These sequencing assumptions matter: the counter and shared browser must not be reused as-is if these tests become concurrent.

Both paint and editing receivers now acquire through `freshPage()`. Their viewport, DPR, readiness/loaded-font checks, original source packet, observed paint/placeholder geometry, native editing operations and comparisons are otherwise unchanged by this helper. Editing still performs warm-stage restoration and subsequent editing on the same native input inside one page/history. Every acquired page is closed in its existing finally path; the final active process and local HTTP server are closed by `afterAll()` with `Promise.allSettled`, retaining cleanup errors. The temporary prior process is awaited before its reference is replaced. A close or launch failure propagates; the helper neither swallows it nor silently retries the current history. Such an error is infrastructure evidence, never a semantic mutant kill.

The raw previous log records a Work Sans body-role search history timing out inside `page.goto(... waitingUntil load)` before any samples are captured, followed by a later test timeout. That establishes a page-acquisition/navigation failure at this checkpoint; by itself it establishes neither missing ink nor a universal WebKit root cause. The earlier stalled run and cancelled attempt should remain recorded separately from final semantic results. Focused passing retries do not replace a successful full campaign.

This review did not independently run another full216-case matrix or reproduce the host resource exhaustion. The full rotated WebKit run was still in progress when this note was written. Thus this note supports the helper's lifecycle structure and unchanged per-history comparison boundary; it is not a claim that the rotated full run passed. The final author-run log must supply that result, including any timeouts/failures. This harness reset also does not certify very long-lived browser-process application sessions across hundreds of separate page contexts. Multi-setting transitions already inside a history remain observed without a reset.

Checklist effect: ORC-005 preserves each promised within-history checkpoint; ORC-010 retains acquisition and cleanup errors and releases owned resources; ORC-014 changes the test-provider lifetime between histories, with the assumption and receiving evidence now explicit. It does not change production, law, history grammar, model, comparison tolerance, run budget or declared state requirements, so it adds no new aesthetic or control policy and requires no user law decision.
