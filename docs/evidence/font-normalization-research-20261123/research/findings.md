# Source Serif native control investigation

User-authorized TODO investigation; font-size study, algorithm and assets unchanged.

Current actual registered Source Serif4 constructed lowercase history still fails (current-actual): MUI large button7.77928877 vs expected7.02082717 after shrinking. Existing lowercase law reused, no relaxed comparison. Neighboring selected fault is blocked by this RED; no mutant kill claimed.

Independent isolated CSS cap/outline/Canvas reconstruction (probe) finds no >.05px discrepancy among selected Inter/WorkSans/SourceSerif400/700 sizes, including fractional/native button size. Actual minimal MUI source/compiler fixture (control) also matches: base16 large button9.35115 vs expected9.35826. Actual full existing integration fixture/compiler on a fresh page (full-fixture) matches this first-mount value too. Therefore these observations do not support changing the sizing formula or simply loosening/replacing its measurement. The difference may depend on prior mounted histories or driver/callback handoff. Full-family repeated history probe is running. No production/oracle measurement repair justified yet.

## Narrowed boundary

`detailed-advance` and `native-advance` distinguish original-size cap14.140625 from magnified cap12.74389648 at a17.1429px Source Serif4 MUI large label. Outline expectation is x advance10.82289; an unstyled lowercase glyph inheriting the actual native label measures12.015625 too. This is not only a computed-style-copy or Canvas issue; switching to the64x ideal probe alone would conceal the original-size mismatch.

`alias-advance` changes only the inherited probe's requested family to a new FontFace family containing identical supplied bytes: advance10.828125, then restores original family and12.015625 returns. This A/B/A is bounded evidence of font-family/selection/cache sensitivity, not a reason to change the desired size target. Both original and alias face descriptors show sizeAdjust100%, normal overrides and loaded status (`faces`). No asset/study/library change.

`alternatives` compares original normalization under new family aliases, corrected ex-height, CSS font-face size-adjust and explicit physical em. Cap, face-size-adjust and physical-em each stay within .01072px advance over3families×2weights×4sizes; corrected ex-height is materially wrong for Source Serif4. These alias-only probes do not reproduce original-family receiving by themselves and cannot certify a replacement mechanism. Font-face size-adjust is a promising asset-supplied experiment, requiring full native geometry/em/reference and provenance coverage before adoption.
