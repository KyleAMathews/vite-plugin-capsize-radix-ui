# Independent devtools state-oracle recheck

November 23, 2026. Follow-up on findings S1 and S2 only. Applied installed
oracles-review, glossary and checklist v1. No production or oracle source was
edited for this assigned recheck. The separate native acquisition verdict is
unchanged; reusable panel and packaging remain separate reviews.

## Verdict

S1 (state-oracle typing) and S2 (expected-model/input metadata aliasing) are
repaired in the reviewed state boundary. No remaining source/input alias found
between the independent expectations and the objects passed to production.
This conclusion is bounded to the flat preset-selection contract and declared
histories; it is not certification of the React panel or font rendering.

## Independent reconstruction and source trace

Starting with Inter/Inter at preset a, selecting Lato/Fraunces preset b must
produce Lato/Fraunces. A body override Work Sans stays Work Sans while the
heading follows Fraunces. An override Lato that becomes b's default follows
Inter again when selecting a. Opaque preset title/description values must
remain what the caller supplied, both on the retained inputs and output.

The model represents effective font and current default per role, predicts
each selection independently, and builds its own fresh metadata-bearing preset
objects. The driver separately creates the production target and captures
`targetBefore`, `targetAfter`, input before/after and returned output. Successful
observations are deep cloned at each call, so later selections cannot rewrite
previous checkpoints. No model observation or prediction shares a mutable
preset object with production. Shared fixture construction describes inputs;
it does not call the production transition or provide production-derived
expected values.

## Run evidence

- Direct registered state oracle: 21/21 tests pass, fixed seed20261123 and
  random campaign, all five constructed regimes reached with two bases each.
  Raw: review-state-baseline.log.
- State-only TypeScript compilation passes. Raw: review-state-types.log;
  configuration: review-state-only.tsconfig.json. The aggregate state config
  also includes the concurrently edited panel; its temporary panel errors are
  outside this typing verdict and were reported separately to the parent.
- Independent copied-source baseline: 21/21 pass. Raw:
  review-state-isolation-baseline.log.
- Independently replayed the ORIGINAL metadata fault in the isolated copy:
  setting `preset.title = "Selected theme"` for the mixed target. Registered
  law `overrides` rejects it at checkpoint `selected` in the fixed defaults
  route and neighboring override/mixed/becomes-default/reselection routes.
  Raw: review-state-metadata-rejected.log. This is an assertion failure through
  the intended law, not a setup failure or production crash.
- Parent's retained complete selected state audit independently read:
  state-isolated-audit/summary.md reports21checks,7/7faults rejected,0gaps.
  My independent replay above establishes the original alias fault specifically;
  it does not claim a second whole seven-fault campaign.
- Current state source, oracle, type config and authored fault hashes match
  review-state-hashes.json at report creation. Original survivor report remains
  review-metadata-gap-final/summary.md; no failing evidence was overwritten.

## Checklist assessment

ORC-001/002/003: existing authority and flat-preset limits retained, independent
expectations now isolated, law/model/driver/check distinguishable. ORC-004:
metadata now varies as an opaque string; finite roles, numeric controls and
1–8 selections remain; empty selections/out-of-range preset indexes excluded
by construction. ORC-005/010: real function called, input/output/target values
captured at every call, errors serialized, no asynchronous resources involved.
ORC-006/007: existing calibration passes clean; original mutation rejected by
the registered fixed-seed law, random and fixed campaigns both pass clean.
ORC-008/009: effective value and current default are needed to distinguish the
becomes-default continuation; metadata is retained input data, not new state.
ORC-011: original shared-mistake challenge is resolved by separately rebuilt
inputs and deep snapshots, then directly challenged by the same corruption.
ORC-012: raw original survivor, final selected audit, independent replay and
hashes retained. ORC-013/015: constructed override/default/mixed/becomes-default/
reselection witnesses distinguish the conditional; reach is explicitly printed.
ORC-014: no real font/React handoff is claimed by this pure state boundary.
ORC-016: all judgments in the oracle are registered properties; scratch copies
are diagnostic replay, not added ordinary tests inside an oracle file.

## Remaining limits

No UI event delivery, async font loading, CSS geometry, arbitrary nested recipe
metadata or all-values TypeScript-domain certification is inferred. Panel and
package verification must finish independently. No newly changed law is needed
for this isolation repair; the original caller-value preservation rule decides.
