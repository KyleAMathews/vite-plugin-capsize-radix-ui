# Responsive MUI native ownership repair

Final result: native control contrast and InputLabel leading are repaired across responsive breakpoints while authored body/header colors and leading remain responsive. Final receiver33/33, CSSOM controls2/2, normalization170/170, selected native inheritance3/3, types/lint, and selected source faults4/4 all pass. The independent review findings are closed; production remains at its reviewed hashes.

This isolated slice repairs an existing integration-law failure in `src/typography/mui.ts`. No canonical source file, dependency package source, install, commit, push or publication was changed. Vitest's initial default results cache wrote node_modules/.vite/vitest/.../results.json through the dependency symlink; later receiver and nested-build runs explicitly use this copy's .scratch-vite cache directories. The shared generated cache was not reverted because other agents may use it. Package/documentation contents behind the `docs`, `node_modules`, `prototype` and example dependency symlinks were read-only inputs; the generated cache exception is recorded above.

## Authority and design

The reused authority is `docs/component-integration-grammar.md` lines45–78: native controls own contrast and decoration, InputBase explicitly receives authored body leading, and InputLabel retains native leading. Responsive body/header colors and reference leading, native source normalization and same-element requests retain their existing laws. No law or history was weakened.

Authored role colors now live in `@layer type-mui-role` inside complete native packets. Native own palette declarations retain priority regardless of whether MUI spreads body1 before or after its native color. Plain Typography, DialogTitle and sx typography role consumers still receive authored colors. Explicit native Typography color and sx color retain priority. CSS-wide keywords and application custom properties remain raw CSS interpreted on the receiving element.

Responsive ordinary line-height binds once to a role-local custom property at the base. Queries update its numeric CSS value without reasserting ordinary line-height after native declarations. Native InputLabel leading remains native; Button/Typography retain authored responsive leading, and InputBase retains its existing explicit body-leading slot. Scalar leading is unchanged. `mui-role-invariants.ts` recognizes nonconditional named CSS layer containers so this representation does not disable existing invariant pruning; conditional/unknown rules remain opaque.

An initial zero-specificity-selector attempt remained RED: Emotion/Stylis emitted `.css-hash:where(.css-hash)` for `:where(&)`, retaining class specificity. The layer avoids serializer-dependent selector tricks and adds no @scope dependence. Full standalone role packets, normalization, source/code fields and size overrides are retained.

## Oracle and evidence

`oracles/mui-responsive-ownership.oracle.test.ts` uses real installed React/MUI in Chromium with imports from this copy's actual TypeScript source. Its browser build captures the active Vitest source graph, including gap instrumentation, rather than a prebuilt dist. The model reads authored recipe inputs. A separate native ThemeProvider receives an independently supplied identical palette/mode and native own slots; no product body color supplies the native expected contrast.

Eight bounded histories cover mounted CSS and options-only ThemeProviders, default inherit and changing authored colors, light/dark custom palettes, text/outlined/contained Buttons in primary/secondary and small/medium/large sizes, InputBase/TextField/InputLabel, body/header Typography, semantic body/header, DialogTitle, Box sx typography, explicit Typography color and same-element sx. Each history visits639/640/641/959/960/961px, returns, and repeats after recipe revision0→1→0 with unchanged fixture source packets on a pure resize; native nodes and generated CSSOM are recorded as diagnostics. One changing mounted history records nested distinct themes with inherit, initial, unset, var(--app-color), and mixed responsive CSS-wide requests against direct native CSS references. The first22-test GREEN only recorded DialogTitle, Box, color-prop and nested edge observations without checking them. Independent review caught that omission. It is preserved under evidence/pre-strengthening-\* and does not establish those promises. The strengthened registered checker now judges each observation group against authored inputs or native references, checks all five edge observations are present, and binds a wrong-trace calibration to each added group/field. Its result is recorded below.

- Unchanged-source RED: `baseline-red-expanded.log`,18 failed/4 passed of22. Native contrast fails already at639px because FormLabel applies its native color before spreading body1. Example: actual inherited rgb(9,17,25), independent palette secondary text rgb(84,110,122). Authored same-element sx also fails once role media packets reassert ordinary properties. Reach and determinism passed.
- Gap-route unchanged-source RED: `.scratch-vite/mui-ownership-red-focused/summary.md` and `gap-red-focused.log`. With no mutant active, native contrast rejects the same639px label. The selected generated mutant is correctly blocked by the baseline failure; that provisional gap is not a mutant survivor or kill.
- First source attempt: `first-attempt-red.log` records the Emotion specificity failure described above.
- Pre-strengthening layered source GREEN: `layer-green.log`,22/22 tests pass. This establishes the checked native controls, body/header roles, semantic roles and sx requests only; it does not establish the then-unchecked DialogTitle/Box/color-prop/nested observations. Per property: mounted4, options4, inherit4, changing4, light4, dark4, threshold-returns8, recipe-updates8. Both calibrated wrong traces and determinism checks pass.
- Neighbor normalization: `normalization-neighbor.log`,170/170 tests pass.
- Selected existing native-inheritance neighbors: `native-inheritance-neighbor.log`,3/3 selected laws pass (200 unselected): inherited native role, automatic code match and authored outer leading, CSR viewport, exact source-code-pro, nested depth3, all retained width/update checkpoints.
- Production TypeScript, receiver TypeScript and changed-file ESLint pass: `production-types.log`, `receiver-types.log`, `lint-green.log`.

The first fixture execution failed because jsxDEV was paired with production React; `baseline-setup-failure.log` records that setup failure, not RED. Setting esbuild jsxDev:false fixed it. Native transitions were disabled for deterministic computed-style checkpoints, and unclaimed nonnumeric wrapper leading is represented as0. The isolated copy omitted the canonical .prettierrc; a local identical copy restores the repository's formatter configuration. That setup file does not need promotion.

## Selected fault check

The four exact authored faults in `oracles/mutants/mui-responsive-ownership/faults.json` separate original scalar flat role color, original unlayered query color, original query leading and an adjacent wrong repair retaining stale authored responsive color. The focused gap command uses only the options-changing-light registered route for both laws; the complete direct receiver remains broader. The first selected campaign was interrupted during its incomplete-checker baseline after independent review; it establishes no mutant result. It is preserved as `evidence/pre-strengthening-interrupted-gaps.log`. The completed final selected run uses the strengthened CSSOM-aware checker and is recorded below.

## Limits

This is bounded receiving evidence, not a claim about arbitrary external CSS, other component libraries, unsupported typography values, every native state, mixed-inline rounding or all MUI components. The full direct receiver currently uses Chromium; cross-engine checks and the complete generated mutant space are outside this slice. Named CSS layers are supported inside the repository's declared browser floors and introduce no @scope reliance. Returned native style objects change representation: authored color is nested in a CSS layer, and responsive lineHeight is a CSS var expression with its full value in the same packet. Scalar leading remains unchanged; the tested complete native CSS consumers retain their behavior. Extracting isolated fields from a role is not established by these receiving histories.

No design-grammar trigger applied at initial design: two reused promises, no changed existing model, and no gap search with three survivors in a function. Selected fault evidence and final-source recheck will be recorded below before handoff.

## Strengthened receiver result

Independent review identified the missing checks described above. After explicit checks and bound calibrations were added with production held unchanged, `strengthened-green.log` passes32/32. All five nested color groups, DialogTitle color and h6 leading, Box body color/leading and explicit Typography secondary color are now judged. The native color prop uses the separate native secondary Button color reference, while DialogTitle and Box use authored role equations. The nested CSS-wide checks use direct raw-CSS references and require all five observations to exist. All12 wrong-trace calibrations and both determinism checks pass. Types and lint pass after this strengthening.

## CSSOM review repair

Independent review found that the old textContent-only receipt missed Emotion insertRule changes. `reviews/REVIEW.md` records the actual4→5-rule witness. Parent clarification distinguishes stable fixture inputs from freely changing native output representation. The fixture now records ordered CSSOM rule text and owner/sheet identities for every accessible document/adopted stylesheet, stores full snapshots by SHA-256 under `.scratch-vite/mui-responsive-ownership/cssom`, and records per-frame digests/counts/identities. Only explicitly marked fixture input sheets, raw cached role/semantic packets and independent native palette input determine the stability premise. Native Emotion output and node identity are diagnostics; their representation does not reject production.

`cssom-controls.log` passes2/2 actual insertRule observation controls: input-sheet insertion is detected as a changed fixture premise; output-only Emotion insertion changes the CSSOM diagnostic and remains an allowed experiment. These are observation controls, not product mutant kills. The registered corrupted-input calibration also passes. `cssom-green.log` passes33/33 on the final checker, including all13 bound calibrations and both determinism tests. All eight histories still enter every declared axis. Production stayed at the independent review's pinned hashes throughout these oracle-only repairs.

The driver now checks bridge client/server errors in finally, including early exits, and records transport failures separately from semantic law failures. Review evaluation and its append-only ledger are in `evidence/review-evaluation/`. The source-only patch is `evidence/production.patch`; exact final file hashes are in `evidence/final-source-sha256.json`.

## Final selected source-fault results

Run `ec91633154a8`, retained in `evidence/selected-gap-summary.md` and `evidence/selected-gap-results.json`: **4 authored mutants,4 killed,0 gaps,0 crashed production,0 unowned warnings**. Both selected unmutated law routes passed twice with0 nondeterminism. The final checker, model, histories and driver are the same ones used by the33-test GREEN. The gap command instruments `src/typography/mui.ts`, the actual source target of every selected fault; the pruner helper's complete generated mutant space is not claimed.

| Exact source fault           | First rejection                                    |
| ---------------------------- | -------------------------------------------------- |
| original-flat-role-color     | native contrast: label color at639px               |
| original-query-color-order   | native contrast: primary text Button color at640px |
| original-query-leading-order | native leading: label ratio after the breakpoint   |
| stale-responsive-role-color  | authored typography: body color at640px            |

The earlier `final-gaps.log` two-source run hit the instrumented baseline's120s case budget and blocked all4 faults. It is a setup/runtime-budget result, not RED, a kill or a semantic survivor. Limiting instrumentation to the selected faults' actual mui.ts target completed normally; the two baseline passes took193.8s/207.7s in total and the four-mutant phase took11.4s.

Four direct exact-source overlay replays independently produced the same intended registered OracleViolation results in6.9–8.3s each. `evidence/review-evaluation/manual-source-fault.vitest.config.ts` is their reproducible applicator; the checker and driver never read the fault id. `evidence/manual-source-load-receipts.json` records the reviewed disk SHA and actual patched query-source SHA loaded into the browser build. These direct replays are additional evidence and are separate from the scored gap result.

Final CSSOM insertion controls pass2/2 again with the finalized driver (`cssom-controls-final.log`). All26 retained full CSSOM receipt files match their SHA-256 filenames. Production TypeScript, receiver/control/replay-tool TypeScript and all changed-file ESLint checks pass with empty logs. Source hashes remain exactly those in the independent review. No required work remains in this isolated implementation slice; the parent owns final promotion.
