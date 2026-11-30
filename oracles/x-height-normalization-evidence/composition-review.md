# Composition receiving-oracle repair review

Verdict: the missing direct-text nested-container observation is repaired. The focused receiving campaign is green and rejects all 108 remaining generated/authored mutants. No new product law, model formula, tolerance, numeric/font domain, run budget, or pre-existing constructed history was changed.

Reviewed base: `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`, with the exact dirty-snapshot file hashes in `after-hashes.json`. This report and the attached logs are external working evidence; the parent must archive the decisive record in the versioned slice ledger to complete ORC-012's storage requirement.

## Finding and repair

The original recursive grammar ended only in paragraphs. Those paragraphs reset trim-edge metadata, masking a wrong capital-edge declaration on a surrounding nested container. The fixed nested-list example was also masked by the more-specific `li > :where(ul,ol)` rule. Direct text in a nested blockquote or nested list is a legal composition host and exposes the fault.

The receiving grammar now has separate paragraph, bare-quote, and bare-list leaves, each with one to three explicit lines. A bare quote renders as a real blockquote with direct text; a bare list renders as a real list containing one direct-text list item. Existing recursive wrappers, four-level branching bound, ladder range 0..20, constructed depth16 case, and prior histories remain. Structural reach predicates and constructed histories cover both new nested leaf states. Naked inline root text remains outside the legal block grammar. The ladder inverse was extended to stop at all three leaf forms.

The combined nested-container `text-box-edge: ex alphabetic` longhand was redundant because the existing `text-box` shorthand already supplied that value. Only that longhand was removed; the nested padding and trim declarations remain. No assertion requires a particular CSS representation. The authored cap-edge fault was retargeted to add the wrong override to the cleaned object, retaining its mutant ID.

This is an oracle strengthening over correct existing ex-edge behavior plus removal of redundant code. It does not establish a new production RED for the cleanup; the earlier actual cap-to-ex defect and its RED/GREEN are separate evidence.

## Law and observation boundary

Contract: managed prose keeps authored Inter reference positions, size, line height, and rhythm while profile protection consumes surrounding space and nested exterior protection is accounted for once. Authority remains Kyle Mathews (KyleAMathews), 2026-11-21, as recorded in the executable law.

Boundary: this contract × paragraph/bare-list/bare-quote recursive histories × `new Typography(...).toString({scope: '#managed'})` and production prose/reference-layout helpers × the `layout` checkpoint containing rendered baseline positions, total frame height, and first/last baseline protection.

The model still uses external Inter capital metrics `1490/2048`. The receiving driver independently loads the expected regular-400 face and raw Inter control. Actual lowercase-x normalization uses Inter's outline ratio `1118/2048`. The font-specific native CSS `ex` minimum is measured with an independently configured expected-face probe. This does not assume that every font's reported CSS ex equals its actual x outline. The raw Inter control retains conventional font size and line height without production normalization declarations.

The existing checks retain their tolerances: raw browser baselines/height use .55px per direct block plus one, first analytic placement .1px, adjacent analytic spacing .12px, and protected extents .06px. Both raw-browser and tighter analytic comparisons are retained, so a shared reference-layout implementation cannot establish correctness by itself.

## Distinguishing witnesses

A separate Chrome probe tested three fonts (Inter, Literata, Oswald) across five shapes: paragraph-wrapped nested quote; direct-text nested quote; quote containing a direct-text list; list containing a direct-text quote; and direct list text followed by a nested list. Original, dropped-longhand, and wrong-cap variants were compared in all 15 scenes. Script and raw observations are retained as `independent-*`.

Dropping the redundant longhand changed no observed baseline or height. Adding the capital-edge override shifted direct-text nested baselines and frame height by 2.90625px for Inter16, 3.34375px for Literata16, and 3.5px for Oswald16. Paragraph-wrapped and specificity-masked list scenes are nearby passing controls.

For Inter16/20 with 24px inset, the independent analytic first baseline is `24 + (20 + 16*1490/2048)/2 = 39.8203125`. Managed output measured 39.828125; raw Inter measured 40 with normal browser rounding; the wrong cap override measured 42.734375. Original/dropped height was 148; the cap variant was 150.90625.

The authored wrong design `authored:nested-edge-cap-2` is rejected by law `reference composition` on the registered route `reference-composition > fixed seed 20261121: nested bare-quote`. The gap runner classifies it as a reproducible law assertion kill, rather than a setup/runtime failure or an unreached path.

## Verification and preservation

| Focused run | Baseline tests | Mutants killed | Gaps | Nondeterminism |
| --- | ---: | ---: | ---: | ---: |
| Strengthened oracle, before cleanup | 262 | 108/109 | 1 | 0 |
| Same oracle, after cleanup | 262 | 108/108 | 0 | 0 |

The sole before-cleanup gap removed the redundant combined longhand. Both runs include reference-composition (145 tests), prose (12), spacing-budget (22), and typography-surface (83). All three authored faults are killed after cleanup. No broad integration suite was run.

The removal renumbers generated sites. `mutant-comparison.json` therefore compares both stable keys and exact edits: all 22 shared previously killed keys remain killed, and all 90 previously killed exact edits among 91 shared edits remain killed. There are no regressions by either comparison. After cleanup every generated/authored mutant is killed.

The fixed and unseeded campaigns retain `runs:12`, `fixedSeeds:[20261121]`, and `bases:1`. Each new nested state is reached by its constructed history in both campaigns. The actual constructed depth16 tree remains. Its pre-existing `deep-tree` reach predicate uses serialized size greater than 1000, which is weaker than structural depth; that predicate was not changed in this bounded repair, and no deep witness was removed.

Targeted oracle TypeScript compilation and ESLint for the three owned files pass. Complete commands, logs, snapshots, diffs, hashes, and gap reports are adjacent to this report.

## Checklist v1 outcomes for this repair

| Requirement | Outcome and evidence |
| --- | --- |
| ORC-001 | Preserved: executable law identifies the maintainer decision and finite rendered-domain limits. No law revision. |
| ORC-002 | Preserved: expected geometry uses external Inter metrics, raw Inter, and an independently configured face probe; no production classifier or layout helper enters the model. |
| ORC-003 | Updated: opening prose explains direct-text leaves, bounds, path, observations, and limits; responsibilities remain separate. |
| ORC-004 | Repaired: missing legal leaves reconstruct the witness; the leaf axis controls metadata inheritance; existing bounds and histories remain; invalid inline root text is excluded structurally. |
| ORC-005 | Repaired observation reach: real compiled CSS reaches direct-text nested hosts and records baselines/bounds at layout. |
| ORC-006 | Pass for this repair: existing corrupt traces remain; the authored cap override is rejected on the intended registered law route; all final mutants are assertion kills, with no crash/gap. |
| ORC-007 | Preserved and exercised: fixed and unseeded campaigns share the same grammar, driver, check, and budgets; gap output records replay routes. |
| ORC-008 | Not triggered: no stateful model state was introduced, removed, combined, or split. The existing stateless geometric model is unchanged. |
| ORC-009 | Pass: bare quote/list are history-grammar terms explicitly mapped to ordinary direct-text blockquote/list DOM hosts; project line-height and profile terms retain their meaning. |
| ORC-010 | Preserved: shared browser resources close in afterAll, per-render probes are removed, and framework shrinking retains the violated law/checkpoint. Cleanup behavior was not changed. |
| ORC-011 | Pass for named shared-fault hypothesis: raw unmodified Inter and the independent scratch geometric/DOM probe distinguish a shared cap-edge mistake from the same-model comparison. |
| ORC-012 | Review content complete; storage handoff pending: hashes bind this external evidence to the reviewed base and dirty snapshot. Parent must preserve the decisive record in version control. Scope and original/nearby/wrong-design witnesses are recorded above. |
| ORC-013 | Pass for the changed reusable nesting boundary: paragraph-wrapped versus direct-text nested hosts distinguish the wrong metadata consequence. Existing numeric threshold laws and tolerances are unchanged, not newly generalized. |
| ORC-014 | Pass within stated scope: actual Chrome loads the expected finite regular-400 font resources and supplies native ex and browser layout. No synthetic-host result is presented as arbitrary-font or cross-browser certification. |
| ORC-015 | Repaired and exercised: explicit nested-bare-quote/list states use structural reach and constructed histories; every previous state/history remains. The pre-existing weak deep-tree predicate is disclosed above. |
| ORC-016 | Preserved: no ordinary unit tests were added; constructed histories, generated histories, calibrations, and mutant kills all use the same registered oracle path. |

## Limits

This focused execution covers Chromium, the finite demo regular-400 resources, explicit lines, and managed trees in the declared numeric domain. It adds no claim for all font styles, synthesis/fallback, wrapping text, full Unicode safety, arbitrary CSS, contour collisions, ancestor clipping, or full native-component integrations. It establishes closure only for the missing direct-text receiving boundary described above, not every composition fault.
