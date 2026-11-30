# Theme composition: exterior-profile enforcement

Trigger: strengthening the composition oracle changes its pure model. This
analysis precedes that edit. The focused run `c8f1c8c23daf` confirmed that
`authored:theme-style-profile-ignored` survives the old three properties.

Preserve the named, adopted geometry and theme laws at the `rendered`
checkpoint: Inter-reference size, authored baseline advance, exterior reserves,
and valid returns. The existing history grammar, seeds, budget and tolerances
stay fixed. CSS representation remains free. No new product policy is added.

The current model predicts cap and advance from authored theme numbers. Add
derived above, below and two-line height from the caller's profile. These
reuse the exterior-profile law in geometry.oracle.test.ts: above is profile
above × cap + bleed; below is profile below × cap + bleed; two-line height is
above + advance + below. The exterior law and explicit advance law do not
conflict: a deeper profile expands only the outside of the text block.

| Part                    | Job and distinguishing witness                                                     |
| ----------------------- | ---------------------------------------------------------------------------------- |
| Role, base, ratio, step | Select normalized size; custom heading differs from custom body.                   |
| Body/heading leading    | Select baseline advance; distinct ratios distinguish the roles.                    |
| Font/style/DPR          | Exercise native normalization and rounding on actual loaded faces.                 |
| Profile above           | Reserve first-line space; shallow versus deep changes the upper edge.              |
| Profile below           | Reserve last-line space; losing only descent changes the lower edge.               |
| Bleed                   | Add CSS pixels at both exterior edges; zero versus 4 differs independently of cap. |
| DOM above/below         | Detect wrong profile forwarding even with correct scale and advance.               |
| DOM height              | Detect a block-size error with correct individual edge observations.               |

Reconstruction: the existing default/custom body and heading histories retain
their expectations. The deep custom heading (base 15.5, ratio 2, step 1,
leading 1.1, profile 1.75/.75/4) predicts cap 22.5537109375, advance 34.1,
above 43.468994140625, below 20.915283203125, height 98.48427734375.
The shallow profile predicts above equal to cap and below zero. A nearby
invalid negative profile-below is excluded by the unchanged primitive bounds.

Comparison: this is a refinement of enforcement, with the same legal input
domain and already adopted law. No observation formerly rejected is newly
accepted; the constant shallow-profile design previously accepted is rejected
by the added exterior check. Cap/advance checks are unchanged. No history
filter changes. These statements concern the explicit comparison rules, not
an assertion that sampled browser observations prove universal equivalence.

Adjacent forms considered:

1. Extend the independent input-to-geometry model and retain the existing
   browser driver. This directly expresses the adopted law at the receiving
   boundary; it adds three derived fields and one property.
2. Reuse the direct geometry oracle with a theme driver. It keeps the same
   geometry laws but needs inverse mappings from generated geometry to theme
   settings, adding machinery and potentially hiding role/default errors.
3. Compare composed output with a separate call to createTextStyle. It is
   compact but shares production logic and cannot establish the geometry law
   independently.

Use form 1 as the oracle implementation choice. There is no product choice or
new law requiring another decision. No formal state checker is useful for
this pure arithmetic composition. This does not certify paint, fallback,
soft-wraps, other browsers, or component cascade behavior.
