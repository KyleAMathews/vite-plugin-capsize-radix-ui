# Native input oracle premise repair

November 22, 2026. Oracle package commit6d05f05. Reviewed working-tree source
is identified by SHA256 and source snapshots. This slice changes three test
files only; no production sizing/baseline/paint implementation changed.

## Why the oracle changed

The adopted normalization uses actual selected-face lowercase outlines. The
old native-input check still required every font's CSS adjustment to equal
Inter's cap ratio. That rejects valid Work Sans scaling, even though direct
Firefox native baseline measurements already meet the reference target.
The companion unclipped span also had that stale fixed-ratio sizing premise.

The repaired model independently predicts each host's selected face and exact
resource. The browser observes ideal selected-face lowercase scale using1cap
at64x font size, divided by64 and related to raw source lowercase/capital
outlines. Exact missing faces stay unverified with null geometry/provenance;
regular measurements do not certify missing700faces. Equivalent CSS metric
representations remain allowed. The unclipped span sizes itself from authored
settings/raw face inputs, not production adjustment output. Native frame,
baseline, editing and raster-paint assertions/tolerances are preserved.

The first attempted original-size64cap observation is falsely RED in Firefox
(9/13selected checks): small-size cap metrics quantize. Controlled magnification
agrees within0.004px in bounded independent probes. This checks ideal outline
scale; it does not assert identical small-size raster ink or eliminate hinting.
The original-size estimate remains visible.64x stays within the bounded static
font range;1024x hit a browser large-size clamp and was rejected.

## Determinism repair and rejection evidence

The corrected scaled observation initially passed13checks but reported13
nondeterministic routes. Independent uncached reexecution found test-owned
late-family alias counters and variable positive native scrollLeft pixels.
A stable alias with fresh/deleted FontFace objects preserves real load events.
The trace now records finite-positive scrolled, matching the existing editing
law's allowed set; it still checks all values, selections and active inputs.
No geometry tolerance, paint threshold, history axis or run count was reduced.
Original variable-pixel diagnostics remain in the independent direct report.

Final targeted Firefox and Chrome runs each pass27checks,390skipped, with0
nondeterministic routes. Each rejects the authored +3px baseline-offset fault
through the placement law, not a crash. Corrupt-lowercase, false-scrolled and
selection calibrations execute in this selection:16fixed/random constructed
history checks,8determinism checks and3selected calibrations total27. The
pre-existing generic placement/frame calibrations are unselected by this regex.
The original unprefixed
--only attempt selected zero tests/mutants: setup only, never evidence. Earlier
--sample1runs selected an unowned label helper;0gaps there is not a helper kill.
TypeScript and changed-file ESLint pass. Final law.limits prose mirrors the
opening loaded-phase boundary; that final metadata tidy changes no assertion.
Two independent review follow-ups are preserved with their final dispositions.

## Limits

The selected27checks cover Inter/Work Sans, exact/missing faces and named
calibrations. They are not the full39font campaign, all browser engines/DPRs,
all characters, or a clean native-paint result. Paint observations execute in
the driver, but the paint law is not selected by these targeted commands.
Responsive/late branches retain baseline checks (responsive also size/family);
exact-face scale/provenance there needs separate receiving evidence. The late
alias has no exact anchor and remains visibly unverified.

Complete native-input clipping protection/protected font assets, the full
control459pass/4fail report and browser-callback mutation ownership remain
open in TODO.md. The current claims are baseline correction plus a repaired,
independent ideal-scale oracle premise, not all-font native clipping closure.
