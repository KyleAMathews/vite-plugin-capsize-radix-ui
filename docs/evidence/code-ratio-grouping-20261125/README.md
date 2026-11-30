# Same-value relative-code grouping — November 25, 2026

Scalar CSS now groups equal relative-code ratio declarations on their original matching elements. The existing normalization fields retain their single-global-value guard; ten relative-code fields are partitioned by exact value and selector features. Source/code formulas, typed capture, branch specificity, source availability, public settings and per-snapshot/style-unit boundaries stay intact. This changes serialization, not the typography relationship.

## Actual size

Fixed three-snapshot fixture, including real MUI SSR CSS:

| Adapter | Before raw | After raw | Saved |
| --- | ---: | ---: | ---: |
| Radix | 572,783 | 438,188 | 134,595 |
| Base UI | 281,014 | 222,925 | 58,089 |
| shadcn | 564,557 | 506,468 | 58,089 |
| MUI core + native | 2,321,683 | 2,263,594 | 58,089 |

Scalar after values: Radix 146,228; Base UI 74,893; shadcn 168,257; MUI 973,923. Raw, whitespace-minified, gzip and Brotli improve in all eight measured rows for this slice. Responsive MUI gzip101,892→101,463 and Brotli22,948→22,939; native SSR CSS and its68style-unit boundaries are unchanged. All eight emitted CSS hashes match the frozen candidate measurement. Size is engineering evidence, not an oracle law.

Original raw denominators 925,412/479,056/1,081,268/5,560,204 and 50× targets18,508/9,581/21,625/111,204 remain fixed and unmet. Current reduction factors are approximately 2.11×/2.15×/2.13×/2.46×, not50×.

## Behavioral gate

Identical laws, checks, history budgets and tolerances pass on frozen old and projected candidate source under seed20261125:

| Suite | Before | Candidate |
| --- | ---: | ---: |
| Full code sizing, leading, blocks and scrolling | 626 | 626 |
| Native integration and responsive edges | 1,185 | 1,185 |
| SSR recipes and source-token consumers | 245 | 245 |
| Public facade and surface | 267 | 267 |

Full test names/statuses and saved reach rows match. The only executable oracle change adds explicit serializer ownership to the existing automatic-code property, whose actual public path already calls toString. No law/model/history changed. Exact outline/advance expectations and original-size receiving remain independent of emitted selector, expression or grouping choices.

Canonical source initially exactly matched the projected candidate. Closing review clarified three maintenance-comment lines: only competing pairs whose order changes are disjoint or specificity-resolved; other competing pairs retain their order. The final source differs only in that comment and compiles to identical minified JavaScript 77b4fc972b73560a7a8e62d781b142c0526e3ffc2259cd1755a5bd830a3fade8. Both identities and the bridge are retained. Package/demo were rebuilt again after that clarification; final built-entry 35/35 passes. Types and changed-file lint pass. All 63 frozen study files remain unchanged.

## Meaningful negative controls

Final selected serializer run67fbca683a4b rejects four faults through registered lowercase matching: merge competing source/code values, replace the code denominator with source scaling, delete grouped local ratios, and hoist only ratios to scope. Clean selected baseline 4 passes with 622 unselected. Earlier completed runbe0169db50fd has the same four rejections before the comment clarification. No timeout, setup error or acquisition failure is credited.

Three retained denominator faults reject before and after at the same law and keys (selected runsee114263591b in separate before/after directories). These are three repeated controls, not six distinct faults. The framework uses the same run ID because its selected source is unchanged; separate receipts/options/test outputs retain the two executions. The first attempted selection omitted the authored: prefix and ran zero mutants/tests; that historical empty run receives no evidence credit.

Review improved two controls before execution: skipping group population left original declarations intact, so the corrected loss fault removes ratios only from the insertion while retaining original deletion; the first hoist moved unrelated coalesced aliases too, so the final fault moves ratios alone. A missing selector or a valid choice to decline grouping is not a violation. Both corrections and their earlier forms are retained; local review ledger/feedback are excluded.

## Why grouping is safe here

The current producer emits two relative-code formula families. The 36 crossed source/code selector pairs comprise 24 disjoint pairs and 12 pairs already resolved by specificity. Other competing pairs retain order; equal-value crossings preserve the same value. Local dependencies therefore still compute on the original elements. The current producer proof covers all ten fields through their shared construction, with all/none/partial metadata diagnostics. It is not a generic arbitrary-CSS optimizer promise. Value-run fences remain an allowed alternative, not a required production shape or a negative control.

The research retains a fenced alternative, exact projection/source inputs, source-pair inventory and limited independent receiving. Its direct probes are not registered kills. Two independent closing reviews inspect actual paired reports, source/projection bridges, artifact hashes, fault checkpoints and limits; earlier author self-review is labeled separately. No new API or mixed-host promise is adopted.

## Limits and next work

Compatibility stays RED:23 stylesheets and 1,206 findings at unchanged floors/policies. This slice does not fix native Firefox caret acquisition, actual Safari/Windows, fallback, unsupported critical CSS or the 50× target. New full automatic inventories and broader mixed-scope receiving remain open; the old mixed-scope nominal-size premise needs repair under the adopted appearance law. No broader closure is inferred from mathematical source proof or unchanged native bytes.

The older surface oracle still contains structural declaration-map gates; migrating those to observable guarantees is queued. Passing this candidate does not certify acceptance of every valid representation. CSS spelling, grouping, formatting, private variables and equivalent expressions remain implementation freedoms.

Next independent slices: native responsive custom-property pruning with added retained-SSR code receiving; conservative responsive invariant footprints; remaining behavioral surface migration and mixed-scope model repair. Research/prototypes remain unadopted until their own before/after receiving, faults and review. No source commit, push, release, upload, forge action, dependency or lockfile edit occurred in this slice.

ORC001–003: reused authority, independent code/appearance models, unchanged literate behavioral promises. ORC004/007/008/009/015: existing generated and enumerated histories, seeds, budgets, reach and vocabulary retained; no state/model simplification. ORC005/006/010: actual rendered routes, corrected meaningful registered faults and existing failure/cleanup fidelity; acquisition errors stay distinct. ORC011: independent outline model, exact paired receiving and producer proof; source layout is never the expected typography. ORC012/013/014: content-bound dirty-tree evidence, boundary/reduction/source witnesses and actual native/SSR/browser receiving within stated limits. ORC016: registered oracle routes remain; no unit examples substitute for laws. The reviews give the detailed applicable dispositions; no whole-repository oracle audit is claimed.
