# Shadcn review ledger (append only)

Reviewed uncommitted source, 2026-11-22. Exact final hashes will accompany final
results. Findings below are raw early reports; verification remains pending.

## A1 — partial-normal exact-size premise
API reviewer: “driver supplies core normal-table keys using
`size * Math.exp(step*Math.log(ratio))`, while production getReferenceSizes uses
`size * ratio**step` and exact string keys. For ratio1.5/2.5 these can differ at
floating precision, making supposedly measured core sizes absent; model assumes
all core keys provided.” Proposed experiment: no-browser public-API probe.
File: utility-integration-driver.ts/reference provider. Severity: correctness
of controlled premise. Disposition: confirmed-open pending reviewer probe.
Action: repair provider construction if confirmed; retain exact matching.
Lasting value: receiving controlled-provider handoff.

## R1 — portal-inside ancestor prose premise
Receiving reviewer: “portalInside sets document.body to `type-neighbor
type-prose`, but generated prose selector is `:scope .type-prose p`—the
.type-prose is on the scoping root itself, so this may not exercise ancestor
prose across portal boundary (unlike Base UI's separate descendant prose
target).” Proposed experiment: marked parent with a distinct descendant prose
container. File: utility-integration-fixture.tsx/mount. Severity: enforcement.
Disposition: confirmed-open pending probe. Action: strengthen premise/observation.
Lasting value: actual nested portal selector receiving.

## R2 — input native weight
Receiving reviewer: “shadcn Input source has no font-weight utility and
Tailwind preflight inherits weight; adapter forces400 even for authored
body700. Existing adopted native-weight semantics suggest input should inherit
body weight here (button font-medium500 remains native).” File: shadcn.ts/input
styles. Severity: role fidelity. Disposition: confirmed-open pending probe.
Action: compare native receiving behavior to the adopted source/native-role law.
The400rule was an implementation choice, not a separately approved law.
Lasting value: preserve each host's actual input inheritance relationships.

## A2 — dialog heading color
API reviewer confirms public Chrome witness: body #15365a/header #a23147 ->
semantic h1 rgb(162,49,71), DialogTitle rgb(21,54,90). Source font role mapping
omits headerColor. Raw probe-api-color files retained. Disposition:
confirmed-open. Action: add authored colors and computed color observation to
shared grammar/check before production repair. Preserve Button/Description
native colors. Lasting value: source-role color handoff.

## A3 — exact missing-size comparison
API reviewer notes current1e-7missing-size comparison is weaker than exact
request identity. Disposition: confirmed-open. Action: exact equality after A1
premise repair; keep source contract of exact request evidence. Value:
nearby numeric wrong-evidence fault.

## A4 — explicit native leading utility
API reviewer notes design promises explicit ordinary leading utility but
receiving grammar tests only control inline leading. Disposition:
confirmed-open. Action: add ordinary leading utility receiving sample and
inline override using existing override axis. Value: native relationship vs
explicit utility priority.

## R3 — matching face when input inherits weight
Receiving reviewer notes fixing weight alone leaves400normalization ratios.
Disposition: confirmed-open. Action: preserve inherited current body face
normalization together with weight; family/400/700/update axes and actual
lowercase measurement enforce it. Related R2, unique face evidence retained.

## Verification updates before edits
A1 independently confirmed12public API cases; exact getReferenceSizes provider
makes semantic core ready and keeps remaining10/12native requests unverified.
R1 independently confirmed: body-root prose fails to distinguish missing portal
marker; separate descendant prose catches leak to14px/21px/Inter.
R2 independently confirmed: native Tailwind Input inherits400/700, current
adapter changes700to400. Existing native-role law is authority;400was not an
approved exception. R3 follows measured exact-face requirement of same law.
No law change. New finite observations/history dimensions strengthen adopted
role/scope/readiness laws. Source and raw review files remain unchanged.

## R4 — required receiving states were random-only
Receiving reviewer: all constructed histories put outer stylesheet last; normal
order occurs only randomly. Measured Inter500button only occurs randomly while
constructed Work Sans/Source Serif500is unmeasured. Disposition: confirmed-open.
Action: construct/declare both orders, both portal locations, and measured vs
missing500faces. Existing histories/budgets remain. Lasting value: ORC-015reach.

## D1 — explicit wrapper weight and source ratio
Raw review: headless Text/Heading select fontWeight after theme.fontStyle but keep
its default adjustment. Josefin700 gets400ratio and looks5.56% too large.
P2, uncommitted current tree; independently run reviewer probe. Confirmed-open.
Plan: actual wrapper receiving grammar across families/explicit weights/roles/
updates; source-role law, exact outline observation; repair selector handoff.

## D2 — duplicate button protection and icon stacking
Raw review: wrapper puts icon+already-marked text inside another block label,
expanding Base UI42px to54.61px and stacking shadcn children. P2, run reviewer
probe. Confirmed-open. Plan: same actual receiving grammar adds plain, marked,
icon+marked children; observe one label, native frame and icon/text rectangles.
Preserve already-marked nodes and protect only bare text.

## T1 — compiler omits native semantic colors
Raw review: demo Tailwind sees no @theme semantic palette, generates no bg-primary,
text-primary-foreground, border-input etc. Actual app renders transparent native
controls. P2, run reviewer probe and built CSS evidence. Confirmed-open.
Plan: actual compiler plugin in wrapper receiving fixture, observe native states'
colors and outside-scope sentinel; register semantic palette names in theme.
No new typography policy; maintain source utility semantics.

## Demo review repair design, before oracle edits
Reuse adopted source-face fidelity, native control placement and real-source
handoff expectations. Three independent observations: selected-face lowercase,
one protective text layer/native sibling geometry, and native semantic palette
through the actual demo compiler. Keep these separate from adapter's four laws.
Pure expected arithmetic uses authored size/leading/palette and exact outline
inputs, never generated CSS. Grammar varies host, families, size, leading,
explicit weights, shape and update. Construct each critical regime including
non-identical400/700metrics and changed palette. Boundaries preserve prior demo
smoke behavior; no study changes. Three laws, pure model, no added mutable state,
no design-grammar trigger before edit. Earlier adapter full audit is separate.

## C-API1 — opaque label props overconstraint
Reviewer real Chrome public packets: consistent label class+CSS rename preserves
frame42,label22.90625,top9.296875,baseline25.84375; new literal check alone rejects.
Confirmed-open. Repair structural label prop transport check; control-placement
law keeps semantic obligation. This restores adopted freedom, not a policy
change. Root/portal requested class/marker remain contractual. Current audit
stopped after604baseline pass, before mutation completion; not final evidence.

## C-REC1 — factory receipt erased on cleanup failure
Reviewer controlled host: factory throws then cleanup throws, driver returns
phases:[] and cleanup error. Confirmed-open ORC-010. Preserve accumulated phase
receipts while ok:false/errors remains runtime/setup. Checker must continue to
throw setup errors, never count cleanup failure as semantic kill. No law change.

## Mutation receiving transport audit, before edit
The new demo client fixture bundles sources in an inner Vite build, outside
oracle-gaps' Vitest source transform. Two authored wrapper faults changed no
receiving code and survived; do not count them as kills. Add a second real
React server-rendered handoff through the directly imported wrapper modules,
then measure its markup in the same browser/CSS fixture. Keep the original
client path, grammar, model, checkpoints and budgets. This adds a receiving
path; it does not replace client lifecycle evidence. The compiler plugin is
already directly imported and invoked, so its mutation reaches the build.
Its authored removal must remove the whole balanced @theme block; the initial
fault left an unmatched closing brace and timed out in setup (not a kill).
Trace repeatability found three unstable routes: button absolute coordinates
include page scroll placement. Record only native-frame-relative coordinates,
which preserve every checked relative icon/text obligation. No threshold is
relaxed. Source/shape/palette laws and expected arithmetic stay fixed.

## D3 — required known face evidence can disappear
Reviewer extracted current wrapper check accepts lowercase:null for known400
face. Missing style observation can also hide an italic source mismatch. P2,
confirmed-open via checker probe. Strengthen both retained receiving paths to
record style/resource and compare measurement presence with exact trusted inputs.
Null remains valid only for genuinely unmeasured face variants. Add bound null
and wrong-style calibrations; no change to sizing formula or grammar.

## D4 — shadcn demo tabs overflow mobile
Actual app interaction sweep passed all4hosts' create/search/select/keyboard and
fixed sidebar. Width390 shadcn workspace overflows462px at WorkSans18.5/1.6;
read-only DOM probe finds native w-fit tab list beyond preview width. Tables
already scroll internally. Confirmed-open in demo responsive handoff. Preserve
native tab controls; constrain/scroll only the app tab-list container. Keep
width390/780/1500 workspace/journal/specimen checks as receiving verification.

## Trace repeatability diagnosis
Two full clean passes have identical checked role/style/resource/lowercase,
button height/count/icon-to-label start/vertical overlap and palette fields.
Only the unasserted label.right differs on some SourceSerif4 native500 buttons.
Full trace differences saved trace-diagnostic*. No law predicts intrinsic text
width, and label.right has no job in this oracle; remove only that unused trace
field, preserving all checks and geometry predicates. Keep the observed native
500width variation as an open investigation, not a width/face certification.
Missing500 source evidence remains unverified; the size-study formula is frozen.
Remove temporary raw-trace file logging after diagnosis; driver semantics stay.
