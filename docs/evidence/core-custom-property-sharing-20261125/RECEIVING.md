# Frozen A1 paired behavioral receiving

All six prepared behavioral gates passed on both materialized arms: **3,310 executed checks before and 3,310 after**. There were no selected skips, setup failures, product-law failures or observed cleanup failures. Every executed test name matches the complete previously collected selection.

| Full prepared gate | Before passed | Custom runs passed |
| --- | ---: | ---: |
| Typography CSS handoff | 49 | 49 |
| Code rendering | 626 | 626 |
| Source-token consumers | 18 | 18 |
| Native responsive recipes | 275 | 275 |
| Utility integration | 738 | 738 |
| Layout and scope neighbors | 1,604 | 1,604 |
| **Total executed** | **3,310** | **3,310** |

The facade config selects the entire `typography-css-handoff` property. Its 135 unrelated Typography reference-scale/line-height/rhythm registrations are excluded on each arm; they are not part of the 3,310 count. Every other registration in each prepared gate ran. The union config was collected, while execution used the six component gates.

The final layout/scope gate includes 45 context checks, 312 headless checks, 130 native composition checks, 392 native prose checks and 725 mixed-scope checks. The latter retains all 720 host/order/portal/ancestor histories and its calibrations/determinism checks.

## Receiving identity and execution

Each gate ran before and then custom-runs, serially. Fixed seeds, arbitrary grammars, constructed histories, enumerations, declared reach, random campaign budgets, numerical tolerances and calibrations in the oracle source remain unchanged. The common replay seed is `ORACLE_SEED=20261125`. No history, case or run-count override was used.

The actual receiver was Chrome 158.0.8127.38 on macOS 26.7.1 arm64. `receiving/environment.json` records the version and application identities. The root and example dependency packages are reused from the installed tree. Prototype assets are real copies in each arm, and the additional exact font resources and package metadata are hashed in `additional-inputs.json`.

Both arms contain actual copied source; no source-projection transform can replace a mutant or candidate with another implementation. Their only production difference is `src/typography/stylesheet-groups.ts`:

- Before SHA-256: `108c4405bf7970dbb275b1f6630e94a683f3be78d5f38bf2e89efafb3f62d5f1`.
- Custom-runs SHA-256: `622fbdecda8bcc636da0c91193877c3f3a69e6d94d026305589ffd46fe75892b`.

The adopted mixed-scope oracle and its `mixed-scope-model.ts` helper were rebound as common inputs before the first gate ran. `receiving-rebind.json` records original presence, original hashes and adopted hashes. The original frozen files remain intact. The source-token consumer's serializer ownership annotation is likewise common to both arms and changes routing only.

Canonical product `dist` was not used by these receivers. The selected drivers import each arm's `src/typography` and build copied fixtures; demo/shadcn files and prototype assets are local copies. Canonical package/demo builds therefore did not replace the receiving source or fixtures.

An infrastructure correction replaced two scratch `.vite-temp` symlinks with local empty cache directories. Earlier Vite temporary configuration bundles had resolved into canonical cache; no persistent product input, dependency code, oracle, config or budget changed. The exact correction is retained in `receiving/cache-isolation-receipt.json`. Future materialization excludes `.vite-temp`.

## Evidence

- `receiving-summary.json`: complete gate verdicts, exact selected-name comparisons, counts, timestamps and any failure messages.
- `receiving/<arm>/<gate>.json`: original Vitest JSON, including individual assertion results.
- `receiving/<arm>/<gate>.log`: original untruncated console output, fixed/random seed records, declared reach, calibrations and determinism output.
- `receiving/<arm>/<gate>.receipt.json`: exact command/config, seed, working directory, browser path, start/end time and process status.
- `manifest.json`, `receiving-rebind.json`, `additional-inputs.json`, `evidence-manifest.json`, and `identity-check.json`: input, common-rebind, external-input and artifact identities.

These results certify the frozen **pre-MUI-static-inheritance-repair** source pair. Both copies of `mui.ts` remain the original frozen source. The parent's later canonical MUI repair is deliberately absent; receiving affected neighbors against the final combined source remains necessary before adoption.

The measured reduction remains Base UI 74,893 → 63,232 bytes for one snapshot and 160,143 → 142,265 for three; Radix 146,228 → 133,581 and 339,130 → 321,418. These sizes belong to the exact frozen source pair. They do not incorporate the separate native-MUI factoring work or establish the original 50× target.

Subsequent mutation receiving is complete for all 39 retained authored controls per arm, three candidate-specific controls and all nine added generated keys; see `MUTATIONS.md`. The demonstrated bare TH/DT and standalone alias receiving holes are repaired by five common oracle-only files frozen in `isolated-source-receiving/manifest.json`. Their 12 distinct supplemental registrations are GREEN on both unchanged arms, bringing bounded distinct receiving to 3,322 per arm. Original 3,310 results and files remain intact. The final portable config also has twice-GREEN 12-check baselines in each targeted fault run. Exact authored failures, source proofs, calibrations, generated alternatives and coverage limits are retained; no canonical adoption, full-repository or zero-gap claim is made.
