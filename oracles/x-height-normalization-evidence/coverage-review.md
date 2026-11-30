# Coverage reviewer authored challenges

Design label: self-generated after reviewing the oracle and prior independent semantic findings.

Base commit: f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856. The source is uncommitted; the exact reviewed source SHA-256 is 846e334ccfa8309a426d53e984fecf55cc7a6a64471cfabcc412345276ac83c7.

The JSON files each replace one decision in src/typography/font-coverage.ts. They retain the wrong-axis, later-face ascent, later-face incompleteness, per-face unit and signed limiting-sample challenges. Actual outcomes are recorded by oracle-gaps, not inferred from their design.

## Executed authored run

Seed20261122; run949def4faacf. Baseline153 tests passed. All six selected authored mutations were rejected at their intended oracle comparison; no runtime failures, timeouts or gaps. This was an authored-only partial run, not a repeat of the generated-mutant campaign.

Report directory: /private/var/folders/zy/zxh2j5n97vq2tt8d8q7_1t5r0000gp/T/oracle-gaps-d85a14b19dcd/out/2026-11-22T22-24-36-158Z-9084c4a5

| Mutation | Classification | First rejecting fixed history | Law |
| --- | --- | --- | --- |
| coverage-first-face-ascent | assertion failure / killed | font-coverage-envelope > fixed seed 20261122: complete | envelope |
| coverage-first-face-completeness | assertion failure / killed | font-coverage-recommendation > fixed seed 20261122: partial | recommendation |
| coverage-unclamped-above-limiter | assertion failure / killed | font-coverage-envelope > fixed seed 20261122: signed above limiter | envelope |
| coverage-unclamped-below-limiter | assertion failure / killed | font-coverage-envelope > fixed seed 20261122: signed below limiter | envelope |
| coverage-wrong-face-units | assertion failure / killed | font-coverage-envelope > fixed seed 20261122: complete | envelope |
| coverage-wrong-profile-axis | assertion failure / killed | font-coverage-recommendation > fixed seed 20261122: descent-only | recommendation |

Production source SHA-256 was unchanged after the run. The two signed-extents challenges were survivors in the earlier draft and now fail through their retained constructed histories.

Consumer review: demo/font-evidence.ts now computes each requested exact400/700 face physical size from its own actual x outline; heading role weight no longer selects the wrong400 correction. The two normal-only demo fonts use the cap-reference heuristic for their absent700 weight, matching the compiler heuristic and exposing normalization as unverified. This is source/math review, not an additional browser paint certificate.

CLI rough spot: --only must use authored:<id>, not the JSON id alone. Supplying unprefixed ids yielded a successful zero-test/zero-mutant run. That initial no-op was not counted as evidence.

## Checklist v1 disposition for this boundary

| Requirement | Review disposition |
| --- | --- |
| ORC-001 | Covered: finite coverage/provenance/profile laws cite Kyle Mathews decision2026-11-22; shaping/paint/general Unicode limits explicit. |
| ORC-002 | Covered: interval endpoint/sorted-union model uses controlled input; no production semantic helper supplies expected values. |
| ORC-003 | Covered: opening contract/laws/premises and separate grammar, model, provider driver and report check remain identifiable. |
| ORC-004 | Covered within stated bounds: variable binary-string catalogs/custom samples,0..2 faces, asymmetric ordered profiles/none, signed extents and per-face units/completeness. Known witnesses reconstruct; cap0 is a nearby invalid provider unit rejected by min1 grammar. |
| ORC-005 | Covered: driver calls inspectFontCoverage and observes its actual report; malformed result guards keep violations at report. |
| ORC-006 | Covered: calibrations passed; six retained authored mutations rejected at named laws/constructed histories. Initial no-op CLI run excluded. |
| ORC-007 | Covered: oracleProperty fixed seed20261122 and random campaigns use same histories/check; gap runner emits direct replay. |
| ORC-008 | Not applicable: pure report model has no state transitions or merged lifecycle states. |
| ORC-009 | Covered: referenceCapHeight now explicitly means Inter at requested reference size; sample, face identity, missing evidence and profile names retain domain meanings. |
| ORC-010 | Covered for capture: provider/result failures become report observations and check guards reject malformed structures; no external resources require cleanup. |
| ORC-011 | No remaining shared-semantic hypothesis requiring a second model: named challenges exposed missing grammar distinctions, repaired by independent per-face/asymmetric/signed inputs and semantic mutations. This is not an exhaustive proof against all wrong implementations. |
| ORC-012 | Scoped review evidence retained with HEAD and exact source hash. This scratch record must be included in versionable project evidence before a published full-audit/bug-class-closure claim. |
| ORC-013 | Covered: exact-fit complete witness and independent one-sided capacity histories distinguish misplaced/ignored thresholds; authored wrong-axis mutation rejects at descent-only. |
| ORC-014 | Controlled boundary only: read supplies finite normalized ink premises. Demo consumer correction reviewed by source/math; shaping and browser paint remain explicitly outside this oracle certificate. |
| ORC-015 | Covered: constructed signed-above/signed-below, partial later face, asymmetric capacities, empty inputs/candidates, ties and missing evidence pass enforced reach. |
| ORC-016 | Covered: file registers only oracleProperty routes; authored challenge run credits only their law comparisons. |
