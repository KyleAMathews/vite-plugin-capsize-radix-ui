# Independent Base UI API/oracle review

November 22, 2026. Read-only review using the installed `oracles-review` skill,
full glossary and checklist v1. No production edits, frozen study changes,
commits or full-suite runs. Parent was sent findings as they were confirmed and
is strengthening the oracle; this report records the originally reviewed slice,
not approval of later repairs. Source hashes accompany the report.

## Verdict

The small headless adapter is a reasonable API shape and the same receiving
model is actually used for semantic HTML and real Base UI Button/Input/Dialog.
The initial 144-check GREEN is insufficient for its full stated promise. One
confirmed shared-engine scope bug and several oracle enforcement gaps require
repair before treating this as certified first-class integration.

## Independently reconstructed observation

For base16.5px, scaleRatio2, body leading1.45 and heading leading1.1, the body
role is16.5px/23.925px, h1 is33px/36.3px. Two lines in each role plus one body
rhythm occupy144.375px after exterior protection is consumed by managed flow.
A42px control frame's reference capital baseline is
`(42 +16.5 *1490 /2048)/2 =27.002197265625px` from its top. These predictions
come from the approved role/rhythm/reference-cap relationships, not production
CSS. The model calculates these values; `area` reads actual DOM styles, total
flow height and marker/native-input baselines; the checks compare at each size
update in root and open dialog portal. Native inputBaseline is in the control
check; that part of the parent's replacement succeeded.

## Findings

### F1 — P1: nested scope isolation depends on stylesheet insertion order

**Claim/authority:** the adopted general integration context contract includes
nested typography scopes with their own active theme. Extending those shared
relationships to Base UI does not authorize an outer theme to overwrite an
inner theme's native text roles.

**Run witness:** create an outer20px/1.5 scope and inner14px/1.5 scope using the
real public Base UI adapter, then place a type-flow paragraph/h1 in the inner
scope. Outer CSS then inner CSS gives p14px/21px and h128px/30.8px. Inner CSS then
outer CSS gives p20px/30px and h140px/44px. The root itself still has its own
size; descendant role rules from `Typography.toString()` cross the inner root
and win by source order. No custom user CSS is needed.

**Evidence:** `review-base-ui-api-nesting.mjs`, its `.ts` entry and
`review-base-ui-api-nesting.json`. First probe attempt had a Vite array-result
setup error, then the completed read-only browser probe produced both results.

**Why missed / repair:** new scope coverage mounts only siblings, not nested
roots; its generator has no stylesheet-order axis. Add a nested receiving
scope and both stylesheet insertion/update orders under the existing context
law, run RED on unchanged production, then repair the shared scoping boundary.
This is a shared-engine issue, not a special Base UI font calculation. Merely
adding a documentation limit would leave the adopted nested promise broken.

### F2 — P1: lost visual-size normalization is accepted

**Claim/authority:** role fidelity promises normalized visual size across fonts,
not only equal nominal CSS font-size. This is the core user direction.

**Run witness:** authored mutant `font-size-adjust: inherit;` →
`font-size-adjust: none;` in `src/typography/base-ui.ts`. The original oracle
baseline passed144checks; the mutant survived, changed observations, and was
reported `not-judged`. Its key is
`src/typography/base-ui.ts#authored:base-ui-control-normalization-none`.

**Evidence:** `review-base-ui-api-normalization-executed/summary.md` and
`results.json`; the authored input is in `review-base-ui-api-mutants/`.
The report also names one nondeterministic random role-fidelity route, so this
run is not deterministic evidence. An earlier mistaken `--only` without the
`authored:` prefix selected zero tests; disregard its empty report.

**Why missed / repair:** Text observation records nominal size/family/weight and
line height but no actual normalized glyph dimension or effective adjustment.
Reference-box compensation can still center an unnormalized capital, and the
nominal style fields do not change. Add a real outline/cap/lowercase observation
under the existing normalization law with independent source-face evidence,
then demonstrate this authored mutant is rejected on a stable route. Do not
change the frozen apparent-size formula to satisfy this review.

### F3 — P2: the fixture supplies the frame geometry it claims to receive

**Source witness:** emitted `.type-control-frame` supplies inline-flex and
center alignment, but fixture Roles repeats both as inline styles on the same
frame. Losing frameProps.className or those adapter declarations would be
hidden by the fixture. This is a receiving-premise bypass under ORC-005/014.

**Repair:** retain app-authored width/height, remove the duplicate frame display
and alignItems from the fixture, and reject an authored lost-frame-class or
wrong-alignment mutant. The button's app-authored flex alignment is a separate
case: the adapter does not currently promise to supply button layout.

### F4 — P2: uncovered portions of the stated handoff

**Source evidence, not additional run claims:**

- `missingSizes` is checked only for length9, so nine zeroes/duplicates pass.
  Compare the exact independently reconstructed requested sizes and include
  partial supplied normal evidence if claiming that broader boundary.
- Every call supplies options/className; the default public className path is
  never exercised. Add omitted/explicit options and compare both root+portal.
- Body/header weights remain fixed400/700 and colors have no input or output
  axis, although the inherited shared role contract includes authored values.
  Add independently varied weights/colors and actual computed observations.
- design.md says a live size/font update; the driver changes only size by.5px.
  Add a genuine font change or correct that claim. An observer lifecycle claim
  would additionally need the exported observer, not repeated manual refresh.
- The new native-input selector is in a different production file than `owns`,
  and is bundled into the browser outside the instrumented Node graph. Its real
  execution is observed, but a normalizer mutant is not certified by the new
  adapter-only mutation run. State and address this ownership/handoff gap;
  `0 unowned` for `--source base-ui.ts` says nothing about native-inputs.ts.

Parent has already begun default/weight/missing-size repairs; they need their
own final evidence. Do not count these source observations as executed mutants.

## Documentation/API clarification suggestions

These are clarifications or extensions, not independently demonstrated product
bugs: document distinct classNames for distinct themes; identify inputProps as
native text-input support (CSS and normalizer select omitted/text types only);
show merging adapter classes with app/Base UI className callbacks. Select
popups/custom render elements and native-input paint are explicitly unfinished,
so this review makes no support claim for them.

## Checklist disposition

- ORC001: shared authority is traceable; nested promise remains broken (F1).
- ORC002: arithmetic model is independent; real font-normalization output missing(F2).
- ORC003: prose/code boundaries clear; live-font statement exceeds driver(F4).
- ORC004: finite primitive record and constructed inputs reconstruct known
  witnesses, ratio0 exclusion named; defaults/weights/colors/nesting absent(F4).
- ORC005: real factory packets reach real components; lost normalization and
  duplicate frame premise weaken observation(F2,F3).
- ORC006: bound trace calibrations present; authored normalization survivor
  demonstrates enforcement gap; one nondeterministic route needs resolution.
- ORC007: fixed/random campaigns and framework replay retained.
- ORC008: no mutable state-model representation change; not applicable.
- ORC009: project role/rhythm/profile/reference vocabulary used coherently.
- ORC010: driver uses shared owned resource/cleanup infrastructure; no new
  cancellation proof attempted in this review. Fixture probe cleanup used finally.
- ORC011: actual glyph observation is the materially different formulation(F2).
- ORC012: this report and raw evidence record findings; not a closure verdict.
- ORC013: missing vs ready and fractional size witnesses present; numeric
  visual-size consequence lacks distinguishing observation(F2).
- ORC014: real Base UI supplies real components; frame styles duplicated(F3).
- ORC015: declared current states are constructed/reported; nested/default/
  weights/colors and real font-update states not required yet(F4).
- ORC016: registrations use oracleProperty; no ordinary unit tests added.

No external issue/comment/message was sent. All review communication was to the
parent agent under the authorized independent-review workflow.
