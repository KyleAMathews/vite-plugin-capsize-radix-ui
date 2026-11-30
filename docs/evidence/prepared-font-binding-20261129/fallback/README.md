# Prepared fallback comparison — November 29, 2026

**Prepared assets make supplied fallback sizing consistent with the frozen
appearance score, but do not by themselves minimize layout movement.** In these
held-primary histories, prepared Josefin Sans gains correct apparent sizing yet
loses two paragraph lines when Inter arrives. Work Sans loses one line with both
routes. Choosing a compatible fallback remains separate from normalizing it.

This is bounded research receiving, not a registered oracle, mutation certificate,
fallback ranking policy, adopted movement threshold, or browser-support claim.
No production/oracle files, font bytes, settings, dependencies or visible browser
were changed. The optional preparation artifacts already existed and were read
from staging; final hashes and dimensions were independently verified.

## Construction and premises

Actual installed Google Chrome **158.0.8127.38**, macOS, DPR1, 1920×1400 viewport.
The exact current staging engine was bundled once, with before/after source
hash agreement and a recorded bundle hash. `freeze.json` retains all engine
source hashes, original/final asset paths/hashes/measurements, metadata hashes,
authored inputs, corpus and build closure. A final mechanical check confirms
those source files still match the frozen input.

Each history uses Inter as primary, with either Josefin Sans or Work Sans as a
**known preloaded supplied fallback**. The two side-by-side product routes are:

- Original assets, ordinary public Typography CSS normalization.
- The same authored family labels/settings, public Typography CSS and the actual
  portable prepared-source bindings and existing prepared bytes.

Reference size is18.5px; body leading1.45 gives authored line height26.825px;
heading leading1.1, paragraph/block gap18.5px, profile1.5above/.45below/2pxbleed.
Normal400 static Latin only. There is no active font-size-adjust, size-adjust,
metric-override descriptor, width-fitting correction or runtime source switch.

Original and prepared Inter have distinct real primary URLs, both genuinely held
before capture. Own promises remain pending while held. Actual fallback paint is
established by exact PostScript/source identity from Chrome's platform-font
instrument and direct same-browser reference ink. Preloading a supplied fallback
is an explicit receiving premise; this does not prove that a cold second webfont
or an arbitrary installed family is automatically available to visitors.

An independent exact Inter reference measures the unwrapped prefix
“A desk by the window. A notebook” at302.015625px. Both product routes are received
at301.515625px and302.515625px. The reference's first line differs across these
widths, verifying the intended boundary. Success delivers exact original/final
bytes; failure returns404 and retains the rejected own promise even when the
document font set later reports `loaded`.

## Appearance-score residual

“Reference size” in this table uses the current frozen5:3 normalized lowercase /
mean-visible-width formula, not a new human-perception result.

| Supplied fallback | CSS-original fallback effective reference size | Prepared fallback effective reference size | Relative score error: CSS → prepared |
| --- | ---: | ---: | ---: |
| Josefin Sans |15.0370px |18.4957px |−18.7187% → −0.0230% |
| Work Sans |17.6254px |18.4946px |−4.7277% → −0.0291% |

The physical CSS size stays18.5px on both routes. Prepared bytes encode most of
their own correction. The remaining final-font ratio is
`R × S(primaryFinal) / S(fallbackFinal)`; integer preparation does not make every
residual correction exactly1. The experiment keeps that residual rather than
silently applying a second correction.

## Successful swaps

The results below occur at **both** independently chosen widths. Neighbor
movement is relative to its own panel, excluding movement caused by the other
specimen row changing height. Exact absolute page positions remain in the JSON.

| Fallback / route | Held → loaded paragraph lines | Paragraph / neighbor movement | Short witness advance: fallback → Inter |
| --- | --- | ---: | ---: |
| Josefin / CSS originals |10→10 |0px |192.7969→205.4063px |
| Josefin / prepared |12→10 |−53.6719px |237.1406→205.4063px |
| Work Sans / CSS originals |11→10 |−26.8438px |207.7031→205.4063px |
| Work Sans / prepared |11→10 |−26.8281px |217.9531→205.4063px |

Josefin's CSS-original0px paragraph movement is misleading:10corresponding line
strings change below the boundary and2change above it. Prepared Josefin changes9
and12strings respectively. Work Sans changes8and11line strings on either route.
Equal line counts or paragraph height alone do not establish a stable swap.

The prepared path corrects a fallback that the original path renders undersized.
That makes its wider normalized text wrap more in this specimen. The observed
tradeoff supports preserving the appearance policy while treating fallback
selection/advance similarity as a separate heuristic. It does not authorize a
font shrink or width-priority normalizer to force the lines to agree.

## Failure, invariant and paint checks

All four histories complete with **zero acquisition, page or cleanup errors**.
Expected404 console/resource failures are retained separately. Both404 histories
reject both primary promises, keep the exact supplied fallback, and retain all
line strings, paragraph heights, witness advances and neighbor placement
unchanged on both routes at both widths.

All authored size/line-height/rhythm/gap/profile tokens, physical root size,
computed explicit leading and composition margins remain unchanged through each
swap/failure. The same emitted CSS stays mounted. The computed top padding from
`calc(authoredProfileReserve - 1ex)` legitimately changes as the selected font's
ex changes; that is recorded rather than mislabeled an authored-setting change.

There are16exact-source paint comparisons: four histories × held/settled × two
routes. Every one matches its correct direct fallback/primary reference with
**zero unmatched dark pixels within1px**, including matching ink counts/bounds.
A further16wrong-source image controls compare against the opposite face; every
one has unmatched pixels and is rejected by the paint distinction. These checks
establish this exact witness's visible source and sizing, not universal glyph
protection. Paragraph widths/line strings are separate DOM observations.

## Files and retained corrections

- `probe.cjs`, `freeze.json`, `frozen-engine.cjs`: executed receiver and frozen input.
- `{josefin-sans,work-sans}-{success,failure}.json`: full requests, source/face
  states, CSS packet hashes, geometry/tokens, line fragments and paint records.
- Matching `*-held-visible.png` / `*-settled.png`: actual captured frames.
- `summary.json`: derived appearance residuals and16route/width transitions.
- `check-records.cjs`, `mechanical-checks.json`: threshold, source freeze and
  positive/wrong-source paint controls.
- `ATTEMPTS.md`, `attempt-1/`: first attempt retained without overwrite. Its
  prefix was already wrapping during width derivation, and its guard incorrectly
  froze computed ex-dependent padding. Those were instrumentation mistakes,
  corrected before reporting this result; no product failure is inferred.

The same script refuses to overwrite completed result/freeze files. Replay in a
fresh copied output directory, with its `stage` location adjusted, to preserve
this evidence. No installation is required.

Still unreceived: cold/unavailable fallback, warm HTTP cache, `optional`/`block`
display, inline-code/body independent loading, protected-input aliases, other
weights/styles/scripts, actual Safari/Firefox/Windows/Linux and the full routine
Browserslist window. The user-visible demo eagerly awaits fonts and therefore
cannot supply this held-fallback checkpoint itself.
