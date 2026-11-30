# CSS gate follow-up review

Reviewer `/root/review_css_gate`, 2026-11-23. Follow-up to `review-css-gate.md`; original record is preserved. Reviewed the parent's updated dirty working tree, not a new committed revision. Scope is the lint infrastructure changes for C3–C5, calibration safety and the release hook. No production, oracle, study or repository files were edited by this reviewer.

## Result and independent run

Ran `node scripts/check-css-compat.mjs --out <chat-work>/review-css-gate-followup-run` against the existing build. It completed with **23 stylesheets, 2,374 findings, exit 1**, matching the parent's `css-complete-red` report. Full output is in `review-css-gate-followup-run.log`; CSS/report in `review-css-gate-followup-run/`.

C3, C4 and C5 are repaired for their stated detection/emission defects. Production remains incompatible with the declared floors, and the gate correctly blocks it. One small calibration-classification issue remains below; it does not turn the current actual-CSS run green.

## Dispositions

### C3 — Actual font-source artifact coverage and descriptor rules: confirmed repaired

The checker now calls the built public `compileFontSource` entry on exact real font bytes and fontkit-derived lowercase-x evidence, producing `core-source.css` and `core-source-metrics.css`. The report records one descriptor warning for the first and four for the second.

Independently linted each descriptor in isolation for every host. Core/Radix/Base UI/shadcn reject `size-adjust`; MUI accepts it because its floor starts at Safari 17. All five targets reject ascent/descent/line-gap overrides. Every probe had zero `invalidOptionWarnings`. This is the intended distinction established by the source data in the original review.

This repairs the gate's false pass; it does not repair the underlying compiler artifact's support boundary. That artifact is now visibly RED rather than silently portable.

### C4 — Exact-face plus normal-reference emissions: confirmed repaired for the added fixture

`measured-normal` supplies real Work Sans and Source Code Pro normal 400/700 anchors plus an explicitly labeled synthetic Inter normal-leading snapshot. The checker asserts exact evidence was selected, the normal reference is used, and each adapter is ready. This is appropriately described as an emission fixture, not browser measurement evidence.

All five measured stylesheets were emitted: core, Radix, Base UI, shadcn and MUI. I inspected each artifact. Each contains Work Sans and Source Code Pro family names, the supplied normal body line height **23.125px**, and the exact face ratio **0.7205859375**. Independently recomputing from fontkit yields Work Sans capHeight660, xHeight500, UPEM1000; `(660 / 500) * (1118 / 2048)` is that ratio. Thus these are measured-path emissions, not merely filenames or renamed unmeasured output.

The finite fixture does not claim every weight/style/conditional MUI ownerState branch. Missing italic evidence remains a distinct state, not proof of a measured italic path.

### C5 — Harmless uppercase resets: confirmed repaired

Native case-insensitive RegExp values and the value-aware plugin exemption now accept `font-size-adjust:NONE`, `text-box:NORMAL`, `text-box-trim:NONE` and `text-box-edge:AUTO` across all five targets, with zero warnings and zero invalid-option warnings. Active `font-size-adjust:ex-height\n .5` and `text-box:trim-both\n ex alphabetic` still produce the intended value-disallowed warnings on all targets. C1 remains repaired.

### Invalid configuration/unknown rules: confirmed rejected

Extracted the actual `checkCss` helper in memory and supplied deliberate wrong configurations, without editing the file. A malformed `property-disallowed-list:123` fails with `Invalid lint configuration`; an unknown rule fails with `Unknown lint rule`. Portable valid CSS is accepted. The Can I Use plugin control still explicitly requires that plugin's rule identifier, so an unrelated generic warning cannot satisfy that particular control.

## C6 — Syntax errors can currently masquerade as a negative feature control

Smallest witness: the actual `checkCss('a{color:red')` returns rather than throwing. Stylelint represents this as `warnings:[{rule:'CssSyntaxError',text:'Unclosed block (CssSyntaxError)'}]`, while `parseErrors` is empty. The helper checks `parseErrors`, invalid options and unknown rules, then generic feature controls accept any remaining warning.

This means a future accidentally malformed negative-control sample could pass on a syntax warning instead of detecting its intended feature. It does **not** make malformed emitted CSS pass the final gate: emitted warnings are findings and still cause exit1. Current LF/CRLF calibration variants were evaluated independently and contain actual newlines; their validity is not in doubt.

Repair: explicitly reject `warning.rule === 'CssSyntaxError'` in `checkCss`, or require each feature control to receive its designated feature rule. Preserve the distinction between setup/parsing failures and compatibility detection. Parent was notified with the run witness.

## Release hook

`prepublishOnly` is now `pnpm run lint:css`; `lint:css` builds and runs this checker. Ordinary script-enabled npm/pnpm publication therefore rebuilds before checking and is stopped by the current nonzero compatibility result. I did not invoke publication or a simultaneous rebuild. Explicit script bypass and packaging-only workflows are outside that ordinary hook guarantee; this is not an immutable registry-side policy.

No scope expansion or additional production work is proposed by this follow-up. The original review's strict-enhancement and bounded-host-coverage limits still apply.
