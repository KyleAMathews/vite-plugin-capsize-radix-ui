# Independent receiving review — integration registration kit

Reviewed 2026-11-22 by `/root/review_integration_kit_receiving`, using the installed `oracles-review` skill, glossary and checklist v1. This was a read-only review of the applied Radix/MUI receiving refactor. I did not edit repository files, start browsers, run oracle-gaps, or manage the implementation agent's active campaign. I read the completed campaign artifacts after they appeared.

## Verdict

No additional current Radix/MUI behavioral defect or instrumentation bypass was found in this slice. The reviewed refactor preserves the existing component trees, provider nesting, mount order and observed geometry under the focused receiving histories. The selected-face correction is justified by the previously adopted exact-instance evidence contract and now uses independently expected native weights, so an observed wrong weight cannot disable its own check.

This verdict is bounded. The registration kit is not evidence that Base UI or shadcn is integrated, that a new host can be added without native mapping work, or that the complete font/native-paint matrix is green. It also does not close the interrupted broader campaign. The completed before/after runs selected named receiving histories and the evidence-guard calibration, not every test in the integration oracle.

The reviewed local tree is uncommitted and dirty. Base HEAD is `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; SHA-256 hashes of the exact reviewed files are in `review-integration-kit-receiving-hashes.json` beside this report. A versioned evidence record must archive the material that determines the final slice verdict (ORC-012).

## Reconstructed observation, before consulting production

Authority: `docs/component-integrations.md`, opening definition, Native spacing and the Radix/MUI role table; adopted integration decision by Kyle Mathews (`KyleAMathews`), 2026-11-21.

For the oracle's numeric-ready settings (base16px, ratio2, body leading1.25, heading leading1.1, density1):

- Body reference size is16px and its line height is20px.
- Heading size7 / h1 is32px and its line height is35.2px.
- A native16px space request is one20px rhythm: Radix space4 and MUI spacing2 both request20px.
- Radix space5 retains its native24/16 relationship and requests30px. Equal token numbers across frameworks are not the law.
- A neighboring/nested scope with base14px and leading1.5 keeps size14px and line height21px, regardless of the main scope's updates.
- Native Radix input weight400 and button weight500 remain host facts; Radix select and the adopted MUI controls use authored body weight. A Work Sans400 face cannot certify a native500 button's exact lowercase height.

Trace through the actual oracle:

1. `witness()` constructs the numeric-ready settings. `histories` also constructs the mixed Work Sans/Bodoni history, normal/missing evidence, zero/nonlinear spacing, density, profiles and breakpoint neighbors. The refactor does not narrow these domains, remove constructed histories, lower runs or remove fixed seeds.
2. `model()` derives size with exp/log from authored settings, takes only raw browser Inter-normal and unscoped cap inputs from the trace, and calls the independent `spacingModel()` and `controlWeightModel()`. Neither imports adapter calculations or the new receiving registries.
3. `compileIntegration()` calls `Typography`, then the real Radix and MUI factories through `compileRegisteredIntegrations()` inside the instrumented Node module graph. The browser receives plain result packets. The receiving bundle imports `CompiledThemes` only as a type and does not call production factories again.
4. The browser coordinator mounts both actual host trees, measures loaded geometry and records each update phase. `observe('rendered', ...)` records the resulting data. Raw Inter-normal/cap inputs remain separately acquired outside generated scopes.
5. The check inspects every returned phase rather than only the last one. Ready observations explicitly require both `p.radix` and `p.mui`; missing-normal observations explicitly require both compiled adapter statuses and missing-size lists. Each host is first compared with the independent model; matched physical spacing is then compared across hosts.

This rejects the rival model “all framework step numbers should become identical”: Radix step5 would incorrectly become the wrong physical request. It also rejects “trust the observed native weight when deciding whether exact evidence exists”: expected native weight is now checked first and determines the evidence premise.

## Receiving representation challenges

### Registration omission cannot silently redefine the existing obligation

Evidence status: read from source.

The new `integrationHosts` list controls receiving enumeration, but the oracle's expected host identities are still explicitly Radix/MUI. The check requires both ready host observations and both missing-evidence results. Removing a current registration therefore causes an error or a missing-host rejection; it does not erase that host's obligation by sharing the list with the model. The native role maps and spacing model also remain separate from driver registration.

A future host still needs its independent expected native mappings and actual native fixture. The static kit removes repeated coordinator edits; it does not synthesize or certify native semantics. Host-specific selectors and Radix-specific composition coverage remain intentionally explicit in the existing geometry code.

### Native nesting is still under the receiving provider

Evidence status: read from source and original/applied comparison.

`RegisteredIntegrationFixture` now constructs nested receiving composition. It passes a nested child into the native fixture at the old insertion location. Each host renders that child inside its native Theme/ThemeProvider, using the same nested plan overrides as before: base14, leading1.5, normalfalse, missingfalse, density1 and portalfalse. Creating the React element before the provider renders it does not evaluate the child's context early.

Native fixture extraction changes the `nested` prop and removes its old local recursion; native component markup/props otherwise remain the same. Root order remains Radix-main, MUI-main, Radix-neighbor, MUI-neighbor. Main/neighbor order therefore does not change cascade or default global receiving order.

### Observation and instrumentation were preserved

Evidence status: independently compared source, plus campaign artifacts.

A Python comparison of the original and applied `geometry(id)` function returned byte-for-byte equality. The reference and cap-input acquisition code retain the same authored inputs. The compiler registry carries factories and package aliases separately from browser fixture registration; this prevents the extraction from bypassing oracle instrumentation by rebundling production in the browser. Existing browser-history ownership, cleanup and full compiled-history caching paths remain unchanged by this slice.

## Selected-face correction and checker calibration

The unchanged baseline first exposed a previously reachable premise error: the mixed Work Sans history mounted a native Radix500 button while supplied Work Sans evidence covered400/700. The old check required exact lowercase height using the body400 anchor. It was wrong to treat that as selected500 evidence.

The first correction gated evidence on the observed weight, which introduced a checker hole: a wrong observed weight could turn off the exact check. R15 in the raw review ledger captures the other reviewer's distinguishing witness: corrupt an Inter Radix button to weight600 and lowercase99. This should fail role fidelity even though the altered weight has no exact supplied anchor.

The final implementation independently models native control weight, requires the observed weight to match it, and uses that expected weight for the exact-face premise. When no exact face is supplied, lowercase must remain explicitly null; size, family, line height and other geometry checks remain active. The correction also declares and constructs measured/missing native-medium face states, reached from input anchors rather than output.

Retained evidence:

- `integration-evidence-guard-red/summary.md`: the `native control evidence guard` calibration fails because the prior checker accepted the corrupt trace. This is a checker RED, not a production-mutant kill.
- `integration-kit-before-final/summary.md`: corrected oracle against original receiving implementation,253 checks pass;3 selected authored adapter mutants rejected.
- `integration-kit-after/summary.md`: corrected oracle against applied registration,253 checks pass; the same3 selected authored adapter mutants rejected;0 gaps in this selected run.

No typography law was weakened here. Selected-instance evidence and native role semantics were already adopted. Missing evidence is kept visible rather than filled from another weight.

## Completed before/after evidence

Before run `14dad78c17fd`; after run `c722da27dba9`; seed20261122. Both reports state253 passed and747 skipped. After unmutated repetitions took35.6s and34.8s with nondeterministic count0.

The three selected authored faults were fixed native gap (ignores rhythm), wrong MUI spacing unit and lost Radix portal scope. All three were rejected by registered laws on reproducible routes: native spacing rejected2 and exterior profiles rejected1. The reports classify0 production crashes and0 gaps. These are law rejections, not setup failures or timeouts.

The focused config explicitly selects named receiving histories and the evidence guard. The normal oracle property retains its full generated/fixed campaigns,39-family constructed histories and budgets, but this after-run does not prove those unselected campaigns passed. The interrupted `neighbors-full` run remains incomplete evidence. Separate full native-control evidence reported459 passed/4 failed; that is not made green by this receiving refactor.

## Checklist v1 disposition

| Requirement | Disposition in this review |
| --- | --- |
| ORC-001 | Satisfied for bounded slice: adopted authority, statements and limits remain identified. No new product law is inferred from the refactor. |
| ORC-002 | Satisfied: independent authored settings/native facts remain separate from receiving registrations and production factories. Raw browser measurements are input evidence, not generated adapter output. |
| ORC-003 | Responsibilities remain distinguishable; selected-face/native-weight prose and executable law were updated together. Minor opening-prose tidy-up noted below. |
| ORC-004 | Grammar and budgets are preserved. Focused test selection is reported as partial evidence rather than a narrowed product claim. Existing grammar dimensions retain their meaning; no new value exclusion was added by the extraction. |
| ORC-005 | Satisfied in reviewed path: real factories execute instrumented, actual components receive packets, data measurements are collected at every mount/update checkpoint, and both existing hosts are required independently. |
| ORC-006 | Satisfied for the selected-face checker repair and selected refactor evidence: retained corrupt-trace calibration has demonstrated RED/GREEN;3 named adapter faults are law kills. No claim of all-mutant closure is made. |
| ORC-007 | Original fixed/random property configuration and replay path are preserved. The focused run does not exercise the complete generated/random campaigns; full run verification is not claimed here. |
| ORC-008 | No stateful model state is added/merged/removed. Driver identities/contexts are a representation extraction. Each current host and context retains a distinguishing receiving obligation; removal can lose a promised observation. |
| ORC-009 | Satisfied: native host names, main/neighbor/nested context names and role mappings retain existing meanings. Compiled packets and browser fixtures are explicitly distinct. |
| ORC-010 | Existing reviewed history ownership/failure-preserving cleanup remains in the path; no new resource type is acquired by this extraction. This review does not repeat or broaden the prior cleanup campaign. |
| ORC-011 | No new plausible shared semantic fault remained that required a new alternate formulation. Independent numeric reconstruction, explicit expected host list, native mappings and real receiving geometry challenge the relevant registration/instrumentation risks by different means. |
| ORC-012 | This report records applicability, hashes, distinctions and limits. Final versioned evidence archival remains the implementation agent's task; the chat work path alone is not versioned evidence. No broad bug-class closure is claimed. |
| ORC-013 | Native spacing has distinguishing zero/nonlinear/fractional and matched-physical histories, with selected fault rejection. Selected-face premise has measured/missing constructed witnesses and a corrupt-weight calibration. Other unchanged numerical laws are not re-certified over their full domain here. |
| ORC-014 | Satisfied at the reviewed receiving boundary: both actual host libraries render the instrumented compiled packets. The controlled font measurements certify only supplied selected instances; missing evidence remains null. No claim of arbitrary real-font paint is made. |
| ORC-015 | New selected-face states are declared, constructed and input-reached. Existing declared states and constructed histories remain; the selected run covers its named witnesses, not every39-family state. |
| ORC-016 | Satisfied: no ordinary tests or fixed expected answers were inserted into oracle files. The added negative case is a registered calibration of the same check. |

## Findings and follow-ups

No new behavioral blocker found in the applied current-host refactor.

Two documentation tidy-ups were sent to the implementation agent:

1. The opening general paragraph still says the theme supplies every supported role's weight; its later clarification and executable role-fidelity statement correctly preserve native control weights. Align the general sentence for immediate clarity.
2. `docs/component-integrations.md` still says registration extraction is future work in its Readiness section. Update it when documenting the completed kit, while retaining that Base UI/shadcn receiving verification is separate.

These are documentation alignment tasks, not evidence of a new native-layout regression. Review limits remain the focused test selection, unchanged browser/sample boundaries, unrun full integration matrix and separately known native-paint work.
