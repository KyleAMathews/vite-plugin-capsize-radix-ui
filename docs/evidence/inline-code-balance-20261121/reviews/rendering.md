# Inline-code optical balance: independent rendering review

Verdict: no remaining rendering or integration defect found in the inspected slice. This is a bounded sampled review of the 0.92 inline-code policy, not a claim of universal perceptual equality.

## Finding and repair

The initial Firefox failure was an oracle formulation error: multiplying an already rasterized integer pixel height by 0.92 does not predict rasterization at a smaller font size. The original retained history was Manrope400 body, Source Code Pro400, Inter400 heading, base 13.835937023162842 → 14.335937023162842 → 13.835937023162842. The middle scene produced source9 / correctly scaled target7 / code7 rows in Firefox, so abs(code - .92 * source) incorrectly failed at 1.28px. The repaired fixture measures an actual unnormalized source-font span at 92% beside the original and code; code matches the target within the existing 1px allowance. Original source observations remain present.

No history-domain, budget, or tolerance narrowing was needed. Target-preserving corruptions and missing/nonfinite target calibrations should be reviewed as oracle calibration, separately from this ordinary independent probe.

## Independent evidence

- `probe.cjs/json/log`: 270 readings across Chromium, Firefox, WebKit, five source families (Manrope, Inter, Josefin Sans, Lato, Instrument Sans), two code families (Source Code Pro, Space Mono), and nine sizes. Zero target-source/code paint gaps above1px; one failure from the old rounded-scalar expression.
- `phase-probe.cjs/json/log`: 48 readings covering original base ×16 fractional vertical phases ×3 engines; zero target paint gaps.
- `update-phase-probe.cjs/json/log`: 96 readings covering base and base+.5 ×16 phases ×3 engines; zero target gaps, 16 old scalar failures (all Firefox at14.335937023162842). These sets overlap and are not414 unique configurations.
- `fixture-review.test.ts/json/log`: exact retained A/B/A through the updated actual semantic/Radix/MUI fixture, three engines, nine scenes total. Passed with no browser errors. Chromium and WebKit:8/7/7 rows throughout. Firefox:8/7/7,9/7/7,8/7/7. This is an ordinary probe, not registered mutation-kill evidence.
- `demo-probe.cjs/json/log`: actual Journal `baseFontSize` token at16px in six body families ×Radix/MUI,12 readings. Exact-outline independent token-width prediction had max absolute residual0.0542052469px on approximately112–120px tokens. This observed residual is not a new asserted tolerance. Main oracle uses single-x advance checks with its own bound.
- Actual Journal screenshot: `/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/outputs/inline-code-after.png`, Inter16/Radix, DPR2, captured from running demo and visually inspected. The inline token is visibly subordinate to surrounding prose while retaining legibility.

Independent probe predictions use fontkit outlines and fresh FontFaces rather than production sizing helpers. Source inspection confirms the inline multiplier is applied once to the reference input in Typography.codeRole; the raw resolveCodeRole path continues exact matching. Typed source lengths carry size through nested/reduced/emphasized code. pre/codeBlock:true bypasses the optical multiplier and descendants inherit independent block settings.

## Probe chronology and limits

The first actual-demo prediction accidentally assumed18px while the live Journal was16px. Correcting the controlled size to16px removed the discrepancy; this was a probe error, not a product defect. Parent confirmed its separate initial18px gallery was an intentional specimen. The first Vitest scratch config did not discover the outside-root test; setting test.dir fixed setup. Neither setup issue counts as product failure or mutation evidence.

Independent raster probes sampled Latin lowercase x and normal400 faces; broader emphasis, weights, semantic/native role precedence, and generated histories are principally covered by the parent's registered rendering oracle. No claim here covers arbitrary fallback availability, all glyphs/scripts/variation axes, or universal optical equivalence. Parent owns final full matrix and mutation-audit results; this report does not claim those pending outcomes.

## Reviewed file hashes

- `src/typography/typography.ts`: `5411e5727afab26ffb3521b6f1e982b82ff848b47256f70f8220403b2005b2e1`
- `oracles/code-rendering.oracle.test.ts`: `2c54269d891b2c43340c0387f8a1bb44d0e1c7686f915135c48ed4687c50219b`
- `oracles/code-fixture.tsx`: `e85105285933a15befb9225704f55e2fd205fab14726fd1b370e448055105fb2`
- `oracles/code-browser-driver.ts`: `e85b3d94d4aaeb5dabddb3cdbb368f590e5e53767af161d590bcf98ef37148d6`

## Follow-up: missing exact-face default API evidence

Read the revised evidence model/check and the fixed retained missing-default recovery history. The trusted fixture inputs have no DM Serif Display700 exact anchor, so a default codeRole() in that prior family must be unverified with missing[source]. It still has a finite source-independent code fallback geometry; the body-role physical prediction remains checked. The revised evidence helper is independent of production resolution and shared only within the oracle model's default/native evidence predictions. Its simple existence test is appropriate for this exact-valid-anchor domain; ambiguity/invalid records are covered by the separate anchor oracle. The default checker guards the missing array before spreading it, and an explicit malformed-missing calibration exercises rejection.

`missing-face.test.ts/json/log` independently checks public no-argument codeRole() for Inter700 → DM Serif Display700 → Inter700, with ordinary and named-context construction (six calls). All passed: ready → unverified[source] → ready. Missing-source fallback physical size12.16974431818182px and ready Inter physical size12.150642641129036px match independent outline/cap formulas including the0.92 factor. This is a direct API probe, not additional browser/raster or mutation evidence. No need to repeat unaffected270/48/96 paint probes or screenshot.

Follow-up oracle SHA256: `50aa6c2901da1e6b58c8f1be851f632c4e5bec63a3b2a62a2ea5276e472d21c4`. Production source/fixture/driver hashes remain as listed above.
