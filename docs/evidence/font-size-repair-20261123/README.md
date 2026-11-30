# Core physical font-size repair — 2026-11-23

First production slice on dirty HEAD f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856, Oracles pin6d05f05. Current exact sources and evidence are hashed in SHA256SUMS.json. No source-font, study, calibration or perceptual formula changed. prototype:prepare was never run.

## Result and remaining boundary

The public standalone createTextStyle/createThemeTextStyle path now uses ordinary physical font-size with font-size-adjust:none. Exact measured lowercase outlines determine physical size; authored Inter-reference size still determines line height and exterior profile reserves. Missing/invalid/unusable measurements retain a finite neutral physical-size heuristic, with existing missing evidence inspection retained. No adjacent-face measurement is borrowed. The now-unused internal fontSizeAdjustment helper was removed after GREEN; it was not a package export and had no remaining callers.

This is not completion of the four component adapters. Typography.fontStyle/fontSourceStyle and native adapters still use their prior normalization publication. They must carry explicit reference lengths through roles/native tokens, emphasis, code, controls, portals and scope boundaries. Demo receiving and complete native-input paint protection remain open. The full weighted apparent-size experiment remains frozen and separate.

An existing utility oracle specifically treats raw style.fontSize18.5 as normalized reference18.5. Ordinary physical CSS makes that a literal physical18.5px instead. Minimal SourceSerif example: physical18.5 yields outline x9.102px, versus the Inter-reference10.099609375px. User was asked to resolve this recorded guarantee before its law/model or production receiving behavior changes. Recommended: raw CSS stays physical; theme settings/native component sizes/a typography style helper supply reference sizes. No override history, integration model or expected result has been changed to hide the conflict. This question does not block the completed standalone repair.

## Decisive evidence

| Campaign | Registered result |
|---|---|
| Preproduction RED335432b115fb, prior evidence directory | Original SourceSerif B→A: hot242.25px versus expected218.2642707425958px. Produced before this production edit. |
| Full actual rendering931a9a1fbe01 |671checks pass twice,266.8/272.1seconds,0exact-trace drift. Both visible-size and authored-line-height laws.102actual static resource/weight/style faces,107required face/order states. Each face is constructed at the original pair; five order patterns are separately constructed for SourceSerif. This is not a102×5 exhaustive product.25fixed-seed plus25unseeded random histories per law retained. |
| Original mechanismfc0a47022cdf, repeated after cleanup |19selected checks pass twice,0drift. Restoring nominal size plus old cap adjustment is killed by visible-lowercase law at original B→A. This is a registered semantic kill, not a setup failure or a pure-math rejection. |
| Geometry/theme/premise4cb841123375 |2001checks pass twice (851geometry+1052theme+98premise),0drift; all8generated text-style faults killed,0gaps. Actual profile bounds, line height, clipping reserves and theme composition retained. |
| Final normalized handoff/identity635e6b820b2a |158checks pass twice (60identity+98premise),0drift.77generated faults:38owned faults killed,0gaps;39faults in unchanged integration publication are not owned by this campaign and remain warnings, not kills/closure. |
| Authored premise2eca0447c557 |158checks pass twice,2/2exact-outline/nonfinite-ratio faults killed,0selected gaps. This campaign precedes deletion of the uncalled helper; the judged physical and ratio/selection bodies are unchanged by that deletion. |
| Firefox installed-path selected history checks |49checks pass twice,0drift; selected missing-return fault killed. Original fractional regression, all five SourceSerif order patterns and calibrations. Not full102face Firefox coverage. |
| WebKit selected history checks |49checks pass twice,0drift; selected missing-return fault killed. Same finite selected scope, not Safari or full102face coverage. |
| Build/static verification |Full library tsc, targeted oracle tsc, ESLint on changed production/oracle files, CJS/ESM/declaration build pass. |

Firefox's first attempt used a missing default Playwright executable and was a setup failure; no kill/GREEN is credited to that run. The successful rerun explicitly used installed firefox-1555, the same executable already used by native-input checks. WebKit is Playwright WebKit, not actual Safari. All observations here are macOS; no new OS certification.

## Mutation-driven strengthening

Initial full audits exposed three enforcement gaps, without a new production defect. Final physical-result Infinity and0 were not reached by old cap/x arithmetic controls because those exited at the earlier ratio gate. New generated and constructed controls use cap=x1 with unitsMAX/MIN, respectively. They exercise the final finite and positive guards while keeping the earlier measured ratio finite. Both are rejected when the appropriate guard is deliberately removed.

Omitting adjustment:none previously passed fixtures whose parent also had no adjustment. The pure CSS handoff now has generated/constructed inherited none/cap0.8/ex0.7 contexts. Missing declarations inherit that actual input rather than a fabricated default none. Cap inheritance supplies the independent numerical mismatch; ex inheritance retains the documented missing reported-ex projection premise, not a fabricated outline=reported-ex identity. Existing histories, budgets, bounds, lexical checks and calibrations remain; no tolerance increased.

Independent loaded-font browser review confirms the inheritance receiving premise: emitted reset gives218.265625px under all three parents; removed reset gives218.265625px under none,260.609375px under cap0.8 and310.515625px under ex0.7. These bounded review probes are not registered mutation kills. An alternative cap-compensated physical style passes the pure checker, so the checker does not mandate literal none.

## Review and preservation

Two independent reviewers used the installed oracle-review skill/checklist/glossary for the implementation slice and again for its oracle strengthening. No supported first-slice production defect or outstanding enforcement blocker remains. Reports and executable probes/PNGs/hashes are preserved here. The local append-only evaluation ledger stays in chat scratch, not in this versioned evidence directory.

Reviewers independently rebuilt SourceSerif A=17.142857142857142reference pixels as physical19.02085148083624px and line21.428571428571427px. They exercised invalid/missing measurement boundaries and actual five-order receiving. The original cap mechanism remains mathematically correct but actually fails the browser order history, so algebra alone is not claimed to reject it.

Propagation cautions are retained rather than silently addressed in the standalone model: reference-size versus physical-em geometry; current weight/italic face selection; native medium/input weights; once-only code/sub/sup size; actual native input measurement versus reference placement target; native size/gutter tokens; portals/foreign scopes. A registered reference length expressed in same-node em and then consumed by font-size forms a real CSS dependency cycle; the independent browser probe distinguishes an absolute reference producer. Raw inline-size semantics are a separate user decision as described above.

The observer design review for the next slice requires original-size full-run shaped advance, controlled tracking/casing/kerning, exact resource/face evidence, separate physical/verified-reference/published-nominal fields, and failure distinct from missing evidence. A style-equivalent sidecar does not certify existing-node paint/history or anonymous native input paint. No receiving driver change has yet been made.

## Scope and checklist

The adopted lowercase, finite output, authored leading/profile laws are reused. Design grammar preservation relation, parts, witnesses and alternative forms are in design.md. The real rendering model/history/check remained unchanged except helper ownership; the pure handoff was strengthened after full mutation evidence. All107rendering required states and27final premise states have constructions and passing reach checks. Fixed and random budgets/seeds remain unchanged. Full mutation results are scoped to selected owned source boundaries, not a whole-library claim. Original defect remains an authored replayable mutant.

Exact OS/raster/font shaping, arbitrary scripts/variable faces/fallback selection, perceptual matching, all102×allfiveorders, complete clipping/native input paint, arbitrary CSS overrides and four-host receiving are not established by this slice. These limits do not mark adapter TODOs complete. Reviewer checklist tables record each ORC v1 requirement and the evidence that applies; no findings were discarded as pre-existing or by reducing coverage.

## Reproduce

Use pnpm --config.verify-deps-before-run=false. All calls go through oracle-gaps.

```sh
pnpm --config.verify-deps-before-run=false exec oracle-gaps --package . --source src/typography/text-style.ts --config oracles/font-rendering.vitest.config.ts --seed 20261123 --sample 1 --test-timeout 180000 --first-limit 180000 --out <scratch>
pnpm --config.verify-deps-before-run=false exec oracle-gaps --package . --source src/typography/text-style.ts --config oracles/font-size-repair.vitest.config.ts --seed 20261123 --out <scratch>
pnpm --config.verify-deps-before-run=false exec oracle-gaps --package . --source src/typography/font-normalization.ts --config oracles/font-normalization.vitest.config.ts --seed 20261123 --out <scratch>
ORACLE_CASE='fixed history: original Source Serif size order|calibration' pnpm --config.verify-deps-before-run=false exec oracle-gaps --package . --source src/typography/text-style.ts --config oracles/font-rendering.vitest.config.ts --seed 20261123 --mutants oracles/mutants/font-rendering --only authored:original-cap-height-adjustment --out <scratch>
```
