# Approved font-source normalization boundary

Approved by Kyle on November 23, 2026. The implementation and receiving evidence are being recorded; this approval does not claim the existing application is already wired to the compiler.

The browser investigation found a rendering mechanism problem independent of our pending visual-size study. Chrome can retain the wrong actual glyph scale after a size change when CSS `font-size-adjust` is used. A scratch `@font-face` `size-adjust` implementation avoids the measured history while preserving nominal CSS size, authored line height and native reference geometry. It does not solve input paint/clipping by itself.

I recommend an optional build-time source compiler. It would consume the exact source URL/bytes, face descriptors and measured instance already associated with a font, and emit internal `@font-face` aliases plus provenance. Theme controls stay unchanged. Normal browser CSS loading stays with the host; this slice would not add a runtime registry or promise zero layout shift.

The initial compiler boundary has four laws:

1. For each supplied exact measured face, generated output references its original source and preserves its face/variation identity, with the existing normalization factor applied exactly once. Source bytes and shaping/advances are preserved apart from that intended uniform scale; explicit weight/style selection and code-role ownership remain distinct.
2. At a loaded exact-face checkpoint, the current visual-size target is reached without changing the authored CSS size, line height, semantic spacing or reference-control geometry. Preserve actual-size glyph observations and independent ideal metrics; neither substitutes for literal paint certification.
3. Repeated compilation of the same source/instance/factor yields the same alias and descriptors, and a changed source or relevant descriptor cannot reuse incompatible identity. Changing line height or spacing alone does not create a different font source.
4. Missing source or exact-instance evidence remains visible and unverified. CSS-only usage remains available through the existing path; it does not gain a false exact-face/paint guarantee. Ambiguous nearest-face/synthetic selection must stay explicit rather than treated as exact.

The prototype and independent review motivated this approved boundary. Source descriptors, subset/variation selection, existing metric overrides and once-only code normalization need generated laws and actual browser receiving before shipping. Font loading heuristics and protective vertical-metric rewriting remain separate slices.

The alternative is to keep the current CSS mechanism while researching further. Physical CSS font-size changes need a substantially wider reference-em refactor because em spacing, controls and leading currently depend on nominal size.

Raw investigation is preserved in the repository at `docs/evidence/font-normalization-research-20261123/`. No human-study asset, measurement, session or sizing formula was changed.
