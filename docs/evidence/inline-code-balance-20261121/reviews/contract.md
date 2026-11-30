# Inline-code role scale: independent contract review

Reviewed 2026-11-21 with installed oracles-review, checklist v1 and glossary read in full. Read-only repository review; scratch probes and reports only. No external messages or shared-source edits.

Git base `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`, extensively dirty. Reviewed production `typography.ts` SHA256 `5411e5727afab26ffb3521b6f1e982b82ff848b47256f70f8220403b2005b2e1`; unchanged `code-roles.ts` `7f3623127b053756d33ff2cd743f060ae19e62881ad986131be22ba64c732014`; unchanged `code-styles.ts` `9ca4758fd7e50eb8e5ad7d38c912c43e361cf4c0c3d7aaa34de9fae2cd6f5817`. Receiving oracle snapshot `5c1cd063f78d58915b005ecc88aff16b3c3983020f937ec957daf3805bb1c32f` includes the new default call observation, before the two repairs below.

## Findings

### IBCR01 — guard the new public default source observation (medium, oracle robustness)

Claim challenged: the new default-source observation reports a lowercase-matching violation for an incorrect ready return. Authority: ORC-005/006 and the adopted body-default/source-role contract. At `code-rendering.oracle.test.ts:655`, `defaultRole.source.family` dereferences source without first guarding it.

Executed witness: obtain a passing actual Inter16 trace, remove only `roles[0].default.source`, retain the ready status, finite physical geometry and all real browser readings, and call the actual registered checker. It throws `TypeError: Cannot read properties of undefined (reading 'family')`. See `checker-results-before-guard.json`; the retained real baseline and other corruptions pass/reject as intended. This is not evidence of a current production sizing defect, nor a registered production mutant kill.

Repair: guard/optional-chain source before its family/weight/style checks and bind a missing-default-source calibration to the existing Inter history. The body prediction already distinguishes M64 with bodyInter400/headingJosefin700, so no extra model or history dimension is needed.

### IBCR02 — fractional arithmetic on raster row counts can reject correct small text (medium, measurement)

Claim challenged: `abs(codeRows - .92*sourceRows) <= 1` is a sound 1px receiving bound after replacing equal target heights with a fractional role scale. Authority: the adopted geometric .92 law, and the oracle's promise of an independent 1px raster check. Source rows are already integer and threshold rounded before multiplication; this is not the same as rasterizing the source at the intended smaller target.

Executed exact Firefox witness: Manrope400, Source Code Pro400, base `13.835937023162842`, updates `[base,base+.5,base]`, leading .9, paint true, and the full shrunk history retained in `firefox-case-before-target.json`. Recorded phases are source/code `[8,7]`, `[9,7]`, `[8,7]`. The actual checker rejects the middle phase at 1.28px while the geometric identity/advance checks pass. Independently reproduced the parent's first full Firefox result; source/type guards were not changed for this probe.

Next experiment/repair: render a separate source-font specimen at the .92 target, compare that raster against code under the existing 1px allowance, and retain the original source count as diagnostics. Prove the reference specimen's actual source family/weight/scale on the receiving browser, and reject wrong raw/reported-metric matching at the paint checkpoint. Merely widening the count tolerance is not supported by this review. Parent rendering reviewer is running that receiving experiment independently.

### IBCR03 — calibration labels overstate their corruption (low, evidence description)

The calibration named `fixed 80 percent` sets nested advance to1; `inline scale leaks into block` also uses advance1. These are meaningful rejected corruptions but do not execute those specific percentage designs. The new authored omitted/.96/double/block mutants do execute the wrong role policies and are stronger evidence for those claims. Rename the calibration labels to the fields they corrupt or avoid describing their results as literal percentage-rule proofs. No current enforcement gap is inferred from the labels.

## Independent reconstruction and executed challenges

Before reading emitted CSS as an answer, used exact font dimensions for Inter16: source x `1118/2048`, so intended code x is `16*1118/2048*.92 = 8.035625px`; Source Code Pro's x is486/1000em, yielding physical size `16.534207818930042px`. This agrees with the independent oracle model and real public default role. Source/header sizes need not use the same face; the existing fontInter history intentionally has a Josefin heading700.

Using two actual-driver baselines (Inter16 and painted Josefin160), the actual checkers reject:

- Original full-height default physical geometry.
- A second .92 multiplication only in nested code advance.
- Omitted reduction in the heading role.
- Wrong default source family with otherwise passing geometry.
- An .92 reduction in block advance.
- A 1px change to surrounding line spacing.
- The scaled reported-metric paint error, source69/code58.

All are checker challenges, not registered mutant kills. `checker-results-before-guard.json` retains the exact results. A custom CJS loader initially failed in setup; it was corrected in scratch only and no product/check verdict is inferred from that attempt.

The reported-metric calibration's new value58 is appropriate for the changed law: source69 × (reported378/actual414) × .92 ≈57.96. Keeping the old63 would now be near the legitimate .92 target63.48 and would cease representing the stated font-metric defect.

## Contract, model and process assessment

The selected .92 is a design default authorized by the user's approval to compare reductions, not a theorem about visual equality. The six-theme screenshot is a bounded visual judgment. Keeping `resolveCodeRole` as exact 1:1 dimensional normalization and applying the policy once at `Typography.codeRole` is consistent with that decision. Multiplication commutes with this linear normalization; the implementation's scaled input preserves its output relationship without a second CSS transform or native-adapter path.

Missing exact evidence stays unverified; the fallback remains a scaled authored geometry, not a verified lowercase fit. Blocks bypass the role reduction. Absolute typed code-size packets and the source-ratio/reduction transfer machinery are unchanged. The browser model derives physical target from exact independently parsed outlines and the adopted scalar, rather than reading emitted CSS or invoking production matching helpers. Its nesting/error recurrence remains a semantic reference model, not the production custom-property representation.

The prepared oracle change preceded production. The recorded RED run has59 anchor passes,24 reference passes,439 receiving passes and122 receiving failures on unchanged production. Its sampled blocked mutant is not a kill or a new product fault. The subsequent missing-default observation is a strengthening over correct production, not a late surrogate RED. No changed generator bound, removed constructed history, lowered run budget or widened tolerance appears in the reviewed delta. Scope remains loaded Latin x,39 source families, two code families, bounded sizes, and static/synthetic style premises as stated.

## Checklist v1 outcome

- ORC-001: authority/limits align with the approved role-policy revision; no universal visual-balance claim warranted.
- ORC-002: dimensional/outline prediction independent of production matching and CSS.
- ORC-003: prose/model/check revised together; default observation explained in place. Raster target repair needs matching prose.
- ORC-004: histories/ranges unchanged; prior reconstruction/ablation/exclusion controls retained. No new narrowed grammar.
- ORC-005: actual APIs and real fonts/components exercised; IBCR01 is a new checker-guard concern, IBCR02 a receiving-target defect.
- ORC-006: recorded RED and authored mutants plus executed challenges support rejection; initial loader setup failure excluded. IBCR03 labels need care.
- ORC-007: fixed and random campaigns remain; this review's fixed probes supplement them, not replace them.
- ORC-008: no new stateful state merging/splitting; new default observation has an explicit distinguishing witness.
- ORC-009: source/default/physical/reference terms remain mapped; no new domain abstraction needed.
- ORC-010: no narrowing/shrinker edits; browser release retained. Probes close browsers in finally.
- ORC-011: independent dimensional reconstruction and raster path exist; fractional raster formulation needs IBCR02 repair.
- ORC-012: parent must preserve final hashes/results/review dispositions after repairs; this report pins the reviewed snapshot rather than claiming final suite completion.
- ORC-013: original/no-scale and nearby .96/double/block wrong designs distinguish the numerical policy; final registered recheck remains parent's evidence.
- ORC-014: real exact fonts supply browser premises; no claim about unknown fallback loading or variable interpolation.
- ORC-015: existing required source/code/weight/order/context states retained; default role now observed in every phase, including the existing differing-source witness.
- ORC-016: no ordinary unit tests added to oracle files; reviewer probes are task-local and not counted as oracle kills.

## Remaining uncertainty

No current production scaling counterexample was found in this bounded review. The two oracle issues above need disposition/recheck before readiness. Whole-font perceptual equality, all Unicode, variable instances, fallback/loading stability, arbitrary CSS overrides and the older broad facade audit are not established. The retained .025px/stage-wise advance and 1px raster bounds are not a promise of bit-identical captures. Full suites and fresh generated-method recheck were still in progress when this report was written.


## Final repair recheck — 2026-11-21

Disposition: IBCR01, IBCR02 and IBCR03 are resolved in the reviewed source. No remaining blocking finding in this bounded contract review; no production scaling counterexample found. Production hashes above remain unchanged. Final reviewed receiving oracle SHA256 `2c54269d891b2c43340c0387f8a1bb44d0e1c7686f915135c48ed4687c50219b`; fixture `e85105285933a15befb9225704f55e2fd205fab14726fd1b370e448055105fb2`; browser driver `e85b3d94d4aaeb5dabddb3cdbb368f590e5e53767af161d590bcf98ef37148d6`.

IBCR01: the default source-family access now optional-chains source; mismatching/missing family short-circuits subsequent weight/style access. On a fresh actual Inter16 receiving trace, removing only the source object now returns a structured `lowercase matching` violation. The actual new bound calibration also rejects. No checker exception remains for this witness.

IBCR02: the source-font target is a separate plain span at92%, outside code, inheriting the source family, weight, style and cap-height adjustment. The driver screenshots source, target and code independently and retains all three counts. The checker requires finite-positive counts and compares target/code with the unchanged1px bound. Prose explains the raster-to-raster formulation. The reported-x corruption preserves the target so its rejection is attributable to wrong code paint rather than missing target data.

Fresh Chromium Josefin160 evidence is source/target/code69/64/64. Computed plain target is Josefin400 normal at147.2px from source160px. Independently predicting its advance from exact source font dimensions gives `160*(1490/2048)*.92*(xAdvance/capHeight)=70.93816773504274px`; receiving target advance is70.9375px (difference0.000667735px). This validates the controlled target premise without deriving the answer from emitted code CSS.

The exact prior Firefox fractional history now passes with source/target/code `[8,7,7]`, `[9,7,7]`, `[8,7,7]`. Its middle phase therefore retains the original9-row source, but compares two independently rasterized7-row intended targets. This repairs the measurement formulation without changing production or relaxing tolerance. See `firefox-case-after-target.json`. Both fractional constructed families retain the generator-selected codeface and updates, and the exact previously failing history is now fixed; the original arbitrary grammar, run budget and bounds remain intact.

IBCR03: the nested-advance and block-advance corruptions now use descriptive labels. Their outcomes are calibration rejections rather than literal percentage-rule proofs.

Executed with actual registered check functions and actual production browser-driver traces:

- Chromium Inter16 baseline passed; independent source-x reconstruction still equals public default physical size16.534207818930042px.
- Chromium Josefin160 painted baseline passed; independent plain-target premise checks passed.
- Firefox exact fractional history passed at all three phases.
- Twelve hand-authored trace corruptions rejected, covering full-height default, repeated nested scale, omitted heading scale, wrong/missing source identity, reduced block, altered surrounding leading, reported-x raster error, NaN/missing target, full-height target and full-height code raster.
- All seven actual bound lowercase calibrations rejected: missing default source, full-height target, corrupted nested advance, absent paint, nonfinite source, nonfinite target and reported-x paint.

Artifacts: `checker-probe-repaired.cjs`, `checker-results-after-repair.json`, `checker-probe-after-repair-unsandboxed.log`, `firefox-case-repaired.cjs`, `firefox-case-after-target.json`, `firefox-case-after-target-unsandboxed.log`. Initial reruns inside the filesystem sandbox aborted both browser processes before measurements; those launch failures are retained in separate logs and excluded from product/check outcomes. Authorized unsandboxed reruns exited0.

These are reviewer baseline checks, checker challenges and actual calibration executions. They are not registered production mutant kills. This reviewer did not run the entire campaign or claim fresh suite/mutant totals; the parent's final campaign evidence remains necessary. The earlier limits on visual universality, font loading, unmeasured instances and arbitrary CSS remain applicable.


## IBCR04 — default evidence availability across prior-theme phases (medium, premise defect; resolved)

The parent's subsequent full Firefox campaign exposed another premise error in the new no-argument observation: it required `ready` even when a previous theme requested an exact source face that was absent. This is a new finding after the earlier reviewed snapshot, not a regression in the92% production behavior. The prior final recheck remains evidence for its stated measured baselines; it did not cover default readiness for a missing-face prior theme.

The retained shrunk history requests DM Serif Display700 before Inter700, with Source Code Pro700, base12px. The manifest has no exact DM Serif Display700 source anchor. Correct production returns `unverified`, `missing:['source']`, finite physical fallback12.16974431818182px; it then returns `ready` for Inter700 with physical size12.150642641129036px. The old receiving predicate incorrectly rejected the first phase for its status. Parent failure evidence is `/tmp/inline-balance-firefox5.log`, fixed seed20261121 and random seed-1442862818, both shrinking to the same premise. No production bug or mutant kill is inferred from those failures.

The repair uses an independent `evidence(font,code,weight)` helper over trusted exact outline availability for both default and native calls. The default check now compares status, the exact missing-role set and finite expected physical geometry in both regimes. Source identity is checked only for a ready role, whose type actually supplies source evidence. An explicit array guard rejects missing/malformed unverified missing-role data before iteration. The fallback prediction uses the authored normalized size and the known code face's cap dimensions; it does not claim a verified source x fit. The new constructed history preserves both codeface and context generator axes. The exact failing history remains fixed. No production, tolerance, arbitrary grammar or run budget change accompanied this repair.

Reviewed receiving oracle SHA256 `50aa6c2901da1e6b58c8f1be851f632c4e5bec63a3b2a62a2ea5276e472d21c4`. Production `typography.ts` remains `5411e5727afab26ffb3521b6f1e982b82ff848b47256f70f8220403b2005b2e1`; resolver, fixture and driver remain at the preceding hashes.

Fresh executed independent recheck (`unverified-default-recovery.cjs`, results/log beside this report), using the actual public API, actual registered checker and Firefox receiving driver:

- Both code families crossed with direct/named-context use: all four two-phase receiving baselines pass, and direct API results agree with an independent dimensional reconstruction. At base16px, missing-source fallbacks are16.226325757575758px for Source Code Pro and15.299107142857142px for Space Mono. Both recover to measured Inter700 at16.200856854838708px.
- The exact base12px shrunk fixed history passes, with the unverified-to-ready sequence and physical values above.
- For each of the four constructed cases, seven hand-authored checker corruptions reject: absent/empty/wrong missing-role evidence, falsely asserting ready for the missing source, omitting the92% scale from fallback geometry, nonfinite fallback geometry, and incorrectly remaining unverified after recovery. That is28 corruption rejections.
- The actual new bound `unverified default missing evidence absent` calibration rejects on all four cases. These four calibration executions are recorded separately from the hand-authored challenges, and neither category is a production mutant kill.

Disposition: IBCR04 resolved in the reviewed snapshot; no remaining blocking finding in this bounded contract review. This new evidence specifically covers prior-theme missing exact-source anchors and recovery; it does not establish fallback loading stability or certify the synthesized source's lowercase fit. Final full-campaign and generated-mutant results remain the parent's evidence.


## Neighbor integration review — separate from code-specific enforcement

### IBN01 — stale MUI integration size expectation (resolved)

The neighboring `integration-role-fidelity` check still predicted100% of the source lowercase height after the adopted default changed to92%. The small delta multiplies its independently predicted reference size by.92 for both wrapped and standalone MUI code, retaining the exact source/code outline dimensions, `font-size-adjust:none` premise and unchanged.01px computed-size tolerance. The in-place law prose now states the92% inline relationship and independent block size. This aligns the integration oracle with the approved policy; it does not change production to satisfy the neighboring check.

Independent receiving probes execute three actual constructed histories: numeric ready, distinct body/heading families and distinct authored weights. All three role-fidelity baselines pass through all updates for both wrapped and standalone MUI code. Six hand-authored trace corruptions reject: full-height and double-scaled code across each history. For example, Inter16/Source Code Pro400 is16.5342px in both mounted contexts, matching the earlier exact dimensional prediction16.534207818930042px.

A separate reviewer-loader counterfactual restores only the prior `Typography.codeRole` inline input size in memory, without editing shared source. The new role checker then rejects all six layout-neighbor histories for unscaled code, while their composition checks still pass. This is a controlled counterfactual/checker challenge, not a registered production mutant kill. No blocking issue found in this expectation delta.

Probe-time integration oracle hash was `9fc9102852d7f9314cf8c8e80a81e0c0789b6e6f67a774b1639c579655293efd`; final readback hash is `72aafd7cf22977a1a0b426d9ab8f67558c6eb786e96181a8a2a1b49014213963`, with the reviewed92% size expression, prose and tolerances retained. Driver SHA256 `99ad2a66003e5500337c73f637426c5f4b350b406424d285ac6770ceedf49f30`, fixture `789fae641ebc1e6c2e5a4a057fdbd3d55ddd7ac251428ab3ca6fc1c615d405fe`; production remains at the preceding unchanged hash.

### IBN02 — responsive composition witness after aggregate timeouts (known harness limitation; no reproduced product failure)

Retained exact generated witness from `/tmp/inline-balance-neighbors3.log`: seed778137373/path3, requested viewport519, responsive gap1, portal open, one update, base12.000000000000025, leading1.8999999999999975, density.5000000000000014, bodyInter400, headingArvo400, plus all remaining fields preserved verbatim in `integration-neighbor-current-results.json`. The failing observation's updated stack gap17.8125px equals the xs step5 rule that should become active at520px. For the retained history's independent model, the updated initial step1 expectation is2.96875px (`12.5*1.9*.5*.25`), rather than1.484375px cited in the task description.

Fresh isolated current-production receiving results:

- Exact519px history passes both composition and role fidelity at both phases. Updated gap/distance2.96875px in both hosts.
- Turning the portal off, turning responsiveness off, or removing updates also passes.
- Neighbor widths520 and521 pass, producing the observed17.8125px updated gap legitimately.
- Before/after each exact519px portal mount, `innerWidth`, document client width and visual viewport width all remain519; `matchMedia('(min-width:520px)')` remains false. Dialog scroll locking changes body overflow/pointer-events but does not shift this breakpoint.

All six composition cases also pass when the loader restores prior inline sizing. The isolated defect therefore is not reproduced with either inline policy; no production typography or spacing change is supported by this witness.

The failed aggregate log reports four preceding generated integration tests timing out at20s. The canonical integration config sets60s. `renderIntegration` shares one mutable browser page, viewport and mounted tree across histories and clears that tree in a history's finally block; it does not serialize overlapping invocations or cancel timed-out async property work. A later history racing a still-running timed-out history can therefore receive another history's viewport/tree. This is a pre-existing receiving-harness limitation and a strong explanation for520px geometry under a519px request after timeouts. This review did not force that race or reconstruct the exact original task schedule, so the causal attribution remains bounded rather than proven from viewport traces of the original failure.

Canonical evidence independently read after the parent rerun: `/tmp/inline-balance-integration8.log` reports1182/1182 passing across4files using the existing60s config. `/tmp/inline-balance-integration-replay8.log` reports the original seed/path replay passing (1passed,1181skipped). Those are the parent's campaign runs, not this reviewer's new runs. Together with isolated current/prior-policy probes, they support treating neighbors3's composition result as an invalid receiving witness after aggregate timeouts, while retaining the harness limitation. No shared-page redesign or production fix was made in this slice.

Artifacts: `integration-neighbor-probe.cjs`, `integration-neighbor-current-results.json`, `integration-neighbor-current.log`, `integration-neighbor-legacy-results.json`, `integration-neighbor-legacy.log`. The reviewer made no shared-repository edits. Disposition: IBN01 resolved; IBN02 retained as a bounded harness limitation, with the exact witness and canonical replay green. Code-specific review conclusions and the parent's separate full code/mutation campaign claims are not expanded by these neighboring checks.
