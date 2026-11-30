# Body-size spacing rhythm — 2026-11-23

Authority: Kyle Mathews (GitHub KyleAMathews), 2026-11-23, approved making rhythm the normalized base font size and auditing consumers/multiples.

Old law: R = body size × body leading. New law: R = body reference size. Paragraph gap = R × blockMarginBottom (default 1). Density scales layout spacing only. Insets use 1.5 R for lists/quotes; table padding is 1 R inline and .75 R vertically, minus its bottom border. These deliberate fixed multipliers preserve room close to the former default 1.45 leading without making spacing depend on leading.

Design grammar trigger: changes existing models. Preservation relation: named laws at helper results, generated stylesheets and browser geometry. Keep font/reference sizes, explicit body/heading line heights, profile compensation, terminal-block handling, explicit overrides, density behavior and native framework step ratios. Revise only spacing basis and deliberate inset/padding multiples.

Reduced model: size B controls spacing; independent leading L controls actual line height B×L (or measured Inter normal). Profile controls protection, consumed by surrounding margins. Density controls framework scale. All are necessary: changing B scales text/spacing; changing L changes lines but cannot change spacing; changing profile affects envelopes but not placement; changing density changes layout gaps but not prose gaps. Named context selects those inputs before resolution. Missing normal evidence still blocks resolved CSS, but cannot block body-size rhythm queries.

Reconstruction: B16/L1.5 yields rhythm16, line24, paragraph gap16. L1.625 changes line26 but keeps rhythm/gap16. B18 changes rhythm/gap18. Fractional/signed multipliers retain exact arithmetic; zero block gap leaves indentation/table padding. Insets24 and table16/12 at B16 remain independent of leading.

This is a contract revision, not same-observation refactoring: the old model accepts rhythm24 at B16/L1.5 and the revised rejects it; the revised accepts rhythm16 and the old rejects it. Histories/observations remain intact. Existing generated leading/size, density, context, normal/missing, profile, zero and signed dimensions distinguish these rules; constructed leading variants will explicitly exercise independence.

Adjacent forms: keep separate derived spacing and line height in each existing model (selected); introduce a shared model helper (shorter but less independent across boundaries); add a configurable rhythm basis (more public settings without a requested use case). No responsive or baseline snapping is added. Actual line height is already available from resolveLineHeight and emitted --type-line-height-N tokens.

Limits: current font normalization and browser requirements remain as documented. This revision does not establish cross-OS paint equivalence or stable-browser compatibility.

## SSR leading clarification

Kyle Mathews (KyleAMathews),2026-11-23: line height is deterministic; no body measurement or runtime JavaScript is required for SSR. Default numeric leading stays direct. Without an explicit custom InterReference, normal uses the pinned Inter file's ascent1984 + descent494 + lineGap0 at units2048, yielding19.359375px at size16. This is a deterministic reference, not every browser's native normal rounding. An explicitly supplied custom browser snapshot retains exact-size semantics and visible incomplete status; ordinary users never need one. Existing missing-evidence histories now explicitly supply incomplete custom snapshots. All dimensions remain in those histories; no formerly failing history is filtered out. The no-snapshot domain is independently generated in deterministic-leading.oracle.test.ts, including numeric/normal body/heading/code and contexts.

The oracle failed on unchanged production (17 failed/10 passed), including through the gap checker, before implementation. Actual measured font envelopes remain optional diagnostics and cannot gate the default stylesheet. The demo uses the default synchronous compiler and no longer measures Inter to generate CSS.
