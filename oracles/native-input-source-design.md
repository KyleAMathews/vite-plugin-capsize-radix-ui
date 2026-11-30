# Protected native-input source —2026-11-23

Authority: Kyle Mathews (KyleAMathews),2026-11-23, approved the four laws in the protected-input asset proposal and the oracle-first implementation plan.

Named laws preserve original source/face/measurements and all non-leading data, authored sizing/leading/spacing/native frames and ordinary prose, tested paint/editing, and visibly missing evidence with CSS-only use retained. A ready build artifact is not a browser paint verification.

First slice: prepareNativeInputSource accepts one exact static WOFF2/SFNT source and exact measurement, emits a separately identified unscaled input-only face. Only OS/2 and hhea line gaps plus required checksum bookkeeping can change. The old compileFontSource function remains byte-preserving. Glyph-envelope measurement chooses reserve; no fixed2em promise is adopted.

Parts/witnesses: raw source bytes/resource distinguish hash mismatch; exact face/anchor distinguish wrong weight/resource/synthesis; decoded source distinguishes WOFF2/SFNT representation; glyph envelope distinguishes clipping reserve from glyph scaling; derived bytes/hash and source anchor distinguish provenance from output identity. Missing bytes/unsupported instances remain structured unverified. No browser or theme settings are inputs to this build artifact.

Pure model: independently decoded original table bytes and independently measured outline hull. Compare allowed changed offsets, immutable source, valid checksums and envelope containment, without requiring production's chosen reserve formula. Adjacent representation is patched descriptor-only CSS: it retains original bytes but fails the measured WebKit input receiving witnesses, so binary preparation is retained as the portable implementation candidate. Derived aliases will be bound separately to original source evidence; neither a prepared artifact nor an alias name supplies verified native paint.

No design-grammar trigger fires for this new two-property artifact model: there is one invalid-premise decision and otherwise a pure preservation relation, with distinct witnesses. Browser receiving is a separate boundary, not additional branches in the artifact model. Existing source compiler and sizing study are unchanged.

Initial oracle records missing public preparation as a structured unavailable observation rather than a module-load exception, permitting RED on absent feature before the new entry is implemented. Browser RED will separately retain actual clipping on original sources.

Review strengthening retains all adopted laws. The source parser and oracle share trusted external WOFF2 decoding and outline interpretation primitives (wawoff2/fontkit), not patch logic. The preservation relation compares exact independent source bytes and face descriptors. Original cap-height evidence remains a trusted supplied measurement; parsing provides x/U sanity checks, not independent authentication of all metadata. This avoids treating font-table cap metrics as authority over supplied measurements.

Structural directory corruption is a separate invalid-premise family: hhea ranges overlap OS/2 ascender/Windows fields, or GDEF aliases OS/2 leading. The oracle requires structured unverified before any mutation, with complete requested identity and unchanged bytes/evidence. Valid displays/subsets and declared italic metadata are generated and parsed exactly; these descriptor tests use normal-outline fixture bytes and do not certify actual italic rendering.
