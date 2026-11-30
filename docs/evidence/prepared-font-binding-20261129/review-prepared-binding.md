# Independent prepared-font binding review

Reviewed November 29, 2026, using `oracles-review`, glossary and checklist v1.
This is the metadata/SSR/portable-output slice. No browser interaction, install,
source edit, broad mutation campaign or canonical-tree write was performed.

Verdict: two actionable findings. The central authored-name/rendering-family
split fits the approved five laws. The saved 179/179 result is real bounded
evidence, but does not cover either omission below or real browser selection.

## 1. Shared alias accepts contradictory measurements of the same final face

The design requires a shared registration alias/slot to identify the same final
resource **and measurements**. `resolvePreparedFontSources` checks only unequal
resource strings at `prepared-font-family.ts:94`. The relation model repeats
that exact omission at `prepared-font-binding-model.ts:291`.

Smallest witness, executed against the real public constructor using an
in-memory esbuild bundle (no source modification): start from
`inputs({fault:"same-alias",synthetic:false})` and increment
`preparedSources[1].faces[0].measurement.xHeight` by 37. Body Face and Heading
Face both remain ready under `Private Body Face`, for the same slot and final
resource `final:0/400/normal`; their public `fontFace` results report x-height
414 and 451 respectively. The independent model also includes both as usable.
The browser can select only one actual resource/face; the two normalizations
cannot both describe it correctly.

Authority: PLAN laws 2/3 and design-review.md §2 explicitly define conflicting
reuse by final resources/measurements. ORC-002/013: production and model share a
missing semantic relation. Repair by adding metric-conflict histories across
the relevant metrics and both input orders, keeping identical shared metadata
legal. Derive the model's consistency through an independent record relation;
show RED before changing production. Parent has acknowledged this finding.

## 2. Inspection's provenance law checks list presence, not provenance

`prepared-font-inspection` says inspection and proposals retain source
provenance. Its check at `prepared-font-binding.oracle.test.ts:490–516` observes
only the authored first body label, prepared-record count, and warning
presence. It does not compare final faces/resources/measurements, rejected
requested identities/reasons, or source records inside context/responsive
reports. Its calibration removes the whole list, which catches list omission
but not provenance loss inside a retained list.

Distinguishing mutation, read from source rather than executed: in the
`describe` handoff, map ready records to `{...source,faces:[]}` and rejected
records to `{...source,requested:[]}`. All fields this property compares remain
unchanged, while the promised provenance disappears from inspection and
proposals. Direct Typography binding, build-output, and schema properties do
not receive through `describe`, so cannot cover this handoff on its behalf.

Authority: PLAN laws 4/5, the property's retained-provenance sentence, and
design-review.md §5. ORC-005/006: run but not checked. Repair by comparing
semantically complete source records at root, context, responsive and proposal
checkpoints, using the controlled input/model and allowing order/representation
freedoms. Add wrong-face, lost-request/reason, and context/responsive omission
calibrations, rather than merely checking list length.

## What holds in the reviewed slice

The generic named alias `serif` is now quoted, while ordinary fallback generics
remain generic and fallback order is preserved. Constructor reconstruction
passes original anchors plus prepared metadata through context and responsive
snapshots; it does not reprepare assets or feed final evidence back as original.
Valid subsets remove unsupplied original real slots. Explicit synthetic oblique
lineage is retained only through its exact normal resource and keeps its own
width evidence. Protected native-input matching uses effective final anchors.
Static-family output retains original identities and compares its portable
binding to independently hashed and parsed returned assets. MCP schema changes
preserve the new JSON metadata without claiming stdio/browser receiving.

## Checklist record

| Requirement | Outcome at this snapshot |
| --- | --- |
| ORC-001 | Approved transparent-source plan and existing source/context/code laws identified; no new product-policy choice found. |
| ORC-002 | Finding 1: shared missing metric-consistency relation in model and production. Direct numeric code formula and independent final-byte parsing are appropriate elsewhere. |
| ORC-003 | Responsibilities are literate and separate. Keep all history counts in step when findings add cases. |
| ORC-004 | Explicit finite bounds and axes recorded; finding 1 identifies the missing same-resource/different-measurement dimension. This is not an unbounded coverage claim. |
| ORC-005 | Constructor/context/snapshot, portable build and schema paths are exercised. Finding 2 leaves inspection provenance recorded but unchecked. |
| ORC-006 | Registered trace calibrations present. Stronger inspection corruptions and selected-source fault results remain necessary. |
| ORC-007 | Not a generated-campaign requirement: the reviewed properties use explicit bounded enumerations. No raw campaign workaround found. |
| ORC-008 | No lifecycle/state-machine change in this slice; selection is a pure input relation. |
| ORC-009 | Authored names, registration aliases, original resources and final resources remain distinct and use project terms. |
| ORC-010 | These drivers are synchronous except awaited asset preparation. No unowned browser/timer resources are acquired. Broader codec cleanup remains its existing separate work. |
| ORC-011 | Finding 1 supplies a concrete shared semantic fault; an independent alias/slot record-consistency formulation can distinguish it. |
| ORC-012 | This report records all requirements against named source hashes and retains limits; it is not a full artifact/browser audit. |
| ORC-013 | Missing metric-conflict witness in finding 1; existing absent/subset/duplicate/resource-conflict/oblique/generic-alias boundaries remain useful. |
| ORC-014 | Real final bytes are received at the portable builder boundary. Actual browser alias selection, paint and fallback loading remain later receiving work. |
| ORC-015 | Enumerated state reach is present in the saved green logs. New metric-conflict and inspection paths need corresponding declared/reached cases. |
| ORC-016 | Registration is through oracleProperty; no ordinary example tests were found in the three oracle files. |

The parent separately reports the selected gap command refused the whole-class
`Typography` ownership identifier before baseline; method-level ownership and
source-fault receiving are being repaired. This review does not count that
refusal as a kill or as completed gap analysis.

Reviewed hashes:

```text
prepared-font-family.ts c25e9bdd185c5013c882ffb0d8f9313fdca316802d092420c550397eab411e81
typography.ts 25d0c19701813db21fba8b7963b076dbf705ec3f1f84c88a306bfadc3f60ca24
prepared-font-binding-model.ts 7bd9914c3559c2e89ec05ca8c4924322bbf1609e7f13fd0bd5ddaaf07f2b97f3
prepared-font-binding.oracle.test.ts 4ca9f35e800f3e845bdbd8cc1477130000fffa2f0022b82d998f041e4787da44
project-inspection.ts 0351ea4878258d8a7d0ed6040ae4e23eeb7ee62c99447dd01a404306a3d466cc
```
