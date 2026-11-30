# T1 followup — 2026-11-23

**Original palette defect repaired in the rebuilt app.** No remaining T1
receiving or palette-premise defect found within this review's bounded paths.
The SSR dependency transport/type setup and final registered mutation evidence
remain the author's active work; this verdict is not whole-slice certification.

## Independent result

Ran review-demo-tailwind-followup-probe.cjs against the rebuilt served app in
Chrome157.0.8103.79/macOS. The actual shadcn New project Button is now
rgb(168,77,52) with white text; its secondary badges are rgb(241,241,235) with
rgb(69,75,64) text; Input border is rgb(123,132,114). Its checked native Switch
uses the primary color. Changing --color-primary on the live preview to
rgb(23,76,117) changes both the real Button and checked Switch. Clicking the
real Switch makes it unchecked and rgb(123,132,114). These are observations of
the actual compiled demo, not synthetic expected CSS.

Fractional scale remains independently correct:16.5*1.45=23.925px rhythm,
5.98125px native spacing step, gap4=23.925px, padding2=11.9625px and text-sm
14.4375px. The outside utility sentinel remains block with zero padding and
normal gap. Across all four integrations the sidebar control rectangles,
fonts, leading and font adjustment remain unchanged. After font/size/leading/
profile changes only the controls' displayed text changes, as intended.
Downloaded CSS equals live factory CSS exactly. No page errors occurred.

The rebuilt CSS now contains semantic bg-primary/text-primary-foreground,
border-input/bg-background/bg-muted/border-border utilities. The compiler's
@theme names make the existing runtime palette consumable by those native
utilities; no typography or native color policy changed.

## New oracle premise review

Read the new registered demo-receiving oracle, driver, client fixture, server
markup receiver, authored faults and config. The palette path imports the
actual tailwindPreview plugin into the Node/Vite build and imports the actual
demo stylesheet and pinned registry controls into its browser fixture. It does
not recreate a second @theme compiler setup that could hide the original
missing registration. This repairs the specific controlled-premise mismatch
from T1.

The pure model predicts colors from authored alternate-primary choice plus the
known supplied palette, independently of emitted CSS. Native Button background/
foreground, Badge background, Input border and both Switch states reach the
check. The outside bg-primary sentinel distinguishes a lost utility scope.
Both default and changed-primary paths have constructed histories. Retaining
the client route alongside directly imported SSR wrapper markup is reasonable:
CSS is the real compiler product in both, while the additional route lets
wrapper mutations reach public markup. The SSR setup must pass before its
results count; a duplicate-React/useRef error cannot be a semantic kill.

The current palette grammar is a fixed supplied demo palette plus two primary
choices; it does not certify every arbitrary palette token, focus/hover/invalid/
dark state, or every preflight selector's isolation. Outside background checks
utility-color isolation, not every sidebar reset. The separate actual-app
sidebar experiment supplies bounded receiving evidence for that requirement.
No broader plugin coverage claim is made here.

Initial typecheck after SSR was added independently confirmed TS2339 for the
omitted serverPhases type projection. The author already identified and is
repairing that setup issue. This is recorded separately from the successful
real-app palette repair; no test/setup error is counted as a law rejection.

## Evidence bookkeeping

Original finding/report is unchanged. The first followup reran the original
probe script, which reused its output filename; review-demo-tailwind-probe.json
now contains that repaired run. The original baseline palette readings remain
in review-demo-tailwind.md and the original tool result. The distinct new
review-demo-tailwind-followup-probe.cjs/.json preserve this followup, including
changed palette and native Switch interaction. Source hashes are in
review-demo-tailwind-followup-hashes.json. No repository source or oracle was
edited by this reviewer. Human study remained frozen.

## Checklist scope

ORC-001/002/005: existing native semantics, independent arithmetic/colors and
actual receiving observations are present for the palette path reviewed.
ORC-003/004/009: law/grammar/model/driver/check remain distinguishable and the
finite palette variation is explicit in code; no law change is proposed.
ORC-006/007/012: final registered mutation/repeatability evidence is pending;
no kill totals inferred. ORC-008: no new mutable model state. ORC-010: this
review changed no capture/shrinking/cleanup; inherited browser ownership is not
re-audited. ORC-011: no additional shared semantic fault requiring a second
formula was identified for the palette model. ORC-013/014/015: changed primary,
checked/unchecked, real compiler and outside sentinel provide distinguishing
receiving observations; constructed histories declare palette reach.
ORC-016: oracle file uses registered oracleProperty routes, with no ordinary
unit-test campaign. The remainder of source-role/button review belongs to the
other independent reviewer, and cross-OS/native paint remain unverified here.
