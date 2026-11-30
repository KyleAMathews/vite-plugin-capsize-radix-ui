# Context and quantity slice: contract and evidence plan

Authority: Kyle Mathews (GitHub KyleAMathews), 2026-11-21, approved the
context/quantity implementation plan. This is an additive compiler slice.
No existing default numeric or visual recipe changes.

## Contract

Shared authored settings plus each context's defined overrides are resolved
before ordinary defaults. Undefined means inherit. In particular, a heading
family that was never authored follows the selected context's body family.
An explicitly authored shared heading family is inherited. Named contexts
are independently selected from the root; unknown names throw RangeError.
They are not a recursive context inheritance language.

bodySize(n), roleSize(n), rhythm(n) and px(n) retain a numeric value and a
dependency basis. Typography.resolve(expression, step=0) returns CSS pixels:
context body size, selected scale-step size, context body line height, or
fixed pixels. The first three constructors default to multiplier one.
Finite signed and fractional lengths are supported; layout consumers decide
which signs are meaningful. Missing body normal evidence makes only rhythm
resolution null; complete stylesheet readiness retains the existing rules.
Profiles never participate in quantity arithmetic.

context(name) returns an ordinary Typography instance. Its toJSON/toString
and Radix/MUI adapters consume resolved settings through existing boundaries.
The .options property remains the selected recipe's resolved settings;
retain the authored config separately to reconstruct a root with contexts.

New files own context selection and expression resolution. The constructor
filters the authoring-only contexts key from resolved .options. The existing
scale/rhythm/facade/protection/composition laws remain operative.

## Independent model and grammar controls

The context model chooses each field directly from local/shared raw inputs,
then uses documented defaults. It does not call the production merger.
An exponential/logarithmic role scale is independent of production's power
operation. Normal tables are controlled input premises; exact keys follow
CSS numeric size identity. The browser receiving model independently predicts
baseline deltas and protection from raw settings and external Inter ratio.

Reconstruction: UI16/20 and article18/27; body size versus rhythm; dependent
heading default; inherited explicit heading; missing normal with every basis;
Object.prototype-like own context names. Every witness is generated.

Ablation: shared/local/sibling settings distinguish override and isolation;
basis and multiplier distinguish dependencies and signed/fractional values;
step distinguishes role from body; default flags distinguish helper defaults;
normal evidence distinguishes known from missing, independently of profile.
Browser font/profile/context dimensions distinguish actual receiving geometry.

Range: pure settings base9..36, ratio1..2, leading.75..2, step-1..1,
multiplier-4..4; browser explicit two-line samples base12..22, ratio1..2,
leading1..1.8, step-.5..1, multiplier0..2, Inter/Lato/Work Sans.
These are bounded campaigns, not a universal rendering certificate.

Exclusion: base0 and NaN cannot enter the valid-settings grammar; responsive
and nested context definitions are not admitted by TypographyConfig.
Unknown context names are exercised and must reject.

## Design grammar after the broad gap audit

The first focused run covered the new boundary plus old facade oracles:
269 mutants, 234 rejected and 35 gaps, all in unchanged toJSON/block rendering.
This fires the three-or-more-gaps trigger. No histories are added before
recording the following parts and reconstruction.

Preservation is the existing named reference composition and native spacing
laws at compiled CSS and rendered baselines/protected bounds. Declaration
spelling remains free unless an already-adopted surface law names it.

- Resolved role: requested font size, selected leading and family. Mixed
  heading/body is its distinguishing case.
- Reference compensation: baseline positions stay in the Inter frame while
  deep profile protection consumes whitespace. Compact versus extended
  distinguishes it.
- Managed flow: noncollapsing gap ownership makes both exterior corrections
  additive. Two paragraphs versus heading/paragraph distinguish their roles.
- Prose topology: list/quote exterior protection is paid once and terminal
  authored gaps disappear. Nested versus flat content distinguishes it.
- Host spacing and native margin handoff: native step ratios and explicit
  margin requests coexist with profile compensation. Radix nonlinear gap
  steps and native stack text distinguish this from ordinary prose.

The initial config omitted the already-existing receiving owners. The next
audit includes them before concluding those observations lack enforcement.
No new precedence or typography policy follows from the missing owners.
Unchanged existing models are not simplified or narrowed.

Two admissible receiving representations remain protected boxes with signed
compensation (current), or reference wrappers around protected descendants.
The latter needs extra markup. This slice adds no choice between them.

## Review and completion

Run oracle-review agents after this and every subsequent implementation
slice. Rebuild witnesses independently, challenge the model and histories,
and evaluate findings before advancing. Retain separate pure, receiving,
mutation, demo and static-check outcomes; attach source hashes and base commit.

## Review-driven model strengthening
Changing the model to enforce missing observations triggers Design Grammar.
Preservation is the same four adopted context/quantity laws at resolved
settings, scoped declarations, baseline markers and protected bounds.
No law, existing generated axis, seed or run budget is removed.

The pure model retains authored shared/local/sibling settings, expression basis,
scale step and supplied normal table. Body availability and whole-stylesheet
readiness are distinct derived facts: body-only evidence may resolve rhythm
while CSS stays unverified. A font stack is an ordered authored value.
Lookup table presence and own membership distinguish unknown prototype names.

The receiving model retains all four baselines, total reference height and
per-block protection. The loaded fixture family is a checked environment
premise. Relative deltas alone cannot reject a common translation.

Ablations: dropping stack tails admits truncation; dropping own-membership
admits inherited-name selection; all-or-none evidence loses the usable-body/
unready-CSS case; dropping the final baseline admits a missing last line;
dropping first placement/height admits a common 10px shift. Existing positive
own names and full/empty evidence remain. These are enforcement strengthenings
with no newly accepted observations or policy changes. Models stay pure
resolved snapshots; no protocol state or formal model checking is needed.

## Independent WebKit quantization evidence
The new ideal-total-height assertion at .12px rejected correct fractional
layout. Independent primitive probes show truncation to1/64px. A90-case sweep
reconstructed all totals from separately quantized terms; maximum ideal
deviation .14833px. The newly added total-height observation now has an explicit
11/64px accumulation budget (five length terms per block, two blocks, one gap).
This allows a wider total-height interval than the initial .12px draft; it
does not alter any production setting or existing authored geometry law. Local
first/last positions, each line advance, boundary gap and protection stay at
.12px. Missing-line and common10px-shift controls must still reject. Exact
quantized CSS-expression formulas remain diagnostic evidence rather than
a normative representation requirement. Raw records remain in the local
review work directory; the evidence manifest retains their hashes.
