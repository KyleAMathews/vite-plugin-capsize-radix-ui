# Independent review — utility input leading repair

Reviewed 2026-11-24 by `/root/platform_runner_review` under installed `oracles-review`/checklist v1. Scope: `utility-leading-repair/design.md`, before/current utility fixture and role oracle, the targeted receipt and two exact isolated default-reporter controls. No working-repository edits or broad campaign duplication.

**Final bounded verdict:** the input-leading distinction follows the adopted reference-frame/raw-CSS laws, and the confirmed prose-profile guard regression is repaired. Final utility receiving passes44/44, including all six leading controls and both prose-status controls; neighboring tracked-control receiving passes20/20. The diagnosed findings below are closed by the final addendum. Broader utility/native-browser campaigns and other OS/engine coverage remain separate.

## Input leading implementation

The fixture adds two public CSS observations at the actual input boundary: raw computed `line-height` and the resolved role-local `--type-code-source-line-height` output. The existing parsed line, exact source/size/weight, actual frame rectangle and editing observations remain.

The model's expected leading is still independently authored from the native role. For a nonraw input, the checker compares the emitted reference-leading output to that expectation, and accepts either internal `normal` or a numeric internal leading equal to the same expectation. It does not hard-code `normal` as the only allowed implementation. A token alone cannot excuse an incorrect numeric editor override.

For raw control overrides, the existing physical font-size and actual numeric line-height path remains authoritative; the new library reference token is not substituted. Missing/ready source evidence and other role/width/geometry assertions remain active. No production CSS, native frame, public setting, numerical model, tolerance, budget or domain changed in these two files.

This addresses the previously demonstrated input mismatch: original current/before/restored observers all parsed internal `normal` to NaN/null even though reference leading15.4px and actual native frame31.5px were correct. The new observations provide the right distinction; they are outputs checked against the model, not outputs used to derive expected results.

The three new bound corruption types (reference-leading, wrong numeric editor-leading, physical override-leading) are correctly tied to measured or explicit-override constructed histories in each host. Their successful execution is still required; current clean-run failures prevent crediting them.

## Targeted receiving result

`utility-leading-repair/targeted-results.json` has10 passed/26 failed and628 unselected tests. Twenty generated role histories fail; all six calibration attempts report **selected clean run failed**, not a surviving wrong observation or an intended kill. The passing tests are determinism checks, which do not turn the failing role comparisons green.

The minimized counterexample changes from the earlier `portalInside:false` input failure to `portalInside:true`. JSON reporter output again lacks the nested law cause, so I ran the exact retained replay with the default reporter in the already separate reviewer snapshot, temporarily copying only the two new utility files and restoring them afterward.

Exact registered route: `semantic-utility-role-fidelity`, `random seed: native-sized emphasis`, seed20261123, path`0:0:0:0:0:0:0:0:0:0:0:0:1`. Plan: Inter body/heading400,14px reference size, ratio1.5, leading1.1, compact profile, width767, no explicit options/raw overrides/updates/outer-last, numeric reference and **portalInside:true**.

## Confirmed regression: native prose ligature context rejected

The actual inner violation is now a **body** source measurement, not input leading or profile/frame geometry:

```text
checkpoint mounted / law role fidelity
body: size14, line15.4, familyinter, weight400
measurement.status: failed
reason: Unsupported source shaping context
text: Agypqj
advance: 6824 / policy advances
context: tracking0, kerningnormal, featuresnormal,
         ligatures "common-ligatures contextual", variationsnormal,
         stretch100%, wordSpacing0px
```

The exact resource is Inter400`sha256:8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`. Actual run/ordinary widths both46.65625px; requested size and line-height are correct. The new helper only accepts the literal ligature value`normal`, so it declines this otherwise normal native prose profile.

The declaration originates in **existing engine CSS**, `src/typography/prose-styles.ts`: `.type-prose` sets `font-kerning: normal` and `font-variant-ligatures: common-ligatures contextual`. With `portalInside:true`, the fixture places the prose class on body around a marked portal. This is an already legal composition context, not an arbitrary unsupported user override or a reason to filter that history.

I then reran the **same new utility-leading check and current source-anchor tables**, changing only the scratch observer to its pre-shaping version. The exact same portalInside:true route **passes (exit0)**. With the current observer it fails at the body context guard (exit1). This isolates a newly introduced shared measurement regression, previously masked by the old input-line assertion. No product CSS change is needed to explain it.

The earlier twenty-test shaping campaign did not expose this because it received normal ligature serialization, and the old utility checker stopped at the earlier input failure. Thus source-only forwarding compatibility was insufficient as regression evidence. Both exact-case failures and the before-observer control are retained.

## Repair and validation

Recognize the actual effective native prose feature profile from independent CSS/Blink/source-shaping semantics, rather than accepting every nonnormal string. The pinned Blink `SetFontFeatures` source records normal/common/contextual enabling and its nonzero-tracking suppression of liga/clig/calt; low-level explicit features and `optimizeSpeed`/other unsupported contexts remain distinct. That source is explanatory and not an exact source-to-installed-binary identity certificate.

Retain `portalInside:true` as an actual receiving witness for the engine's existing prose declaration. Require the accepted profile to select the correct source table under zero/nonzero tracking and supported kerning. Preserve fail-closed behavior for genuinely unsupported feature/variation contexts, exact resource/missing evidence and the original wrong-denominator fault. No new user sizing law or arbitrary feature-control API is implied.

After that repair, rerun the clean utility histories and all six leading corruptions. A clean failure does not calibrate rejection. Further failures may appear after this guard; do not infer that all26 failures are resolved from the one passing before-observer control.

## Evidence and preservation

- `utility-leading-repair/review-new-failure.{cjs,log,json}`: exact new checker/current observer failure; scratch source restored.
- `review-before-observer-control.{cjs,log,json}`: same new checker/current anchor catalog with only old observer; selected route passes and scratch files restore.
- The initial before-control receipt mistakenly fingerprinted the working observer rather than the explicitly written old observer. Its original generated receipt is preserved as `review-before-observer-control-initial-receipt.json`; corrected receipt identifies old observer hash`562c9af0116aaacf20dfe7632839e12a4baf81c06e0ad67094bf7bc2dfe212a9` and explains the correction. The write branch, receiving log and selected case were unchanged.
- The separate reviewer snapshot `/private/tmp/typography-utility-review-HjgXvl/source` rehashes all691 source inputs clean after both controls. The original retained source-fault snapshot was untouched.

No production implementation bug, clipping result, input baseline/paint proof, cross-OS compatibility result, full utility campaign success or automatic external-build mutation closure is claimed. Under ORC-006/012 this slice's acceptance remains open until real clean receiving/calibration succeeds; under ORC-004/005/014 the actual prose context must be modeled instead of excluded.

## Final addendum — 2026-11-24: bounded findings closed

I inspected the final helper/checker and the actual44/44 utility and20/20 neighboring control results, without repeating a browser campaign. Both results have no file-level failure; unselected tests remain uncredited.

The observer now accepts the existing engine-prose serialization`common-ligatures contextual` alongside`normal` only under ordinary auto/optimizeLegibility/geometricPrecision rendering. It copies **and records** `text-rendering`, and rejects optimizeSpeed rather than silently using the ordinary profile. The native control checker validates the same accepted profile. Tracking and kerning still choose the same independently source-shaped tables; no default advances, appearance values, sizing model, production CSS, tolerances or history budgets changed.

This mapping follows the independently retained Blink source: `default_is_off` is specific to optimizeSpeed; default/common contextual states leave liga/clig/calt enabled under the accepted ordinary modes, while nonzero letter spacing suppresses those optional features in either accepted ligature serialization. Kerning-none remains a separate flag/profile. Arbitrary explicit low-level features, other ligature forms and variation contexts remain visibly unsupported. The pinned source hash was reverified; this is not a claim that it cryptographically identifies the installed browser binary.

`utility-leading-repair/targeted-v2-results.json` passes44 tests: six relevant constructed histories under fixed/random/determinism in each host (36), plus the three leading corruptions and supported-prose false-failure corruption in each host (8). Thus the previously blocked six leading calibrations now reject their wrong observations after clean receiving passes. Actual portal-in-descendant-prose, raw physical overrides, measured/missing native faces, updates and both semantic/shadcn receivers are retained. `shaping-repair/prose-compatible-targeted.json` separately passes20 tracked native-control tests/calibrations, preserving the normal-context neighbor and exact receiver-key checks.

A review-local controlled DOM/style probe, `shaping-repair/review-observer-prose-context.{cjs,json}`, verifies all four source policies across the two accepted ligature serializations and ordinary rendering modes, plus rejection of optimizeSpeed and previously unsupported contexts. It also checks the copied-style probe receives both text-rendering and font-variant-ligatures. It has37 controlled cases (28 accepted/9 rejected); those supplied style/width premises are not promoted into real-browser coverage. The actual44/20 receiving runs supply the tested host witnesses.

`utility-leading-repair/review-final-source-freeze.json` records all392 source/config inputs stable across this independent review interval and hashes both final targeted receipts. Compared with the earlier frozen1735-test interval, exactly four oracle/helper files differ: the two utility files, shared source observer and native-control checker. All36 production source files remain byte-identical. This review freeze is **not** retrospectively described as a before/after receipt for the two targeted runs; the older full campaign retains its own source interval, and the broader utility run will use a new final freeze.

The input editor/reference-leading mismatch, own-prose shaping guard regression and corresponding blocked-calibration findings are closed for the stated finite receiving paths. Earlier10/26 failures, old-observer control and historical source-fault records remain preserved. No broader full-utility, universal CSS-feature, native-input paint, cross-OS or automatic mutation-transport closure is implied.

## Broader utility receipt addendum — 2026-11-24

The final broader utility campaign is now complete: **666 passed,0 failed,0 pending**. I checked the actual result and `passed-with-stable-recorded-inputs` receipt without rerunning tests. All392 before/after recorded source/config fingerprints match each other, current files and the final independent review freeze. The archive contains11 repair source files (rather than the10 noted in the handoff); all11 match the run/current bytes. Recorded Chrome executable/product and Node identity endpoints are equal; process exit is0 with no signal. No mismatch was found.

The independently checked receipt is `utility-leading-repair/review-full-utility-receipt.json`, tied by SHA256 to `utility-full-browser-results.json` and `utility-full-browser-receipt.json`. The recorded run interval is2026-11-25T02:11:03.704Z–02:17:49.412Z, using the recorded replay seed20261121 and Chrome158.0.8127.38/macOS arm64. This closes the previously pending broader utility campaign for its recorded finite grammar/source interval. Safari/other OSes, anonymous input paint, CSS size reduction and full dependency/browser-framework identity are not established by it.

Parent path clarification: the eleven files in review-full-utility-receipt.json are the reviewer’s authority/source snapshot, including unchanged model/normalization files. The repository evidence archive source-sha256.json and source/ directory contain ten changed repair files, a different set. Both sets independently match current/run bytes; there is no source or test-result mismatch.
