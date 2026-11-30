# Untouched Inter receiving control

The adopted sizing and explicit-line-height laws are unchanged. The developer's
2026-11-21 clarification makes the missing receiving comparison explicit:
familiar settings must behave like Inter in ordinary browser CSS. A numeric
target derived from external metrics alone does not establish that comparison.

The geometry driver now renders untouched Inter at the same requested size,
weight, style and explicit line height alongside each normalized fixture. No
normalization, trimming or profile declarations enter the control. Its measured
capital height and actual line spacing are additional observations of the
existing reference-scale and authored-line-height laws. The old independent
numeric predictions and checks remain. Existing histories, seeds and budgets
are unchanged. No production engine module changed.

No design-grammar trigger fired: no model change, no new law, no increased law
count, and no group of three gaps. The preservation relation is the same named
laws at the layout checkpoint. A native Inter control is the new observation;
the witness distinguishing it from a metric-only check would be a reference
metric that disagrees with the browser's actual Inter scale or spacing.

The prototype had a separate default mismatch: it explicitly started at 1.45,
whereas browser-default Inter uses `normal`. In the in-app browser, 32px Inter
has 38.5px normal line spacing, compared with 46.4px at 1.45. Normal line height
also differs by renderer and rounding; Chrome's measured values must not be
substituted for the in-app browser's values.

The demo now measures ordinary Inter with `normal` and applies that measured
line height to every normalized font. Custom mode keeps familiar unitless
ratios and is compared with ordinary Inter at the same explicit ratio. The
reference fixture is visible. Profiles still affect only exterior protection;
diagnostics never enlarge line height. The UI calls the setting Line height.
The engine's existing numeric API and approved typography.js numeric defaults
are unchanged; browser-default resolution is currently a demo adapter.

The standalone receiving audit now creates a second ordinary Inter control
without markers or the reference-fixture helper. It measures half the height
of two plain lines, compares explicit and normal line height, and compares
capital scale for all 624 existing font/style/size/DPR cases. This independent
formulation would reveal a shared marker or normal-resolution mistake.

Limits: these are capital-scale and line-spacing comparisons, not equal glyph
widths, x-heights, contours or line wrapping. Source fonts and declared contexts
remain the measurement scope. Pixel comparisons still test the existing
extremal fixtures with clipping off/on; no new universal paint claim is made.
