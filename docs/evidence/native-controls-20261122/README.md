# Shared internal native control layout

This slice adds `control-layout.ts` and uses its relative reference-layout packet in Radix CSS and the optional MUI adapter. Protected labels keep profile padding while compensating margins make the reference line box determine placement. Radix retains its existing minimum-height policy, calculated from reference dimensions instead of the selected font's `cap` unit. MUI select centering is restricted to a direct protected-label receiver. Ordinary selected values retain native layout.

There is no new public fixed-height API. Editable inputs retain native slot layout; this slice checks their font settings and outer dimensions, not their glyph baselines. It does not decide a universal grow-versus-warn policy or certify all glyph paint. The separate exploratory shared-height prototype remains a proposal.

## Contract and design

Authority: Kyle Mathews (GitHub KyleAMathews), 2026-11-22: shared internal control geometry for consistent controls across fonts while retaining native size choices. Earlier decisions keep Inter-reference sizing and profile protection separate from line height and composition. Controls use their native role: Radix sizes1/2/3 map to type steps−.5/−.25/0; MUI button small/medium/large preserve13/14,1,15/14 coefficients. MUI field sizes remain small/medium.

The independent model uses authored theme inputs, published native component sizing rules and unmodified measured Inter normal line boxes. Native coefficients were checked against installed Radix Themes3.2.1 and MUI9.5.0 sources: BaseButton/Select heights use native space5/6/7; MUI outlined button vertical padding/borders sum8/12/16px, input content height is1.4375em and input insets total17/33px. Outlined fieldsets are positioned separately. A fixed16px icon can determine auto-sized MUI button content height when the line is tighter.

Reference placement is checked relationally against the receiving frame's height. Protection checks minimum ascent room, exact descent room and the role-sized margin box; it does not assume a font's cap unit is exactly the requested normalized height. Native dimensions are independently predicted for the covered variants. MUI's ordinary-value select witness checks native block/hidden/ellipsis/nowrap CSS, not the painted ellipsis itself.

Design grammar trigger: native role and frame rules require host distinctions. The reduced design has three parts: the native role, the reference line box, and the protective envelope. Host distinctions live in native recipes and receivers; common placement has no host branch. This is a named-law repair, not observational equivalence with the previous misplaced labels. Native minimum-height policies remain separate. A whole public control configuration was considered during exploration and deferred; user approved the shared internal form.

## Oracle and grammar

`integration-controls.oracle.test.ts` extends the general integration family with two properties, reference placement and native roles, sharing the receiving driver/model/histories. Real Radix/MUI components run with factories called in the instrumented Node graph. The browser receives plain CSS/configuration, so mutations do not disappear into a separately built production bundle.

Each history checks all three sizes in both hosts, standalone MUI receivers, and nested themes. Parent stylesheet order is varied explicitly; the observer excludes nested specimen groups from parent measurements. Updates are applied to mounted trees and the existing driver clears them afterward. Font loading is awaited at the ready checkpoint.

The grammar covers39 demo families, base12..22, scale1.2..2.5, body leading.8..1.9, profile ascent1..3.5, descent0..1.2, bleed0..4, density.5..1.5, numeric or measured normal leading, regular/bold authored body weights and0..2 updates. Every family, deep profile, zero bleed, fractional reference size, normal leading, updates, tight-icon boundary and reversed parent stylesheet order has a constructed history. Fixed seed20261122 and unseeded campaigns share the grammar and check. Nearby invalid histories include a nonpositive base size, unknown native size4, or negative profile descent; the grammar admits none of them. Native sizes are enumerated inside every receiving tree, so losing an entire size makes the observation count fail.

Axis contributions: font varies shape/metrics; base/ratio select physical role geometry; line height selects the reference line box; profile/bleed select protection; density selects the native Radix frame; weight selects the native instance; updates distinguish stale mounts; style order distinguishes inherited profile handling. Semantic heading ranks, prose spacing and portals remain checked by neighboring integration oracles rather than being copied into the control model.

## Review outcomes

Two independent agents read the installed oracles-review skill and reviewed the oracle and CSS. Their first round found: an incorrect icon-height prediction, missing numeric normalization/weight observations, unmodeled MUI input/select frame heights, unconditional select flex layout, and hardcoded profile values that could leak through nested stylesheet order. Each was addressed with a model/observation/fixture correction or production fix. The second round found no blocker in the exercised paths. It identified nested custom select-value markup as a scope boundary; the supported direct label receiver is now documented. Ordinary-value truncation claims remain limited to CSS layout.

The first full helper gap check reported7 assertion kills and1 harness crash. That mutant returned undefined from the helper; production's error was captured, but the model dereferenced missing results and masked it. Optional access now lets the check reject the original structured error. The final gap check and semantic fault runs are recorded below.

## Checklist v1 assessment

| Requirement | Outcome |
| --- | --- |
| ORC-001 authority/limits | User decision and native receiving scope are stated in the oracle and this record. |
| ORC-002 independence | Expected geometry comes from authored inputs/native recipes; no runtime production imports enter the model. |
| ORC-003 responsibilities | Opening contract and notes distinguish histories, native input provider, model, driver and checks. |
| ORC-004 grammar | Reconstruction, axis contributions, bounds and nearby invalid exclusions documented above; no filters. |
| ORC-005 production path | Instrumented factories feed actual loaded native components, including standalone and nested receivers. |
| ORC-006 calibration | Bound corruptions cover placement, size, incorrect normalization ratio and weight; production faults recorded by outcome below. |
| ORC-007 campaigns/replay | Fixed20261122 and random routes use the same budget; failures print direct replay commands. |
| ORC-008 state | No new state machine; update phases are independent requested settings at the existing loaded checkpoint. |
| ORC-009 vocabulary | Native role, reference line box and profile envelope have distinct jobs; no new product abstractions are exposed. |
| ORC-010 errors/cleanup | Driver records structured production/browser errors and clears mounted trees. Model no longer masks missing result arrays. |
| ORC-011 second formulation | Review hypotheses led to native icon/frame recipes, exact ratio/weight observations and reordered nested receiving witnesses. Glyph-paint equivalence remains outside this slice. |
| ORC-012 record | This record, logs, raw gap results and source snapshot/hash manifest identify the reviewed dirty tree; no clean-commit claim. |
| ORC-013 boundaries | Zero bleed/minimal ascent, line smaller than icon, deep/asymmetric profiles and nearby fractional sizes reach distinguishing cases. |
| ORC-014 handoff | Native receiving uses installed actual components and loaded local faces. Inter-normal provider is unmodified browser text. |
| ORC-015 reach | Every declared state has a constructed history and reported reach; native size/host matrices occur in each tree. |
| ORC-016 law-only files | Tests register through oracleProperty; examples and calibrations use the same model/driver/check. |

No formal model checker was used: this is scalar CSS layout plus loaded receiving checkpoints, not a new concurrency protocol. Cancellation for genuinely timed-out shared browser work remains an existing general harness follow-up; this slice does not claim to repair it.


## Recorded results

- RED: the extended placement oracle failed against unchanged production. `red-targeted.log.gz` retains the replay and blocked-mutant report. The initial full RED was stopped after the defect was established; it is not cited as a completed campaign.
- GREEN Chrome:288 tests passed before the two additional normalization/weight calibrations. The final automatic helper gap check reran290 tests twice, with zero nondeterminism, and rejected all8 automatic helper mutants through oracle assertions.
- Neighboring integration laws:1587 tests passed across5 files.
- Firefox and WebKit placement subset:27 tests passed in each browser;263 skipped. These are selected receiving witnesses, not full browser campaigns.
- Explicit Chrome regressions:9 selected authored mutants, all9 assertion kills, zero gaps/nondeterminism. Their baseline had12 selected tests and278 skipped. This is a targeted mutation run, not the whole Typography/MUI facade audit.
- Library, demo and integration-harness type checks passed. Changed files passed repository lint, and the demo was rebuilt.
- The ten-mutant Firefox semantic attempt had4 baseline failures and blocked all10 mutants. It is not a clean mutation run. The font-derived minimum-height regression remains an unjudged Firefox mutant pending the native-input boundary below. Full Firefox/WebKit campaigns were stopped during investigation and are not cited as passing.

## Native input boundary pending review

A separate clean-input probe reproduces Firefox's floor: authored Inter12.492187023162842px computes to12.5px; requested line height15.6152337789px becomes17px inside a native input, while an ordinary span retains15.6167px. `appearance:none`, explicit leading, input height changes and removing font-size-adjust do not eliminate the floor. The nearby12.492px request lands on another quantized size and keeps15.6167px. This is native browser behavior, not a new adapter regression.

The current oracle's declared receiving domain is Chrome. Extending its native-input promise to Firefox needs a boundary decision: preserve reference line height on the frame and compare the editable input with an independently styled native-input provider. This proposal is awaiting user review; it has not been adopted into the oracle or hidden by loosening tolerances. Input glyph baselines remain unverified. Scratch probe sources/results are included below.

## Reproduction

Run from the repository root with the already-installed dependencies and prepared local fonts:

```sh
pnpm exec vitest run --config oracles/integration-controls.vitest.config.ts
pnpm exec oracle-gaps --package . --config oracles/integration-controls.vitest.config.ts --source src/typography/control-layout.ts --seed 20261122 --contexts 2 --out /tmp/native-control-helper
pnpm exec vitest run --config oracles/integration.vitest.config.ts --exclude oracles/integration-controls.oracle.test.ts
```

For the selected cross-browser placement witnesses, set `ORACLE_BROWSER=firefox` or `webkit`, and `ORACLE_CASE='reference-placement.*(extended reference controls|outer stylesheet|normal leading|updated reference|control font (inter|bodoni-moda|work-sans|josefin-sans|arvo|caveat-brush))'`. Firefox may need `FIREFOX_PATH` pointing to an installed Playwright browser. The checked local binary was firefox-1555. An environment browser choice does not widen the oracle's declared Chrome domain automatically.

The source snapshot records the reviewed uncommitted tree. Hashes identify exact source bytes, with the parent Git commit retained as context. No commit or publication was performed.
