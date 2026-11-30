# Independent shadcn API/oracle review

Reviewed the new adapter and utility receiving oracle using installed
`@tanstack/oracles@6d05f05` `oracles-review`, glossary and checklist v1 in full.
This is a read-only independent review. No production or oracle files were
edited. Source snapshots and SHA256s are in `review-api-snapshot/` and
`review-api-hashes.json`; the working tree was uncommitted.

The initial slice is not ready: one controlled-premise defect is confirmed and
one adopted role consequence is absent from both the adapter and oracle.
The parent is repairing these and other independently reported findings. This
report does not judge the later repaired tree until a follow-up is recorded.

## A1 — controlled normal measurements use different exact size identities

Claim: `reference: native` supplies all semantic core sizes, leaving only extra
native Tailwind sizes missing. The missing-size result reports exact requests.
Authority: adopted exact-instance/evidence contract and this slice's scope
readiness law; Typography's public reference API keys measurements by exact
requested CSS pixel size.

The driver constructs table keys with `base * exp(step*log(ratio))`; the public
semantic request uses `base * ratio**step`. Those mathematically equivalent
expressions differ in floating precision. The model repeats the driver's
expression, so it assumes the premise rather than judging actual requests.

Run evidence: `probe-api-normal.{ts,mjs,json}` exercises the real public
Typography constructor, `getReferenceSizes`, `referenceStatus`, and
`createShadcnThemeOptions` without a browser. All12 combinations of sizes
14/16/17.5/20 and ratios1.5/2/2.5 have unexpected missing semantic keys. At
16px/ratio2 the core reports four missing sizes, including
11.313708498984761. Supplying the exact public request values makes all12 core
statuses ready; extra native missing requests correctly remain. The parent's
full baseline independently reports the same mismatch as an oracle failure.

Repair: the controlled provider should measure/key values returned by the
public request API. The independent model should derive exact semantic requests
from the adopted fractional-scale expression `base * ratio**step`, rather than
copying the provider's alternate expression. Keep exact evidence matching.
Once aligned, compare returned missing-size identities exactly; the current
1e-7 tolerance is broader than the stated exact-request contract. The general
repair retains all size/ratio axes and constructs partial evidence, rather
than pinning one example or dropping the native-missing state.

Status: confirmed; parent repair/recheck pending.

## A2 — native dialog heading loses authored header color

Claim: the DialogTitle is the authored heading role at Tailwind native lg size.
Authority: the slice's preimplementation design explicitly lists authored
family/weight/color as semantic role inputs; shared integrations preserve the
heading role's authored color. The real registry DialogTitle supplies no color
utility of its own.

Run evidence: `probe-api-color.{tsx,mjs,json}` builds a small real receiving
React tree with official shadcn Dialog/Content/Title and the public adapter.
With body `#15365a` and heading `#a23147`, Chrome computes semantic h1 color
`rgb(162, 49, 71)` and DialogTitle color `rgb(21, 54, 90)`. The native title
inherits body color because its adapter declarations include heading family,
weight, normalization and leading but omit heading color. No Tailwind utility
is needed to reproduce this inheritance error; the actual registry components
were mounted in the probe. The original sandbox browser-launch failure was a
setup failure, followed by one successful isolated browser probe; it is not
counted as an oracle rejection.

The oracle cannot detect this: UtilityPlan has no color axis, its observer
records no color, and the check has no color comparison. The smallest general
repair varies body/header colors, records actual computed colors at root and
portal, and checks authored heading color for semantic and native heading roles.
Preserve explicit native Button foreground and DialogDescription muted tokens;
this finding does not authorize replacing each host's color system.

Status: confirmed; parent repair/RED/GREEN/mutant evidence pending.

## Reconstructed independent prediction

At base16px, body leading1.45, heading ratio2, density1: semantic h1 is32px with
35.2px line height; native text-lg/DialogTitle is18px with19.8px heading line
height; native text-sm is14px with20.3px body line height. One native spacing
unit is23.2/4=5.8px, so gap4=23.2px and h9=52.2px. These predictions follow
authored relationships plus independent Tailwind native facts, without reading
production tokens. The oracle checks actual root and portal size/family/weight,
source-matched lowercase geometry, line height, spacing, button baseline/frame,
native input editing, and nested/neighbor scope sizes. The18/32px native
hierarchy versus semantic32px distinction is meaningful and not forced into
equal token numbering.

The source normalization check uses independently loaded outline anchors and
actual DOM cap geometry. It does not infer exact-face evidence from production
status. Missing native500 faces remain visibly unverified, while other role
checks remain active. Core composition through Base UI is a production reuse,
not model reuse; Base UI's own oracle separately owns the reused core.

## Other review challenges

- The receiving reviewer independently reported native Input's inherited body
  weight being replaced by400, and the portal-inside-prose premise putting
  `.type-prose` on the scope root rather than a descendant. Those findings are
  recorded by the parent in the shared review ledger and are not duplicate
  independent confirmations in this report.
- The factory's `nativeInputGeometry: unverified/decorated-editor` is honest.
  Translating a decorated input moves its border; no general font-asset/native
  paint law is claimed here. The check requires this unresolved state.
- Complete-normal ready rendering, arbitrary utility/custom overrides,
  selectable input types, other registry versions, cross-browser and all-glyph
  paint remain outside the bounded receiving claim. Those are evidence limits,
  not acceptance of an observed in-scope survivor.
- Native ordinary utility leading overrides are mentioned in the design but
  not generated. The oracle currently limits arbitrary utility overrides.
  Align those words when writing the user-facing certificate, or add a finite
  explicit-leading utility axis if that behavior is intended as certified.

## Checklist outcome at the reviewed snapshot

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Adopted shared integration authority and bounded limits are named. A2 shows an omitted neighboring role consequence. |
| ORC-002 | Native text pixel facts, arithmetic model and outline observations are independent. A1's provider/model shared expression incorrectly assumes an exact premise. |
| ORC-003 | Contract, grammar, model, receiving path and check remain distinguishable. Color promise/prose/observable need alignment. |
| ORC-004 | Size/ratio/leading/density/font/weight/profile/viewport/options/order/portal/override/update/evidence axes have distinct contributions. Primitive grammar excludes nearby invalid zero base/ratio. No grammar narrowing observed. |
| ORC-005 | Public factory runs in Node; real registry components and Tailwind compile receive its plain packet. Both update phases are checked. Color is currently unobserved. |
| ORC-006 | Four trace calibrations and nine authored production faults are present. Parent campaigns are ongoing; this review does not assert final kills. A1/A2 need repaired campaign evidence. |
| ORC-007 | Same registered property carries fixed20261123 and random runs25. No budget reduction observed. |
| ORC-008 | No new stateful semantic model; two phases are independent predictions from immutable authored histories. No state merge/split requires justification. |
| ORC-009 | Names correspond to domain reference size, native spacing, source roles, frame and scopes. Model `unit` explicitly combines body rhythm/density/native4px request. |
| ORC-010 | Uses the separately reviewed browser-history ownership/cleanup collaborator and captures page errors. Runtime/setup failures throw rather than impersonate law kills. No competing full campaign was launched by reviewer. |
| ORC-011 | Independent public-API normal-request reconstruction and actual shadcn heading color probe distinguish the shared faults. |
| ORC-012 | Findings, precise snapshots/hashes and focused raw evidence are retained here. Parent must version final evidence alongside its final reviewed tree before claiming completion. |
| ORC-013 | Native767/768 responsive input boundary, density0, missing/native/header evidence, distinct heading/native text and explicit controls have constructed distinguishing histories. A1 corrupts the claimed partial-reference premise until repaired. |
| ORC-014 | Uses real Tailwind compiler/registry receiving source. Controlled normal-table premise is explicit and complete-normal rendering remains unresolved. A1 is a concrete handoff defect. |
| ORC-015 | Required mixed/fractional/profile/mobile/desktop/default/weight/update/native-size and missing-evidence states are constructed. Existing portal-inside witness needs the receiving review's premise repair. |
| ORC-016 | No standalone unit tests or concrete example assertions in oracle files. Reviewer probes are external diagnostic evidence. |

No recommendation is made to change the frozen human font study, apparent-size
algorithm, authored line heights, or general native-input paint boundary.
