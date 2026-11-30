# Independent mixed-scope history/driver review

November 23, 2026. Initial review snapshot; author is extending observations
in response. Read-only review: no production, oracle, docs or study edits.
Skill, checklist v1 and glossary read in full. Hashes: review-history-hashes.json.

## Contract reconstruction and independent witness

Authority is the adopted shared integration scope decision by Kyle Mathews
(KyleAMathews),2026-11-21/22, preserved in the frozen plan and neighboring
component-integrations.md root/portal/nested-theme promises. From that contract,
phase1 changes only the parent: outer nominal18.5px, line24.05px; inner remains
14px, line21px; unchanged neighbor remains15px, line24px. Parent-owned portal
must use the parent values even inside the neighbor's prose. Phase2 changes only
the child to16.5px,21.45px. Phase3 restores original parent/child values.

The model predicts this directly from authored inputs, without production
imports or emitted CSS/tokens. Fixture mounts actual providers/components and
CSS in the browser; it captures each phase before the next update. Check walks
all four retained snapshots. A late final-only check does not erase earlier
snapshots. No model-copying or unapproved typography law was found.

## Findings

### S-H1: profile and flow independence are promised but unobserved

Claim: scopes keep their authored typography, including profiles and nested
flow geometry (frozen plan, component integration contract). Current scopeInputs
varies compact/regular/extended, but area() records only computed nominal
font-size, line-height, family, color, weight and root rhythm. No profile custom
properties, protected bounds, offsets, margins or container geometry reaches
the comparison.

Concrete witness: outer extended profile with inner compact profile, with
outerLast=true. A stylesheet leaking only the outer padding-block-start/end
and --type-before/after-offset into the inner paragraph leaves every recorded
field equal, while protected box size/reference placement changes. Profile
leakage is therefore outside this oracle's observation despite its input axis.
Evidence status: direct source trace, not a registered mutant kill. The author
acknowledged and is adding isolated-vs-nested geometry observations. Repair:
record protected role boxes and composition placement, compare to an independent
geometry formulation or an explicit scoped-vs-isolated relation across phases.

### S-H2: real Base UI/shadcn controls run without substantive observations

The fixture mounts BaseButton and ShadcnButton but passes neither returned
control/label props nor a protected label, and area() records no button. Removing
or leaking the Base UI control CSS or shadcn button font-adjustment rule cannot
change an observation from these controls. Their existence alone does not
attest cross-scope control behavior.

Evidence status: source trace. The author acknowledged and is adding returned
props and protected-label observations. Repair the grammar/observations so native
button labels participate at every area and update checkpoint. Do not cite
unobserved button presence as a receiving witness.

### S-H3: failed fixture cleanup can return a contaminated page to reuse

renderMixedScope catches the primary/cleanup aggregate inside histories.run
and returns {ok:false}. createBrowserHistory sees a successful use() return and
places its page session in the idle slot. Thus a page whose fixture.clear()
failed can be used by the next history.

Controlled probe of the actual browser-history helper with precisely that
catch/return pattern confirms: first result preserves both receiving and clear
errors; closed=0, retainedSessions=1; second history receives the same id1;
after final close, closed=1 and retained=0. Files:
review-cleanup-probe.mjs/.json. This is a controlled lifecycle witness, not a
browser receiving test or mutant kill. It demonstrates reuse after failure,
not an erased first law failure. Move data conversion outside histories.run,
or explicitly retire sessions for failed use/cleanup outcomes. Keep partial
observations and primary/cleanup distinctions.

### S-H4: helper ownership and full-audit claim need alignment

Current owns lists toString and entire adapter modules, omitting the new shared
scope-styles.ts helper. green-scope explicitly supplies only that helper source
and reports103baselinepass,1/1generatedfaultrejected,0gaps. This is useful helper
and receiving evidence; it does not audit all adapter readiness/control/native
utility branches. Add the helper to ownership and use neighboring oracles for
the broader source audit. Retain original defects as mutants as the plan says.
Evidence status: source/retained-report review, not my rerun.

## Checklist and order of work

ORC-001: adopted authority and bounded host/browser domain are identifiable.
ORC-002: arithmetic model independent; isolated geometry relation should remain
independent of production-selected outputs beyond its stated trusted boundary.
ORC-003: responsibilities/prose are readable; geometry/control claims await
S-H1/H2 observations. ORC-004: full100-case Cartesian host/order/portal domain
is reconstructed without filters; finite invalid host excluded. Inputs are
bounded, intentionally distinct. Profile ablation currently reveals S-H1.
ORC-005: actual browser providers/styles receive packets; four snapshots checked;
S-H1/H2 are missing public observations. ORC-006: trace-corruption calibration
present; retained helper run rejects1mutant; original-defect mutants/full audit
still needed for closure. ORC-007: finite enumeration rather than important
random property, so fixed/random generator requirement is not triggered.
ORC-008: no temporal model state added; phase is authored input and reset is
observed. ORC-009: scope/area/phase mapping is clear. ORC-010: aggregate error
text preserves primary/cleanup distinctions, but S-H3 permits failure reuse;
afterAll closes resources. ORC-011: no copied semantic algorithm was identified;
isolated geometry receiving relation is a useful second formulation for S-H1.
ORC-012: this initial report is scratch, not the final versioned closure record.
ORC-013: host/order/portal neighboring witnesses are enumerated; partial style
leaks remain the identified observation gap. ORC-014: real loaded fonts and
native providers in Chromium; popup lifecycle/other browsers/paint are bounded
out explicitly. ORC-015: host/order/target/update states declared; length4
supports update reach, check independently distinguishes phase values.
ORC-016: no ordinary example tests in the reviewed oracle.

Frozen plan preceded production edits; unchanged-production red-browser retains
48/103failed with a concrete portal mismatch. green-scope retains103passing
checks. The older green directory is an intentionally retained failed attempt,
not the latest result. I did not run a long competing campaign. A tiny independent
browser syntax probe failed at sandbox launch; that is setup failure, not product
evidence. Source is changing after this initial review, so this is not a final
GREEN verdict. Requested repairs and mutation evidence need a final recheck.

## Recheck of revised source (in progress)

S-H3 is repaired in source: failure conversion now wraps histories.run instead
of being caught inside its use callback. Controlled recheck of that exact
pattern preserves both errors, closes id1 immediately (retained=0), and gives
next history id2. Both sessions close once. Evidence:
review-cleanup-recheck.mjs/.json. This is lifecycle diagnosis with the real helper,
not browser receiving certification. S-H4's helper ownership omission is repaired.

S-H1/S-H2 now have explicit isolated receiving comparison, profile/offset/style
fields, heights, marked-root comparison, and returned props around actual native
Base UI/shadcn labels. This is a sound second formulation of scope independence
when confined to isolated-vs-nested equality; standalone geometry correctness
remains a neighboring oracle responsibility.

One residual receiving gap was reported: geometry currently records no local
position/transform. A parent-specific translateY/top shift on an inner protected
label changes alignment but preserves all captured values and height. Record
label edges relative to its native control and block placement relative to a
local flow/reference anchor, rather than absolute viewport coordinates. Source
trace establishes this missing observation; no new mutation kill is claimed.
The author is still running the revised GREEN; no final audit verdict yet.

## Final read-only recheck — expanded native popup matrix

Final source checked after local-position and native MUI receiving additions.
Hashes: review-history-final-hashes.json. No source changes by this reviewer.

All prior concrete findings are addressed in the current source:

- S-H1: role geometry now includes profile/offset declarations, protected height,
  and top/bottom relative to the role's immediate parent. Isolated-vs-nested
  comparison applies to every own role, every phase, and portal-inner too.
  Marked paragraph-root comparison retains styles/height while omitting local
  position: this is appropriate because the containing theme may position the
  entire nested root. It is an allowed placement freedom, not an exemption for
  descendants' role geometry.
- S-H2: Base UI buttons receive returned controlProps; actual native shadcn
  buttons and both hosts' protected labelProps are present. Label geometry,
  including top/bottom relative to the native button, reaches the check and
  must match an isolated counterpart. The last reported translation/offset
  observation gap is closed for the protected labels and own text roles.
- S-H3: catch remains outside histories.run. Controlled helper recheck recorded
  immediate close and a fresh session after failed use/fixture clear; both
  diagnostics remain visible. No failure-reuse regression found.
- S-H4: shared helper is now owned. Mutation evidence remains scoped honestly
  to the actual source set supplied to the campaign.

The legal matrix now enumerates120cases: all25hostpairs, both stylesheet orders
  and portal targets; MUI outer scopes additionally enumerate actual Dialog and
Menu receiving paths. The popup remains open across parent/child theme updates.
A nested inner theme inside that popup is compared to its isolated counterpart.
Controlled React portals and disablePortal determine DOM placement; this tests
native receiving styles, not the complete native open/close/focus lifecycle.
The latter remains outside this slice. Two native popup states are declared.
No input filter, reduced budget or removed earlier scope history was found.

MUI source now excludes marked nested roots from its label descendant rule;
its palette text primary preserves the authored bodyColor for native Paper.
These changes have direct receiving witnesses in the expanded oracle; the
independent arithmetic model and isolated relation have not been changed to
copy either MUI implementation detail. No fresh blocking finding was found.

Independent current TypeScript check passed, exit0/no diagnostics:
node node_modules/typescript/bin/tsc --project oracles/mixed-scope.tsconfig.json
--pretty false. The retained green-native-popup report/results (ba2cf928ddd9)
are nonprovisional:125/125baselinepass and1/1helpermutant rejected on registered
scope independence route,0gaps,0crashed-production classifications, no exclusions
or nondeterministic outcomes. I reviewed those artifacts; I did not independently
rerun the full browser baseline or a competing mutation campaign. Original
defect mutants/full changed-source neighboring audits remain the author's
closure evidence responsibility. This is a bounded review of the120-case
receiving model, not an audit of every branch of each owned adapter module.

Checklist final delta: ORC-003/005/011/013 now have substantive profile/control
geometry observations and a second independent isolation formulation; ORC-010
failure-retirement concern repaired; ORC-014 has actual native MUI popup receiving
for its controlled premise; ORC-015 includes dialog/menu states. Other applicable
requirements retain the initial assessment above. Final versioned evidence must
preserve raw before/after and original-fault replay records (ORC-006/012).

Minor prose polish: the oracle opening should name the controlled native
Dialog/Menu receiving driver while retaining the distinction that full native
popup lifecycle is unverified. This is clarity, not a newly found product bug.
