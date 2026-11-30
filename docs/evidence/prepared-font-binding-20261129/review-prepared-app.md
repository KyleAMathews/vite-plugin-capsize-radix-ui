# Prepared-font actual-App receiver review

Reviewed November 29, 2026 with the installed `oracles-review` skill, glossary
and checklist v1. This is a bounded read-only review of the actual-App receiving
slice. No browser interaction, install, mutation run, broad test campaign or
canonical source edit was performed. Parent was sent all findings while this
review was in progress and has confirmed their repair plan.

The constructor/family projection and parsed final-byte reference are useful.
The saved final Firefox result has30/30passing checks, as do the earlier
Chrome/WebKit results, but the receiver at this snapshot does not yet establish
its native-source and outer-frame claims. The comparison-helper path itself
is supported. Three actionable source-read enforcement findings follow.

## 1. The source observation bypasses the native providers

**Claim:** actual four-provider components select the supplied final source once.
**Authority:** PLAN laws2/4 and the actual-App oracle opening promise; approved
end-to-end prepared-font plan.

The driver reads family, physical size, line height and box geometry only from
`[data-testid="normalized-reference"]` (oracle lines292–317). App places that
control after `</IntegrationProvider>` and styles it directly with `theme.scale()`
and `theme.fontFamily()` (`demo/main.tsx:658–690`). Native button and editor
observations contain only heights; `bodyReady` and `inputReady` are engine
metadata, not native computed source selections.

**Distinguishing witness:** keep the public family helper correct but emit the
ordinary/original family for native MUI typography or a protected input. Keep
its authored frame height. The comparison control still selects the final alias,
all reported metadata stays ready, and both recorded native heights can stay
unchanged. Nothing in the present check observes the wrong native face.

**Evidence status:** read from the exact driver/App/provider source. No source
fault was executed by this reviewer; this is an enforcement gap, not a claim
that current production is selecting the wrong native source.

**Repair:** observe actual elements within `.app-preview`: native body and heading,
button label and editor family/size plus exact-source controls. Editors need the
protected-input alias/provenance chain, not the ordinary alias assumption. Keep
the outer comparison helper as a separate control. Add corruptions/source faults
that lose native family selection while preserving helper output and heights.

## 2. The outer-frame law compares the inner editor

**Claim:** route changes preserve native outer control frames (oracle lines20–21,
geometry law). **Authority:** existing shared control/focus ownership and
`docs/component-integrations.md:467–471`.

`inputHeight` is read from `.project-search input` and compared across routes
(oracle lines302/323/435). For Radix, MUI and Base UI that is the inner editor;
its decorated outer frame is a different node. The integration contract permits
the editor to use its native internal line height/available frame space while
the frame remains authored. Shadcn is different: its input is its decorated frame.

**Distinguishing witnesses:** changing only the outer wrapper's height is missed
if the editor is unchanged. Conversely, expanding the inner editor to protect
fitting ink inside the same frame is rejected even though the stated outer-frame
law allows it.

**Evidence status:** read from driver selectors and actual provider markup.

**Repair:** record each host's actual decorated frame (Radix TextField root,
MUI InputBase root, Base UI `type-control-frame`, shadcn input) and compare that
height. Retain editor height diagnostically without imposing a new invariant.
Use frame-only and editor-only corruptions to distinguish the ownership rule.

## 3. Requested asset hashes are not yet linked to the selected registration

**Claim:** the selected source is the exact supplied final resource, rather than
only a visually compatible font. **Authority:** PLAN laws2/5 and the selection
property's exact-source wording.

The build/session records hashes for emitted and requested artifacts. The check
compares the final file's parsed hash with its declared resource, plus the helper's
CSS family/size/Canvas width, but does not connect the selected alias/slot to its
`@font-face` URL and require that final asset response.

**Distinguishing witness:** register prepared Inter's alias with the original
Inter asset. Those files can retain the same outlines/UPM and produce the same
helper size/Canvas/line geometry, while all metadata still identifies the prepared
resource. The file/hash comparison still parses the intended final file from the
build assets, independently of what the browser's registration references.

**Evidence status:** source-read receiving gap; no registration fault executed
by this reviewer. It is related to finding1 but has a distinct resource-identity
observation and should remain separately accounted for.

**Repair:** retain a registration alias/weight/style→URL mapping and connect the
actual native family to the hashed final file received through that URL. Include
the protected-input registration/resource chain. Canvas remains a useful shaping
control but cannot by itself identify bytes when fonts have identical geometry.

## Independent reconstruction and what is sound

From the approved size/leading law, Josefin R18.5/L1.45 has26.825px authored
line height and53.65px for the two-line comparison control. Parsing the prepared
fixture's x414/UPM813 and mean glyph width402.33613445378154 gives an independent
requested physical size18.50426217580149px. The saved Firefox receipt reports
18.5px for both the actual helper and its direct ordinary-CSS control. Original
CSS reports22.7667px for both actual and direct control. Canvas advances agree.
This supports treating native CSSOM rounding as a premise supplied by the direct
control, while preserving the0.002px comparison; it does not require weakening
production sizing or blaming browser history-dependent behavior.

Source projection is additive: the actual App and modules build stages each
must load the projected Typography, prepared resolver and existing native source
once; the identity records disk/received/transformed hashes. Constructor/family
source faults still need their own executed receiving result before a browser
mutation claim. The optional source map does not alter default callers. The two
new controlled `native`/`received` globals restore the real build function's
premises to the failure/cleanup receiver rather than changing its law. The saved
cleanup-neighbor result245/245passes.

The per-history immutable result cache shares one real trace across the two law
views; trace corruptions clone it. That is coherent for these pure comparisons
and is explicit in the source. It should not be described as independent runtime
re-execution for every property. Cleanup retains page/browser/build failures and
session response/hash diagnostics; no concrete cleanup regression was found.

## Checklist record

| Requirement | Outcome at reviewed snapshot |
| --- | --- |
| ORC-001 | Approved source/geometry authority and finite limits are present. Findings1/2 identify observations weaker than the stated native claims. |
| ORC-002 | Parsed outlines, direct size control and raw final-font shaping avoid deriving scale from emitted CSS. Finding3 leaves the exact registration premise unresolved. |
| ORC-003 | Responsibilities and limits are literate and distinct. Native-selection wording needs the findings repaired before it is substantiated. |
| ORC-004 | Explicit finite three-font/four-host domain; no generated-history coverage claim. |
| ORC-005 | Actual App runs, but findings1/2 expose wrong or missing native observations. |
| ORC-006 | Double-size and frame-height trace corruptions exist. Final native/registration faults remain pending and are not claimed as kills here. |
| ORC-007 | Fixed/random campaign requirement is not triggered by the explicit finite enumeration. |
| ORC-008 | No stateful abstract model is introduced. Three settled route checkpoints are explicit. |
| ORC-009 | Original/prepared assets, aliases, authored reference size and physical size remain distinct. Finding2 requires the editor/frame distinction in observations too. |
| ORC-010 | No concrete failure-preservation/cleanup regression found; saved controlled receiving neighbors pass. |
| ORC-011 | Direct native size control is a useful second formulation for CSSOM rounding. Exact registration handoff remains a distinct missing premise. |
| ORC-012 | This report records the snapshot and its limits; no full browser or bug-class certificate. |
| ORC-013 | Current native-source and frame witnesses are insufficient; repairs and distinguishing corruptions are stated in findings1/2/3. |
| ORC-014 | Real parsed final bytes and the real App supply important premises. Findings1/3 leave native selected-source/resource linkage open. |
| ORC-015 | Declared host/return reach is present in saved results. It does not replace the missing observations. |
| ORC-016 | Registration uses oracleProperty with no ordinary example tests. |

Reviewed hashes:

```text
oracles/prepared-font-app.oracle.test.ts bafa4b072ab9150ece88e366b1cf23bfa9c2e5e426565d9defb07a72555a3650
oracles/demo-app-source.ts d0fab270be1bcced5b1f52c975c418b901cbde137f70730d21d27a236644c9b3
oracles/demo-app-session-fidelity.oracle.test.ts 2de1a75704d1dd45597438a016cf6b501d55d6c1a088c6ebc36d13ca144311ef
demo/main.tsx 73b9a14eb109ff04d1c3e9b5b02341847f8262a54bb32dbca86aef7a2500b740
```
