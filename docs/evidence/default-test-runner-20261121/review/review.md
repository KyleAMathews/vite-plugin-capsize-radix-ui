# Default Vitest runner: independent review

Reviewed the tiny runner slice with installed `oracles-review`, checklist v1 and glossary read in full. No shared-repository edits. Verdict: no blocking findings. This makes ordinary invocation reuse the existing canonical settings; it does not claim to repair cancellation or library behavior.

## Reviewed files

- `vitest.config.ts`: SHA256 `9979d2ad54741953867487dd45c76af14c7d60566b08988bf56ad52d95f6534b`. A default re-export of `./oracles/reference-all.vitest.config` preserves one source of configuration.
- Existing canonical config: SHA256 `51203c9633afc3c1a9d3ba9ed280174641724bcdc82c171a0463786193d67c7e`. Includes `oracles/*.oracle.test.ts` and `tests/*.test.ts`,60s test/hook budgets, one worker.
- `oracles/README.md`: SHA256 `79d2df0b5373866a01461b0f1a5967cc4362b957d3fdf4aeef0bb21700e2a417`. Describes ordinary invocation and explicitly retains the uncancelled-browser-work limitation.

`package.json` still uses `test: vitest run`; its other pre-existing working changes were outside this slice. There is no new production/library implementation or generated-history change.

## Independent config-resolution/discovery probe

Prediction from the task contract: automatic root configuration and explicit canonical configuration should resolve the same60s/one-worker settings and discover the same existing tests. Previous no-config discovery should retain its current file set, even though its runner defaults differ.

Executed Vitest's installed `createVitest` initialization and `globTestSpecifications` without running tests, for ordinary automatic resolution, explicit canonical selection, and `config:false`. Each initialized instance closed in finally. Artifact `config-resolution.json` records actual resolved fields and full file lists; `config-resolution.mjs` and `.log` retain the probe.

Observed:

| Route | Resolved config | Test/hook budget | Workers | Discovered files |
|---|---|---|---|---|
| Ordinary | root `vitest.config.ts` |60s/60s|1|22|
| Explicit canonical | `oracles/reference-all.vitest.config.ts` |60s/60s|1|22|
| Prior no-config discovery | none |5s/10s|default automatic|22|

All three file sets are exactly equal:21 current oracle files plus `tests/plugin.test.ts`. Root resolution uses the repository directory correctly despite the imported config living under `oracles/`. No present test is lost by switching to explicit canonical globs. Those globs intentionally require future nested or differently named tests to be added to the canonical discovery policy; this is visible configuration, not a current omitted test.

Read the parent's actual `/tmp/overnight-default-integration.log`: `pnpm test oracles/integration.oracle.test.ts` finished990/990 passing in one file. This is parent execution evidence, not a second reviewer-run campaign. The reviewer did not repeat the browser campaign or run the whole default suite; actual config resolution and full discovery were directly probed independently.

## Risks and scope

The re-export avoids drifting duplicate timeout/worker values. Ordinary CLI filename filters and test-name replays still operate on the canonical include set. An explicit alternate `--config` or timeout CLI override can intentionally change settings; the README does not claim to prevent that.

One worker and60s budgets reduce accidental overlap caused by inadequate defaults. They do not cancel an async property after a genuine timeout, serialize concurrent invocations within a shared driver, or guarantee a history finishes within60s under arbitrary load. The README states this remaining limitation plainly. No cancellation bug-class closure is claimed, so the previously retained shared-page failure risk is not silently retired.

## Checklist applicability

- ORC-001/002/005/006/008/009/011/013/014/016: no new product law, semantic model, driver, checkpoint, boundary assertion, or oracle file is introduced. New product RED/mutant/second-formulation evidence is therefore not triggered by this config-only slice.
- ORC-003: executable laws are unchanged; config comments and README explain the runner behavior and its limits.
- ORC-004/007/015: history grammar, fixed/random routes, run budgets, states and constructed histories are unchanged. Actual discovery comparison verifies no existing oracle file was removed from ordinary execution.
- ORC-010: timeout cancellation is still a known harness limitation. This slice does not fulfill that outstanding obligation through longer budgets or claim it does; the limitation remains documented and actionable separately.
- ORC-012: this record pins reviewed files, actual probe evidence, parent-run provenance and unresolved limits. It is a runner review, not a full re-audit of every existing oracle.

No mirror unit tests were added for the one-line re-export. The executed config/discovery probe and actual ordinary integration invocation exercise the relevant boundary directly.
