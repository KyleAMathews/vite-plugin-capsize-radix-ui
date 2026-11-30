# Role inspection and conservative leading assessment

This analysis precedes the leading model and production. Trigger: adding the
approved leading diagnostic to role inspection brings that receiving boundary
above five laws. All rules below were adopted by Kyle Mathews (KyleAMathews):
theme/profile rules on November 20, conservative multiline diagnostic on
November 21, 2026. No unapproved new typography policy is introduced.

Preserve the named laws at the inspection return: selected size, selected
advance, inclusive profile containment, incomplete evidence unverified,
single-line leading not applicable, complete multiline envelope comparison,
and valid returns. CSS representation is free, and inspection never repairs
settings. A compatible profile is not a line-collision certificate.

The parts have separate jobs:

| Part                    | Rule and distinguishing witness                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Role plus numeric theme | Select reference size and explicit advance; fractional heading versus body and distinct leadings.                         |
| Face above/below        | Rectangles in cap-height units; exact fit versus epsilon outside either profile edge.                                     |
| Face known flag         | Evidence completeness; same numeric rectangle with known=false becomes unverified.                                        |
| Nonempty face set       | Avoid certifying absent evidence; empty differs from a measured zero-height face.                                         |
| Profile above/below     | Exterior eligibility; profile swap can change eligibility but not line-risk or measures.                                  |
| Raster bleed            | Exterior paint allowance; cannot qualify outlines or alter baseline spacing.                                              |
| Multiline flag          | Leading applicability; single line is not applicable even with missing evidence.                                          |
| Maximum above and below | Common line envelope across faces; two faces with opposing extrema distinguish max-above+max-below from max per-face sum. |
| Minimum advance         | Reference cap × total envelope; scaled fonts change pixel threshold while normalized fit is unchanged.                    |
| Clearance               | Authored advance minus envelope threshold; equality fits, epsilon below warns.                                            |

The pure numeric model has no mutable state. Role dispatch selects size and
leading once. A nonempty complete face set supplies measured evidence. Profile
containment compares the supplied rectangles inclusively. For multiline text,
baseline advance below the common envelope warns about potential overlap;
advance equal to or above it reports no envelope overlap. The output includes
the numeric minimum advance and clearance for this envelope only. Single-line
status takes precedence over completeness because no adjacent baseline exists.
No conflict with the exterior law: bleed and profile margins are deliberately
absent from the leading comparison.

Reconstruction: size31 and leading1.1 give advance34.1. Face extents
1.25/.375 at Inter's 1490/2048 reference ratio give minimum36.6497802734375
and clearance about -2.54978, even with a profile of1.75/.75. Size16 and
extents1/.5 give minimum17.4609375: exactly that advance fits; one epsilon
below warns. Empty faces are unverified for multiline, not-applicable for
single-line. Negative face extents are excluded by the finite measurement
grammar. These examples remain fixed while the model is built.

The initial inspection model predicted measures and profile evidence only.
Adding a separate leading model is a refinement of enforcement under the
newly approved diagnostic policy. It leaves those previous checks and input
bounds intact; a multiline input flag is added. Previously accepted wrong
leading diagnoses become rejected. No old legal measure or profile result is
rejected. We do not claim empirical equivalence from a sample.

Adjacent forms:

1. One inspector with all formulas in one function. It has a small call
   surface but couples measurement selection with two different assessments.
2. A pure leading assessor plus an inspector composing theme measures,
   profile assessment and leading assessment. This retains independent inputs
   and laws and gives future MCP/devtools consumers one structured result.
3. A browser-only inspector based on actual laid-out glyph contours. It can
   establish more concrete collisions but needs loaded text, layout, font
   provenance and horizontal contour tests beyond this approved envelope law.

Use form2 as the implementation choice; form3 remains a distinct future
boundary, not a fallback that silently upgrades an envelope warning. Pure
arithmetic does not need a formal state checker. Tests do not certify
unmeasured scripts, fallback, synthesized styles, shaping accuracy, line wraps,
actual glyph intersections or every component-library environment.
