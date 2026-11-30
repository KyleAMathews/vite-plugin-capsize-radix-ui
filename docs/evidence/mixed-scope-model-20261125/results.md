# Mixed-scope stale-size model repair — bounded evidence

The scratch correction passes one registered CSS→MUI history while preserving all 720 enumerated histories and the existing.15px tolerance. The unchanged oracle fails the same history because it confuses authored reference20with the independently predicted physical Work Sans20.9924685px. No production, canonical oracle, dependency, study, or coefficient was edited.

Reviewed source commit: `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`, plus the unchanged local sources identified by `source-before-sha256.json`. This is a scratch prototype and evidence package, not a canonical migration or a full compatibility verdict. See `evidence-summary.json` and `artifact-sha256.json` for run details and identities.

## What the twelve failures meant

`../mui-shared-native-research/before-mixed-capture.json` contains12 selected failed histories, each failing first at phase 0/outer/body with actual 20.9925px versus expected 20px. They cover CSS→MUI, MUI→CSS and MUI→MUI, two stylesheet orders and div/code ancestors; the portal is outside. They are 12 test failures, not 12 separately authored nominal 20 assertions.

All twelve enter through library-generated sizing. In `mixed-scope-driver.ts`, even host`css` constructs `Typography` with measured face inputs and calls `toString()`. Plain semantic paragraphs inherit that normalized sizing. The fixture's raw inline styles set width and position; it contains no explicit physical font-size override. A separate offscreen raw 20px/28px span, observed after each original phase capture and removed immediately, stays physical 20px/28px in all 30 observed phases across the five fresh runs. It does not replace any library-size assertion.

The offline audit of the 12 preserved historical traces checks 2520 role size/line/rhythm/family/color/weight observations against the corrected input model. It finds zero mismatches; the maximum physical-size difference is 0.000039521px, consistent with computed-style serialization. This is a read-only historical audit, not twelve fresh receiving runs and not a run of the whole registered checker.

## Adopted model and preserved freedoms

The scope independence law and the provisional apparent-size law remain adopted authority: Kyle Mathews (GitHub KyleAMathews), 2026-11-21/22 scope contracts and 2026-11-23 `docs/apparent-size-law.md`. The latter uses x-height^(5/8)×mean visible glyph width^(3/8), referenced to Inter regular; no refit was performed.

Reference size R still determines rhythm R, body line height R×leading, and heading reference 2R with line height 2.2R. Each role separately requests the exact source family/weight/style: bold 700; italic only for the italic role; all other authored weights/styles preserved. The independent direct-power algebra in `oracles/apparent-size-model.ts` predicts physical CSS ems from original measured inputs. No production scale helper, emitted token, selector, CSS string, or observed browser size supplies an expected physical size.

Examples showing why these distinctions matter:

| Input/role | Reference | Predicted physical em |
|---|---:|---:|
| Work Sans400 body |20|20.9924685034|
| Work Sans700 bold under that body |20|20.0447325555|
| Inter700 body at phases1/2 |18.5|17.8009140901|
| Inter700 italic at phases1/2 |18.5|17.2085709387|
| Josefin Sans400 body at child phase4 |14|17.2241395207|
| Josefin Sans700 bold there |14|16.0002844713|

The correction changes both accepted and rejected numerical observations compared with the stale model: it accepts the promised normalized Work Sans 20.9925px that the old model rejects, and rejects nominal 20px that the old model accepts. This repairs a stale implementation of adopted laws; it does not revise the laws. Replacing literal 20 with an observed constant, treating host`css` as raw CSS, or using one scale for all emphasis faces would each retain a faulty boundary. A per-role function is an adjacent valid representation of the same model; the chosen table keeps source provenance visible.

`model-audit.json` records syntax-tree equality for the entire enumeration expression, states, ownership, histories, reached predicates, law object and calibrations. Reversing only the intended reference-size→physical-size checker expression reproduces the original checker byte-for-byte, including.15px tolerance, isolated comparisons and observation counts. The original plan, fixture, driver, checkpoint and budgets remain canonical and unedited. The scratch driver adds data-only packet/trace/raw diagnostics; it does not alter the six original mounted phase results.

## Registered browser results

Selected original enumeration index 48:

```json
{"outer":"css","inner":"mui","outerLast":false,"portalInside":false,"popup":"dialog","ancestor":"div"}
```

Each run used the registered `mixed-scope-independence` route at checkpoint`updated`, six complete phases, `ok:true`, `errors:[]`, one executed test and 724 pending tests. No receiving/setup/cleanup/runtime failure is credited as a typography failure.

| Mode | Outcome | Distinguishing result |
|---|---|---|
| Original | RED | phase 0/outer/body:20.9925px versus stale20px |
| Corrected | GREEN | all existing checks pass with input-derived physical sizes |
| Actual scope source fault | RED | nested marked paragraph height 49.09375px versus isolated 21px; physical size 20.9925px versus isolated 14px |
| Restored clean source | GREEN | same selected history passes again |
| Actual normalization source fault | RED | forcing production scale 1 yields 20px versus independently expected 20.9924685034px |

The scope fault removes the lower nested-scope boundary from the actual Node emitter through a temporary Vite source projection. The scale fault replaces the actual production apparent-scale expression with 1. Neither writes canonical source. Packet CSS hashes show the scoped source fault reached emitted packets; these are diagnostic receipts, not requirements on selectors or serialized CSS. The source fault is rejected because the receiving paragraph's dimensions and typography change, not because a selector or hash changed. The uniform-scale fault is rejected by the independent physical-size prediction; isolated-versus-nested comparisons alone could miss uniformly wrong sizing.

Commands are replayable in this directory:

```sh
python3 run.py
python3 run-scale.py
```

`run.py` sets `ORACLE_SEED=20261125`, `CHROME_PATH=/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` and diagnostic paths, then sequentially runs `pnpm exec vitest run --config <this-directory>/prototype.vitest.config.ts --reporter=json --outputFile <mode>.json` from the repository. Modes and exact argument arrays are recorded in `commands.json` and `scale-command.json`. `audit.cjs` runs from the repository to resolve the existing font inputs; it emits `input-vectors.json` and `model-audit.json`. No install is required.

## Checklist and limits

| Requirement | Bounded outcome |
|---|---|
| ORC-001 authority/limits | Existing scope law reused; adopted 5:3 law supplies physical-size expectation; limits below. |
| ORC-002 independent judgment | Pure direct-power model reads authored plan and measured source inputs only. |
| ORC-003 distinguishable responsibilities | Scratch law prose, model, driver and check remain separate; correction explained beside code. |
| ORC-004 grammar controls | Original 720-case enumeration, order and axes unchanged; selected witness is index 48. No grammar narrowed. |
| ORC-005 production path | Actual Typography/CSS/MUI packet APIs and native/semantic browser fixtures, six phases at`updated`. |
| ORC-006 calibration | Two actual source faults reach healthy receiving and fail registered comparisons. Existing three calibration tests retained but unrun. |
| ORC-007 fixed/random | Not applicable to this bounded enumerated source; no generated campaign introduced. Seed and replay arguments recorded. |
| ORC-008 state minimality | Existing phase/area authored state preserved; derived per-role physical values distinguish source/weight/style and heading multiplier. No state merges. |
| ORC-009 vocabulary | Authored reference size and physical CSS em explicitly split; line height/rhythm remain reference-derived. |
| ORC-010 failure fidelity | Five fresh histories received all six phases without errors; assertion failure at`updated` retained. Existing receiver error-classification limitation remains. |
| ORC-011 second formulation | Absolute input-derived typography plus preserved isolated-scope geometry relation; uniform-scale fault distinguishes the former. |
| ORC-012 evidence | Scratch report, command records, source/artifact hashes tied to commit and local frozen sources. Not yet versioned/canonically reviewed. |
| ORC-013 boundary witness | Normalized library 20 versus explicit physical 20 diagnostic and correct-versus-scale 1 fault distinguish the size interpretation. Broad profile/paint boundary closure is not claimed. |
| ORC-014 provider handoff | Real font/browser fixture used, but old receiver lacks byte-level font-delivery/selection receipts; full font paint/source/OS certification unresolved. |
| ORC-015 declared reach | Original states/reached expressions retained; selected history alone does not establish full declared reach. |
| ORC-016 registered laws | All fresh verdicts are through the existing registered oracleProperty, no ordinary unit test kill. |

Only one of 720 histories was freshly run. Other 719 histories, reach, determinism and three calibration tests remain pending. The historical12trace audit does not close those combinations. No all-adapter, all-order, full-portal, ancestor, Firefox, Safari, cross-OS or all-font verdict is made.

The finite provider input catalog contains 12 face records including Work Sans synthetic-oblique proxies. Those are retained transparently: this model predicts emitted CSS ems, not verified synthesized outlines or painted font selection. No missing resource is quietly filtered to make a pass. The existing receiver catches acquisition/browser/cleanup errors into a receiving result that the old checker labels as a scope violation; all fresh runs have been separately verified healthy, but that classification remains a separate harness migration task.

Legacy `sameGeometry` still compares some computed strings and private CSS variables. This scratch repair preserves that gate exactly as assigned; it does not establish that harmless implementation representations are accepted. A future behavior-gate migration should keep those raw observations for diagnosis while accepting equivalent rendered behavior. No selector/private-token assertions were added by this repair. Accordingly, this is sufficient bounded evidence for the stale-size correction and the selected real geometry fault, not completion of the behavior-only oracle migration.

## Deferred behavior-gate ledger item

After mixed-scope, consider actual injected style-node text as another independently received product route with input-derived geometry. Retain node ownership/update observations and raw text, but a harmless injected comment should pass when typography and lifecycle behavior remain correct. Blank/stale injected content must fail. Add an explicit harmless-comment control to distinguish the future behavior gate from the current byte-for-byte injection guard. This is only a next item; SG-1's completed repair is unchanged and no injection migration is claimed here.
