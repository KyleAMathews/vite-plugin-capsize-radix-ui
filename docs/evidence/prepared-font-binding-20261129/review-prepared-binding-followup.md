# Prepared binding review followup

November 29, 2026. Bounded re-review of R1/R2/R3 after the fixes. No actionable
findings remain in those fixes. Original findings and hashes remain unchanged
in `review-prepared-binding.md`.

## R1 — addressed

Production now compares resource identity and all measured geometry fields for
each shared alias/slot, rather than only the resource string. The model uses a
different formulation: group registration records by alias/slot and require a
single resource/measurement record. Histories vary cap height, x-height, UPM and
visible width, both input orders and explicit-synthetic modes; lawful identical
shared aliases remain present.

I independently reran the real constructor in an in-memory esbuild bundle for
the lawful sharing neighbor and reversed x-height-conflict witness. Lawful
sharing keeps both families ready with the same final resource. The conflict
leaves the unrelated Code Face ready and returns both conflicting families to
their original resources with unverified status. The model independently agrees.

## R2 — addressed

The inspection check now compares complete ready face records or rejected
request identities/reasons, allowing record order to vary. It checks root,
named context and each responsive report for both current inspection and
proposed inspection. The six corruptions target retained-list face/resource
loss, context/responsive loss, and rejected request/reason loss. This observes
the contents that the original list-length check missed, without fixing exact
generated reason wording or record order.

## R3 — addressed

The owning constructor/context/snapshot/family/face methods and resolver now use
accepted function identifiers. The selected source-fault run reached baseline
and registered comparisons, rather than stopping at ownership validation.

## Evidence and limits

Read the saved 248/248 green JSON and selected-gap summary/stream. The latter
reports 14 authored mutants killed by registered laws, zero crashes and zero
selected gaps; it is explicitly a partial run. The retained RED had 48 semantic
failures before the conflict repair. No fresh whole-function automatic mutation
or browser certificate follows from this bounded review.

The original checklist table remains applicable, with ORC-002/005/006/011/013
findings addressed by the relation, expanded histories, full provenance checks
and selected receiving. ORC-014's actual browser alias/geometry/paint and font
loading boundaries remain the separate work identified in the plan. Existing
asset-parser/codec broader coverage gaps remain outside this followup and are
not closed here.

Reviewed hashes:

```text
prepared-font-family.ts 5b25a14ab92689ca0758e690b50c6e720bd5cfddc5fc54cf250cca12118517e9
prepared-font-binding-model.ts c67f875e74fc481038943df377d8dfacbf70ebc305cd0ea8c386421ee0d3b51c
prepared-font-binding.oracle.test.ts a047a83367170f75e4b136a2eb4cb960bb80c9a287ab83b44b8a75af6868470c
```
