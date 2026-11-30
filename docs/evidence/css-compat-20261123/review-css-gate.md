# CSS compatibility gate review

Independent reviewer: `/root/review_css_gate`, 2026-11-23. Reviewed dirty working-tree infrastructure in `/Users/kyle.mathews/programs/typography-next` on base `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`. Parent was editing the gate during review; statuses below distinguish original findings from rechecked repairs. No production, oracle, font asset or frozen study files were edited by this reviewer.

Read the pinned `oracles-review` skill, glossary and checklist in full after handoff. This is a development lint gate, not an `oracleProperty`, rendering oracle, oracle repair or bug-class closure audit. ORC-001/002/005/006 motivate the authority, independently reconstructed observations, real emission paths and negative controls reviewed here; the framework-specific law/history/reach/mutant requirements do not apply to this bounded infrastructure review. No actual oracle campaign was run directly or indirectly.

## Result

The gate correctly remains RED on current production. The latest full run completed with 16 emitted stylesheets and 1,852 findings, exit 1. Artifacts: `review-css-gate-current/report.json` and neighboring CSS files. The prior fixture emitted 1,612 findings. Expanding MUI lazy component coverage exposed 240 additional findings. This count is lint output, not a count of distinct production bugs; partial-support warnings need contextual assessment.

Do not publish on the strength of this gate alone while the open emission/support holes below remain.

## Findings

### C1 — Active multiline values escaped the supplemental guard (repaired and rechecked)

Claim challenged: every active `font-size-adjust` and `text-box` dependency is rejected at the core floor. Authority: adopted critical-CSS compatibility goal; the Can I Use plugin intentionally ignores `font-size-adjust`, leaving the supplemental rule responsible.

Smallest legal witnesses were `font-size-adjust:ex-height\n .5` and `text-box:trim-both\n ex alphabetic`. The original regex used `.` without dotAll and returned zero warnings for both, while equivalent single-line forms were rejected. This was run against Stylelint, not inferred.

The parent replaced `.` with `[\s\S]` and added whitespace formatting controls. Rerunning both witnesses now produces `declaration-property-value-disallowed-list` warnings. The original defect was a formatting dimension absent from calibrations.

### C2 — MUI SSR omitted owned lazy component overrides (repaired and rechecked)

Claim challenged: the generated MUI Emotion stylesheet covers adapter-owned component overrides. Authority: real emitted-CSS coverage stated by the script.

I independently inserted in-memory sentinel custom properties into each override in turn. `MuiButton.root` and `MuiInputBase.root` were materialized; `MuiSelect.select`, `MuiDialog.root` and `MuiMenu.root` were absent. Unsupported CSS placed exclusively in those lazy paths could pass.

The parent added non-native Select and open, non-portalled Dialog/Menu receivers plus emission markers. The latest full run passed all three marker assertions and linted their styles. This confirms the original three missing paths; it is not a blanket claim about every MUI component or conditional ownerState branch.

### C3 — Public build-time font-source output is omitted, and its descriptors falsely pass (open)

Claim challenged: the gate checks portable generated typography CSS at the declared browser floor. Authority: public `./typography/build` export, `docs/font-sources.md`, and the core Safari 16.4 target.

The checker never calls `compileFontSource`. More importantly, simply adding that call would not suffice: the current rules produce zero warnings for `@font-face` using `size-adjust`, `ascent-override`, `descent-override` and `line-gap-override`.

Actual API witness: parsed `prototype/dist/assets/work-sans-400-normal.woff2` with Capsize unpack's fontkit dependency; hashed the exact bytes; used the actual lowercase-x outline measurement. `compileFontSource` returned ready with scale **1.091796875**. Linting its unmodified CSS at the core floor returned zero warnings. An exact Inter source with supported API descriptor inputs 90/20/0 also returned ready and no warnings.

[MDN browser-compat-data](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/font-face.json) records Safari 17 for `size-adjust`, while the three metric overrides remain Safari preview. Thus the former is outside the core 16.4 floor, and the latter cannot underpin stable Safari geometry. These are distinct from the `font-size-adjust` property.

Repair: include actual public compiler artifacts and descriptor-specific negative controls. Give optional compiler output an explicit support boundary or portable implementation/fallback; do not silently raise the core floor or assume the property-level plugin covers descriptors.

### C4 — Measured and normal-leading emission branches are not exercised (open coverage limit)

Claim challenged: generated stylesheet checks cover legal measured theme emissions. Authority: public `Typography(options, {fonts, reference})` API and its explicit normal line-height mode.

All three checker recipes call `new Typography(recipe.options)` without either context input; all use numeric leading. This does not exercise paths selected by exact face evidence or an Inter-reference line-height snapshot. Read from source at checker recipe construction and loop; no production mutation was required to establish the absent input dimension.

Repair: add a compact exact measured-face fixture and an explicit `normal` reference snapshot, including fractional/native sizes relevant to adapters. Assert those paths are materialized. Do not cite this bounded checker as an exhaustive CSS-emission proof in the meantime.

### C5 — Harmless uppercase resets falsely fail (minor, open)

`font-size-adjust:none` passes, but the CSS-equivalent `font-size-adjust:NONE` is rejected. `text-box:normal` passes while `text-box:NORMAL` is rejected. The supplementary regex is case-sensitive. I verified that native RegExp config values with the `i` flag work in Stylelint without invalid-option warnings, accepting uppercase resets while rejecting multiline active values. A value-aware parser would also work.

Separately, the upstream plugin still flags every `text-box-trim` reset, including `none`; only `font-size-adjust` has its reset-level plugin exemption. Decide whether harmless resets should be allowed consistently. This is a false-positive issue, not a portability false pass.

## Policy and limits

- Browser floor numbers match the cited [Base UI v1.8 snapshot](https://github.com/mui/base-ui/blob/v1.8.0/.browserslistrc), [MUI support page](https://mui.com/material-ui/getting-started/supported-platforms/) and [Tailwind 4 compatibility page](https://tailwindcss.com/docs/compatibility). Radix is honestly assigned the project's core floor rather than an invented numeric upstream promise. Core borrowing Base UI's floor is project policy. The Base UI snapshot also lists Android Chrome/Firefox; those targets are absent here, so do not claim all mobile engines are independently checked.
- `@supports` does not make active unsupported declarations acceptable to this gate: a portable fallback followed by guarded `text-box` is rejected. That is a defensible strict initial gate, but it does not implement the eventual policy of admitting enhancements with tested fallback. A blanket `@supports` exemption would be insufficient.
- Custom-property `cap`/`lh` units and uppercase `@SCOPE` were rejected in independent probes. The real plugin's subgrid control also rejects; portable ordinary font size, line height, flex and gap calibration passes.
- Escaped property names such as `font-\73ize-adjust:ex-height .5` pass the current parser/rule combination. Current producers use literal property names, so this is a detector limit rather than a demonstrated current emission bug. This gate is a development compatibility check, not a general CSS sanitizer.
- `prepublishOnly` currently only builds; it does not run `lint:css`. Publication workflow must invoke the compatibility gate deliberately or wire it into the release command.
- No installation workaround was needed for Stylelint 16.26.1 / plugin 8.1.2. Existing pnpm changes were preserved.

## Suggested next verification

After repairs, rerun the gate through all ordinary and measured paths; separately exercise the declared browser floor or a documented support-data surrogate for optional font-source descriptors. Preserve this run's RED artifacts. CSS compatibility is necessary but does not prove normalization, nested scopes, native-input paint, portal inheritance or margin precedence; those remain the responsibility of the accepted rendering/integration oracles.
