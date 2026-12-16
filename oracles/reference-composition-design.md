# Reference composition: approved law revision

Preservation: named laws at returned styles, rendered baselines, protected
border bounds and returned clearance diagnostics. This revises composition,
not the standalone envelope law. Inputs are finite positive reference sizes,
authored leading, block multipliers, nonnegative insets and valid profiles.
Layout representation is free; glyph scale, authored leading, native spacing
ladders and tested clipping protection are fixed.

Authority: Kyle Mathews (GitHub KyleAMathews), 2026-11-21: profile safety must
consume surrounding authored space; paragraphs, headings and insets must not
grow when profiles deepen. Insufficient space is diagnosed, never corrected
silently. Existing typography.js rhythm and nested-list relationships remain.
The paid checklist supplied in chat informs the general proportional-spacing
principle; its prose is not reproduced in source or documentation.

| Part | Job and distinguishing witness |
| --- | --- |
| Reference size and leading | Inter16/20 and a 32px heading have distinct baseline placement. |
| Reference frame | Untouched Inter establishes first/last placement and block height. |
| Protected envelope | Extended vs compact changes outside bounds without moving baselines. |
| Authored gap/inset | Zero, fractional and generous budgets distinguish overlap from fit. |
| Managed layout boundary | Noncollapsing flow keeps two negative corrections additive. |
| Nesting | Paragraphs inside lists/quotes must not pay profile protection twice. |
| Clearance | Adjacent envelopes or a clipped container edge can exhaust the budget. |

Reduced model: derive all positions from the authored Inter frame and gap;
independently derive protected extents from cap scale and the profile. Compare
available reference whitespace with the extra protection at each edge. No
state machine is needed: updates replace the same pure geometry. Baseline
markers and DOM bounds are separate observations, so placement cannot pass by
removing protection.

Fixed example: Inter16, line height20, paragraph gap20 gives40px from the last
baseline to the next first baseline, for compact, regular and extended.
Nearby invalid history: same inputs but a60px advance from adding protection
on top. Also reject a40px advance achieved by removing envelope padding.

Reconstruction: normal numeric leading, measured Inter normal leading, mixed
heading/body sizes, nested lists/quotes and first/last insets share one reference
frame model. Internal list/quote paragraphs retain normal line boxes and the
existing half-spacing relationships; reserve/compensate the outside only once.

Alternatives considered:
1. Protected boxes plus additive margin compensation in managed flex/grid
   contexts. Keeps clipping bounds; needs an explicit noncollapsing boundary.
2. Reference-sized wrappers around overflowing ink boxes. Clear ownership, but
   adds mandatory markup to every semantic/framework text block.
3. Remove envelope padding and rely on overflow. Simple layout, loses the
   standalone clipping guarantee; violates an unchanged law.
Use1 for managed composition; leave unannotated ordinary block flow unchanged.
This choice is internal to the approved behavior. Native Radix/MUI stacks
provide noncollapsing parents; ordinary HTML gets .type-flow/.type-prose.
(Superseded 2026-12-13: ordinary HTML at any depth in `.typography` gets block
flow with per-pair keyed offsets; `.type-flow` is the opt-in flex column for
author gap. See reference-composition.oracle.test.ts.)
(Superseded 2026-12-16, decision by Kyle Mathews, GitHub KyleAMathews: in
ordinary block flow, option 3 applies to flow blocks only. Each flow block is
its reference line box, with the offsets moved from its margins into its
padding, so an author's margin is the space between line boxes as in
typography.js, and its ink may overflow at tight leading. Stacks (.type-flow,
native Radix/MUI stacks) and standalone text keep option 1's protected boxes
and the standalone clipping guarantee. See author-margins.oracle.test.ts.)

Comparison: the new rule rejects profile-dependent baseline displacement that
the old declaration law accepted. It accepts negative remaining whitespace
with a warning, formerly absent from that model. This is an approved contract
revision, not a claim of observational equivalence. Spacing multipliers and
font/leading domains are not narrowed. No screenshot or style observation is
removed. The existing standalone paint oracles remain required.

Limits: reference-layout edges can lie inside protected bounds. Clipping an
ancestor with insufficient inset can still clip ink and must be diagnosed.
Envelopes are conservative rectangles, not evidence of actual glyph contact.
No promise covers arbitrary CSS margin overrides or arbitrary layout parents.


Recursive and cross-browser refinement: the depth16 witness rejected nested
blockquote padding retained by a lower-specificity reset. WebKit then rejected
manual descendant trimming as a way to model exterior propagation. Keeping
`text-box-edge: cap alphabetic` while setting nested `text-box-trim: none`
lets native trimming follow the first/last line. This replaces three complex
exterior-chain selectors with edge metadata and a single nested-container
reset. Both alternatives were tested at the same baseline/bounds checkpoints;
manual chain trimming accumulated spacing error, while propagation retained
all named laws in the tested trees. This is a production representation
reduction; it does not weaken the law or exclude mixed inline/block content.

Raw Inter at fractional sizes quantizes its baseline differently from the
continuous reference metrics. Keep the original .55px-per-block raw-control
allowance; add stricter .1px first-inset and .12px adjacent-block checks against
the independently derived reference geometry. Thus raw hinting tolerance
cannot hide profile-dependent layout drift. The scope fixture was corrected
before the retained original-code RED in /tmp/reference-composition-corrected-red.
Earlier scope-mistake outputs are not evidence of the motivating defect.


Firefox minimum-envelope boundary: at fractional sizes, a normalized CSS cap
unit can round above the requested metric cap. Padding cannot be negative, so
an above=1/bleed=0 profile already keeps that actual cap. The layout correction
must consume the used minimum cap as well, rather than displace the baseline.
Use max(1cap, requested protection) for the upper correction. The independent
browser collaborator measures the cap unit from authored size/font/normalizing
ratio, without production styles. Bounds compare with that physical lower
limit; existing standalone paint checks remain unchanged. Default profiles
have additional reserve and do not hit this branch. This keeps protection
and reference placement rather than compensating by cropping the cap.
