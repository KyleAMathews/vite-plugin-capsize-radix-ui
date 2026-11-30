# Independent audit-capture review (append only)

## Initial review, 2026-11-23

Read current installed oracles-design, oracles-review, checklist v1 and glossary
in full. Reviewed the enforcement repair against the earlier576-check audit's
raw evidence. That audit's57 kills,8 factory crashes and1 native-scope survivor
are retained; crashes and survival are not credited as semantic kills.

The precise factory capture and mixed-host premise are sound. One new
implementation-freedom defect in the structural check needs repair before this
enforcement slice is complete: the opaque label class literal is constrained.
Parent notified and agreed this freedom must be preserved. No repository files
were edited by this reviewer. Current source/hash snapshot is retained in
`review-api-capture-snapshot/` and `review-api-capture-hashes.json`.

### Capture classification

The try/catch in `callFactory` encloses only `invoke()`. Main/neighbor/nested/
foreign factory results are represented as returned/threw receipts. A malformed
return is not sent to React when it cannot mount; the scope-readiness check
compares receipts before the null-render bypass. Browser creation, Vite/Tailwind
build, loaded-font setup, page evaluation and cleanup stay outside this catch.
Their failures flow to the existing setup channel and the check throws instead
of reporting a law violation. No generic catch reclassifies those failures.

Focused diagnostic `probe-capture.cjs` extracts the actual current TypeScript
helper and check AST, transpiles it without rewriting either body, and exercises
16 outcomes: Error throw, undefined throw, undefined return and malformed return
for each of main/neighbor/nested/foreign. Every outcome is captured, cannot
mount, and is rejected by scope readiness with `result: null`. A separate
browser-setup-error observation throws the runtime/setup failure. The diagnostic
uses a small pass/violation representation to identify the check's branch; it
is not claimed as an official registered mutation kill. Raw receipts/verdicts
are in `probe-capture.json`. Existing bound thrown/malformed calibrations now
target the scope law; they retain the rendered observation to show receipt
judgment comes first.

### C1 — label-props literal rejects an allowed implementation

Claim challenged: a ready public packet must return
`labelProps.className === "type-control-label"`.
Authority: the public API tells callers to spread opaque labelProps; adopted
law promises protected geometry, not that internal CSS class spelling. Requested
root/portal class identifiers and scope markers remain distinct obligations.

Run witness: real public adapter packets and actual shadcn Button in Chrome.
Consistently changing only the label class and its matching emitted CSS to
`independent-label` preserves frame height42px, label height22.90625px, label
top9.296875px and reference baseline25.84375px exactly. Reversing that class
rename restores the original CSS byte for byte. Nevertheless the current
source-extracted scope check reports `ready factory packet differs` solely
because of the label class spelling. Evidence is
`probe-api-label.{tsx,mjs,json}` plus `probe-capture.{cjs,json}`.

This is an ORC-002/004 freedom problem, not missing typography behavior. The
small general repair checks labelProps' transportable structural shape and
leaves its semantic effect to the existing placement law. Do not modify the
public adapter or native control policy to force this literal.

Status at initial report: confirmed; parent repair pending. The active audit
was stopped or being stopped by the parent to avoid certifying this constraint.

### Mixed-host scope premise

The new foreign scope uses the real public Base UI factory with14px/21px/Inter
400 and a marked root inside the outer shadcn theme. A slot-shaped ordinary span
has no closer native shadcn title rule, so a missing outer native boundary can
no longer be hidden by an inner shadcn packet's own declarations.

Independent public-API Chrome probe confirms the premise: intact boundary gives
14px/21px/Inter400; replacing only the outer native `@scope` boundary with the
authored fault's unreachable selector changes it to14px/24.75px/Georgia700.
The oracle observes those family/weight/line consequences against independent
authored14/21/400 expectations. No actual Base UI native component contract is
claimed from the deliberately ordinary span. Raw evidence:
`probe-api-mixed-scope.{tsx,mjs,json}`.

### Preservation and checklist account

`probe-capture-preservation.json` uses AST comparisons against the previous
reviewed snapshot: arbitrary, base witness and mathematical model are unchanged;
runs25, bases1 and fixed seed20261123 are unchanged. All19 previous constructed
expressions remain; one mixed-host construction and required state were added.
No font-study, apparent-size, leading, spacing or native-input policy changed.

| Requirement | Current finding |
| --- | --- |
| ORC-001 | Reuses structured readiness/scopes and the four adopted laws; no fifth no-throw law is needed. |
| ORC-002 | Independent arithmetic remains unchanged. C1 overconstrains an opaque representation and needs structural repair. |
| ORC-003 | Opening prose now describes structured valid-call returns; factory receipts/rendered results/setup channels are explained beside code. |
| ORC-004 | Original axes and constructions preserved; mixed-host path widens enforcement. C1 must preserve permitted label naming. |
| ORC-005 | Named public factories actually run; exceptional or malformed results are observed before rendering can hide them. |
| ORC-006 | Thrown/malformed calibrations are bound to the scope law.16 extracted diagnostic cases confirm branches; final registered audit classifications remain required. |
| ORC-007 | Fixed/random25-run campaigns and direct replay retained. Active final audit must finish after C1 repair. |
| ORC-008 | No mutable semantic model state was introduced or merged. Receipts are observations of actual calls, not an expected state machine. |
| ORC-009 | Factory receipt and rendered result explicitly split API return from receiving render; setup remains independent. |
| ORC-010 | Catch boundary remains precise; browser/build/cleanup errors cannot count as captured factory kills. Undefined throw is preserved. |
| ORC-011 | Independent public CSS alpha-renaming exposes C1; actual mixed-host DOM distinguishes the previously masked native-scope fault. |
| ORC-012 | Raw failed audit, append-only findings, snapshots/hashes and focused evidence retained. Parent must version final evidence. |
| ORC-013 | Intact versus lost native scope produces distinct computed foreign role; valid versus thrown/malformed receipt separates ready-call contract. |
| ORC-014 | Real public Base UI packet supplies the foreign marked scope. Native-slot-shaped span tests outer scope isolation, not an invented Base UI title role. |
| ORC-015 | Mixed-host state constructed; original required orders/locations/500face and other states retained. |
| ORC-016 | No unit tests inserted in oracle files; diagnostic extraction/probes remain outside oracle source. |

Design notes were written before these enforcement edits and identify the
three-plus-gap trigger, parts, adjacent forms and preservation. Production
adapter is unchanged in this enforcement repair. General browser/OS/font paint
limits from earlier reports remain; no limit is used to close an observed gap.

## Label repair recheck and C1 continuation

The parent removed the literal label class check. The new condition requires a
non-null non-array object; actual geometry still supplies the semantic label
obligation. Reusing the source-extracted probe confirms the consistent renamed
label receipt now passes, while all16 throwing/malformed factory cases remain
rejected by scope readiness and browser setup remains outside law comparison.
Evidence is separately retained in `probe-capture-followup.{cjs,json}`.

The same representation issue remains for exact whole root/portal class string
equality. A packet containing `type-main independent-root` and
`type-main independent-portal` retains both requested scope classes and markers;
the generated selectors still match. The extracted check nevertheless rejects
it solely for the extra class. Existing rendered assertions already use class
membership. The structural receipt should likewise require the requested class
as a member, leaving extra internal classes free. This continuation is included
in `probe-capture-followup.json` as `extraClassVerdict`; parent notified. It does
not relax the requirement to carry the requested class or scope marker.

## Final capture-source recheck

No remaining capture/API-model blocker found in the final reviewed source.
C1 is repaired: label props are structural; root/portal requested classes use
membership instead of whole-string equality. The source-extracted check now
accepts both the consistently renamed label and the extra internal classes.
All16 Error/undefined/malformed factory outcomes still fail scope readiness,
and the browser-setup observation still throws outside law comparison. New
evidence is separately saved in `probe-capture-final.{cjs,json}`. Initial
diagnostics and reports were not overwritten.

A separate controlled collaborator probe executes the exact extracted current
driver function and actual history cleanup/description helpers. The first mount
succeeds; the second throws a browser error. The runtime result retains the
first completed phase and all four of its factory receipts, exposes the later
browser error, clears the fixture once and removes its page-error listener
once. This confirms earlier completed observations are no longer discarded by
the runtime catch. The check continues classifying this result as setup, not a
semantic kill. `probe-capture-history.{cjs,json}` retains the controlled inputs
and observations. The failing phase's local receipts are not published until
its mount completes; this probe does not claim those receipts survive.

Final reviewed files and hashes are in `review-api-capture-final-snapshot/` and
`review-api-capture-final-hashes.json`. ORC-002/004 implementation freedom is
restored; the initial checklist account otherwise stands, with ORC-010's
completed-phase retention now independently checked. No production adapter
change was needed. The parent's `capture-final-audit` is still active; complete
registered baseline/calibration/fault results remain required before the full
slice receives a final mutation certificate. Native input paint and the other
previously stated receiving limits remain unverified.

## Completed full-audit evidence and final verdict

Inspected `capture-final-audit/summary.md` and machine-readable results for run
`1e0779a24718`, seed20261123. The complete baseline passes604 checks with0
failures and0 skipped. All66 faults, including11 authored faults, are rejected
by registered laws on reproducible routes. There are0 production crashes,
0 gaps,0 excluded entries and0 nondeterministic routes; the result is final,
not provisional. The selected adapter source has an owner and no unowned-source
warning is reported. These counts are for the named initial adapter boundary.

Compared mutation keys with the preserved first full audit: all57 earlier kills
remain killed. All eight former factory crashes are now rejected by scope
readiness, as is the earlier native-scope survivor. These are new semantic
rejections from precise observed factory outcomes and the distinguishing
mixed-host receiving path, rather than relabelled setup failures. The lost-label
fault is rejected by actual control placement, while the independently tested
consistent label rename remains allowed. First-reject counts are42 role,
19 scope,4 rhythm and1 placement; every law has a distinguishing fault.

Verified every current reviewed source/driver/oracle/fixture/mutant hash still
matches `review-api-capture-final-hashes.json`. Machine-readable audit comparison
and evidence-file hashes are retained in
`review-api-final-audit-verification.json`. The first failed audit and stopped
intermediate run remain unchanged as history. No source edits or additional
campaigns were made for this final review.

Final verdict: the reviewed capture/enforcement repair and bounded initial
shadcn adapter have no remaining supported blocker. ORC-006/007's previously
pending complete campaign evidence is now satisfied; earlier checklist outcomes
and the allowed-representation recheck stand. The parent will archive exact
sources, reports, focused probes and campaign records in the versioned evidence
record for ORC-012. This verdict does not certify complete-normal ready
rendering, other registry/component versions, arbitrary utility/CSS overrides,
Select, cross-browser/OS behavior or native input paint. No claim extends beyond
the finite initial shadcn receiving boundary documented above.
