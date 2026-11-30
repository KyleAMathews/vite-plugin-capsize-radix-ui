# Independent implementation review — integration RED repair

Reviewed 2026-11-24 by `/root/platform_runner_review` using the installed `oracles-review` skill and checklist v1. Scope: the four before/after files under `current-red-repair`, its design, the retained MUI gutter RED/GREEN receipts, separate cap/ex sensor repair, and authored `mui-gutter-physical-em` mutant. No production or oracle source edits, browser runs, or broad campaigns were performed by this reviewer.

**Final bounded verdict:** no additional production defect found in the one-line MUI repair or changed fixture/model paths. Reference-sized gutter spacing, later explicit sx precedence, missing-source code evidence, and cap-label/ex-block sensor separation follow the adopted laws. The final retained original-defect run records an intended registered law kill, and all six missing-source/cap-label calibrations now reject their wrong observations. The review findings below are closed by the final addendum; earlier timeout and surviving-calibration receipts remain preserved. The complete integration campaign is still separate and must not be reported green from these narrow receipts.

## Open evidence findings

1. **Original-defect mutant has no completed law rejection yet (ORC-006).** `mui-gutter-green-gap/results.json`, run `495f13da0bee`, has a passing selected baseline but reports authored `mui-gutter-physical-em` as `timeout`, detail `run time limit`, after20.65s; `cut:1`. This is not a kill. The fault itself correctly restores the original `0.35em` defect at the repaired source line. Repair: rerun the exact retained Work Sans route with enough outer lifetime to reach the unchanged `components` check, preserving the60s requested test budget and all law tolerances/history data. A failed intended comparison must be recorded separately from setup/runtime/timeout. The parent is handling the bounded rerun; no duplicate campaign was run here.
2. **New checker calibrations still need a recorded run (ORC-006).** The added missing-source status/missing/physical-size corruptions are bound to the new constructed missing-source history. Source inspection shows each should violate the new evidence check. `role-first-green-replay.log` runs only `random seed: generated`; it does not execute these calibration tests. Repair: run the three exact registered calibrations, plus retain the constructed missing-source observation/reach. This is enforcement evidence for an adopted distinction, not a request for another law approval. The generated replay already reaches `missing-code-source` twice.

These are evidence gaps, not confirmed defects in the new production expression. The other retained integration/control/prose failures remain work for subsequent repairs; their existence prevents claiming the complete browser/integration campaign has passed.

## Rebuilt observation and authority

Accepted composition law: native component spacing follows familiar Inter-reference dimensions; protective vertical profiles consume surrounding whitespace without changing those relationships. Kyle Mathews (`KyleAMathews`),2026-11-21/23. Explicit caller margins, including zero, replace defaults while retaining profile compensation: Kyle Mathews,2026-11-22. Inline code follows measured lowercase matching with the adopted0.92 role scale, and unavailable exact evidence remains unverified under the existing code-rendering contract.

Prediction from that contract: a MUI h1 gutter at authored reference size S contributes `0.35*S` CSS pixels, even if Work Sans requires a different physical font-size. An explicit `sx={{mb:0}}` must replace that contribution with zero. The profile offsets remain additive and independent.

The unchanged registered composition model computes MUI gutter as `0.35*m.head`. Its actual native Stack receiving path compiles the real adapter callback in the instrumented module graph and mounts the resulting data through actual MUI constructors. `mui-gutter-red-gap-v2` retains the pre-change law violation at `components`: MUI baseline2 was68.03125 versus67.62076720195422. The before copy contains `0.35em`. The current `composition-first-green-replay.log` shows the exact retained route passing after the one-line repair, with129 other tests skipped. That log took70.83s and establishes the selected replay result, not a completed broader campaign.

## Production change and override preservation

The only production delta in the supplied before/after files is:

```diff
- ? `0.35em`
+ ? `calc(var(--type-reference-size) * 0.35)`
```

`Typography.fontStyle(heading,size)` supplies `--type-reference-size: <authored size>px` at each native role boundary, independently of its physically corrected font-size. All13 configured MUI variants use that path. The root callback consumes the role-local value, so body, subtitle, caption, button/overline and heading variants retain their own reference sizes rather than sharing the body size. The expression uses basic `calc`/custom-property multiplication and adds no new critical browser feature.

The callback's `marginRequests(theme.unstable_sx(...))` entries are still emitted after the native gutter default. Its existing parser preserves resolved numeric/length values, zero, native declaration order, margin and logical shorthands, arrays and media branches. Explicit raw em/calc values keep their physical CSS meaning. Profile offsets are added separately in the managed flow/prose/native Stack selectors; terminal cleanup still removes only an implicit default.

I executed a small **pure adapter-output probe**, saved as `current-red-repair/review-adapter-output.{cjs,json}`. It calls actual `Typography`/`createMuiThemeOptions` and the root callback for six combinations of base12/17/22 and ratio1.2/2.5, all13 native variants, and nine already-resolved sx cases. It verifies role-local reference values, normalized gutter/default omission, explicit zero/px/logical-end overrides, native/logical shorthand edges, last-array precedence, resolved media override and raw calc preservation. All checks passed. This probe does not replace native MUI sx-resolution, Emotion cascade or browser receiving evidence; it specifically checks the changed config/callback boundary without a browser/build campaign.

No parallel production branch/helper or new public option was introduced. The pre-change physical-em path was replaced.

## Fixture/model repair

### Exact source evidence for nested and neighboring themes

The main compiler already supplied `codeAnchors`; nested/neighbor Typography instances previously omitted that catalog even though their independent native-control expectations assumed measured normalization. They now receive the same exact catalog. This does not manufacture missing weights: an unavailable selected weight remains absent and unverified. The fixture still exercises missing native control faces, default independent nested settings, and separate scopes. No grammar filter, source-face exclusion, run count, fixed seed or tolerance was narrowed in the supplied diff.

### Public inline-code evidence and missing source

The compiler now observes the public `theme.codeRole()` result alongside emitted integration packets. That full result is transported as data to the browser checkpoint; expectations do not derive from its returned values. The model still selects exact external anchors and independently calculates expected physical size.

With both exact source and code faces, the expected physical code size is0.92 times independently predicted source lowercase height, converted by the code face's units/x-height. The check also requires `ready`, the0.92 reference size and exact source/code resource provenance. With missing source but known code, the expected fallback is the known code face normalized at0.92 reference size, requiring `unverified`, one missing `source` entry and a visible reason. It still checks finite physical CSS size, family and absence of `font-size-adjust`; it does not claim source lowercase matching without evidence.

This matches `resolveCodeRole` and the independently formulated code-rendering model's existing measured/missing-source distinction. It repairs an impossible prior expectation: `expectedLower` returned NaN for an absent exact source and the finite `near` check therefore rejected every result. Instrument Serif700 is now a constructed missing-source witness, and the state is declared/reached from exact anchor availability. It was already legal in the arbitrary; no previously legal history disappears.

The new public evidence makes a wrong status or missing provenance observable rather than allowing emitted CSS alone to certify it. Ready-source resource checks and the new missing-source status/missing/size corruption controls are appropriate. Their recorded execution is still the open evidence item above.

### Cap labels versus ex blocks

Production already distinguishes ordinary `trim-both ex alphabetic` text blocks from `trim-both cap alphabetic` control labels. One probe series cannot predict both minima. The changed fixture preserves body/heading ex probes and adds unscoped cap probes using the label's authored family, weight and independently normalized size. The model separately computes `max(labelCap,profileAbove)+profileBelow` for label height.

That is an independent host input, not a measurement of the protected label reused as its expected answer. Existing block expectations and tolerances stay unchanged. The retained marker diagnosis independently establishes the failure on a marker-free label; it does not justify changing markers or increasing tolerance. `profile-first-green-replay.log` shows the retained profile route passing, while `role-first-green-replay.log` shows the retained missing-source route passing. Both are narrow generated replays, not full law/campaign certificates.

The remaining prose-oracle fixture still contains earlier cap-adjusted/native-spacing machinery; that untouched broader campaign is not certified by this repair. Its outstanding failures must be investigated under its own adopted laws rather than assumed fixed by the shared gutter expression.

## Checklist v1 outcomes

| Requirement | Outcome for this slice |
| --- | --- |
| ORC-001 authority/limits | Existing user-adopted reference spacing, override, evidence and control-label contracts reused. No new public policy/law requested. Finite selected-browser scope preserved. |
| ORC-002 independence | Model uses authored reference dimensions, external exact anchors and unscoped raw cap/ex inputs; new public code evidence is checked, not used to derive its expected value. |
| ORC-003 responsibilities | Law prose now distinguishes measured/missing-source inline code; added label input/model and public observation remain distinct from production. Minor terminology: `caps.body/heading` still names existing ex inputs; source comments now state the distinction. |
| ORC-004 grammar | New missing-source constructed history covers an already legal missing exact source. No filters/axes/bounds removed in the before/after diff. Measured cases remain; unavailable500 controls remain unverified. |
| ORC-005 production path | Instrumented real adapter compiler → packet → real MUI receiving fixture → components/rendered checkpoints; public codeRole is now observed in addition to CSS. Pure reviewer probe is explicitly limited to config/callback output. |
| ORC-006 wrong design/calibration | Retained pre-fix registered law RED and current exact GREEN established. Authored original-defect mutant is defined correctly but its first run timed out. Three added checker calibrations still require a recorded run. **Open.** |
| ORC-007 campaigns | Existing fixed/random budgets/seeds unchanged in supplied oracle diff. Narrow replay receipts are not whole fixed/random campaign evidence. |
| ORC-008 state minimality | No state machine introduced. New missing-source state distinguishes ready exact measurement from unverified fallback by public status/provenance and physical sizing. |
| ORC-009 vocabulary | Source/code face, ready/unverified, missing evidence and native role terms match production. Cap-label versus ex-block split is explicitly stated. |
| ORC-010 fidelity/cleanup | Existing receiving driver separates setup/runtime failures from rendered comparison. Original-defect timeout is preserved separately and is not counted as a kill. No cleanup/path changes in this slice. |
| ORC-011 second formulation | Existing code-rendering model independently supports missing-source fallback; ordinary native cap/ex probes distinguish host trim floors. No additional shared semantic fault identified by this review. |
| ORC-012 review evidence | Before copies independently match recorded hashes; exact source/evidence receipts saved in `current-red-repair/review-integration-source-sha256.json`. Acceptance/remaining uncertainty retained here; versioned archival still required for a fully audited repair claim. |
| ORC-013 boundary witness | Known nonunit-normalization Work Sans history distinguishes reference gutter from physical-em gutter; explicit-zero contract preserved. Full variant/cascade coverage is not claimed by the selected replay. |
| ORC-014 host handoff | Actual configured Chrome receiving supplies native MUI geometry in retained RED/GREEN. No new Firefox, other OS, fallback/loading or critical-CSS compatibility result is claimed. |
| ORC-015 reach | `missing-code-source` is declared and constructed with Instrument Serif700; retained generated GREEN reports it twice. Full declared reach remains for the complete campaign; exact calibration/constructed evidence requested above. |
| ORC-016 law-only files | New regressions/guards are histories/calibrations inside the existing registered property. No standalone unit test added to an oracle file. Reviewer pure config probe lives outside oracle source and is not credited as a registered kill. |

Source fingerprints: MUI current SHA256 `b11727b150444f335f4e34548ab1b3f5d1ae530afa71263511795cb7c66480d7`; before SHA256 `7fcb1f7be24e49bac0abb0a02418337460681063211051474b0264fbb6c27853`. The full hashes for changed fixture/oracle/production and evidence are in the adjacent source receipt. The supplied before files all match their original `before-sha256.json` rows.

## Follow-up — 2026-11-24, bounded calibration receipt

`repair-calibrations.json` completes with9 passed/3 failed. The missing-source constructed history passes with fixed and random campaigns and determinism, and all three missing-source status/missing/size calibrations pass. This **closes evidence finding2 for missing-source code** above.

The same receipt reveals a new, separate enforcement finding: all three newly added `control label/portalLabel/menuLabel loses capital floor` calibrations survive; the framework explicitly reports “but the check passed it.” Keep this finding open under ORC-006/013. The new cap-floor constructed history itself passes fixed/random/determinism, but its Epilogue margin above the reference floor is too close to the unchanged0.1px allowance to guarantee rejection of the chosen corruption (`actual body.height - actual body.lineHeight`). Actual body rounding means this corruption is not identical to the old independent ex-model prediction. The parent has been informed; no tolerance or expectation should be relaxed.

The smallest general repair is a constructed lawful cap-floor history with a substantial independent cap-versus-profile distinction, checking the same label, portal label and menu label paths. A pure independent scan of the existing manifest measurements with the oracle's algebra predicts, at base16/profile.above1/bleed0, normalized cap exceeding the Inter reference cap by approximately2.264px for Oswald400,2.178px for Josefin Sans400 and1.530px for Bodoni Moda400. Josefin Sans also has exact500 control evidence. Such a witness should provide a clear boundary for the same corruptions without changing the adopted domain or0.1px tolerance; the actual bounded calibration must still demonstrate the rejection.

The source now additionally declares `cap-floor-label`, constructs `cap floor on control labels` with the retained Epilogue settings and portal enabled via `witness`, derives cap dominance independently from external anchors, and binds the three new calibrations. This follow-up reviewed that addition; it introduces no production delta. The original-defect source-mutant rerun in `mui-gutter-retained-gap/` is still pending at this inspection, so finding1 remains open.

## Final addendum — 2026-11-24: bounded review findings closed

I rechecked the final receipts without running browsers, builds or campaigns.

- **Original-defect mutant evidence finding1 closed.** `mui-gutter-retained-gap/results.json`, run `37a71dc6ad0e`, reports a passing selected baseline and authored `mui-gutter-physical-em` **killed** by the registered `integration-reference-composition > random seed: native composition work-sans` route, law `native reference composition`. The exact seed/path/property/unit are retained in `mui-gutter-retained-request.json`. The run records0 gaps,0 nondeterminism,0 cuts, and no timeout/setup/runtime kill substitution. The earlier timeout receipt remains a timeout and is not reclassified.
- **Missing-source calibration finding2 remains closed.** The final v2 receipt repeats its fixed/random constructed history, three intended calibration rejections and determinism, all passing.
- **Cap-floor calibration-survival finding closed.** The parent replaced the marginal constructed Epilogue example with Josefin Sans400/base16, within the existing legal bounds, preserving portal:true and all existing histories, budgets and tolerances. Its independently predicted normalized cap exceeds the reference profile floor by approximately2.178px. `repair-calibrations-v2.json` records all three label/portalLabel/menuLabel wrong ex-block reserve calibrations rejected by the intended law, and the constructed cap-floor history passes fixed/random campaigns and determinism. This adds a robust distinguishing witness; it does not discard the retained Epilogue failure or increase tolerance.

The final calibration receipt has **12 passed,0 failed**, one receiving file, no file-level error and1073 unselected tests. Those12 comprise fixed/random/determinism for each of the two constructed histories and all six calibrations. The new label-cap probes and public code evidence remain unchanged. The production MUI source still hashes to `b11727b150444f335f4e34548ab1b3f5d1ae530afa71263511795cb7c66480d7`.

`current-red-repair/review-integration-final-source-sha256.json` records the final frozen source hashes and final evidence hashes. The added `integration.tsconfig.json` include supplies the existing `demo-editor-stage.ts` ambient window declarations to the focus fixture's typecheck; it changes no runtime law or behavior.

This closes the identified findings for this bounded implementation/fixture repair. The full original multi-file integration campaign is running separately; this review does not pre-judge it, certify other remaining failures, or add Firefox/cross-OS/font-loading coverage. Versioned evidence archival remains required before a fully audited release/repair claim.
