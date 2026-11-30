# Independent visible-fallback evidence review

2026-11-25. Pure asset/receipt/PNG audit only; no browser run, production call, source edit or coverage-expansion request. I reviewed the probe, report, four raw histories, summary and derived measurements, then independently remeasured the existing font files and recomputed the retained screenshot/DOM comparisons. Original evidence was preserved.

**Verdict:** the bounded conclusions and table values are supported. The report's opening originally reversed the transitions; the author corrected it during review to **Josefin Sans→Inter** and **Work Sans→Inter**. No other actionable erroneous claim was established. The fallback-selection recommendation is clearly a proposed first direction, not an adopted fitting algorithm or portable receiving result.

## Source and measurement identity

All four recorded source-file hashes match the current files at review time. Exact Inter/Josefin/Work Sans resource hashes match the actual supplied WOFF2 bytes, and parsed PostScript identities match the raw receipts. All three files have OS/2 weight400 and no variation axes. Josefin's internal `JosefinSansThin-Regular` name is correctly reported rather than inferred from its external family label.

Using the fixed238ASCII-letter/digit corpus, I independently parsed actual lowercase-x bounds and mean visible-glyph widths. They match every recorded anchor. I computed the normalized geometric score directly from those inputs—without calling production `fontScale`—as x-ratio^(5/8)×visible-width-ratio^(3/8), then divided Inter's score by the candidate's score. Results agree with the report within floating-point rounding:

| Face | Independent correction | Ordinary appearance-score bias | Normalized physical equivalent at reference16 |
| --- | ---: | ---: | ---: |
| Inter |1|0%|16px|
| Josefin Sans |1.2302956800506293|−18.7187262204%|19.6847308808px|
| Work Sans |1.0496234251698193|−4.7277360604%|16.7939748027px|

The report's inverse-correction bias and `S(fallback)/S(primary)` descriptor ratio are correct for this primary-Inter recipe. They are calculations under the frozen sizing candidate, not new perceptual evidence. Public Typography packets remain the receiving path; the separate enhanced alias uses unchanged font bytes and does not alter the source compiler.

## Held and visibly painted fallback premise

Each raw history records exactly one held GET for the primary alias, with pending promise and loading face status at the held checkpoint. Supplied fallback, enhanced fallback and independent Inter reference faces were explicitly loaded first. Actual Chromium platform-font reports show the expected custom supplied fallback in ordinary/enhanced witnesses and Inter in the independent reference. This supports the fixture's selected-face premise without treating computed family or font-set readiness as selection evidence.

I independently decoded all four held PNGs and recomputed the dark-pixel comparisons. The ordinary/raw-physical and enhanced/normalized controls have the reported counts/bounds and zero unmatched dark pixels within1px. Their origin-normalized dark-pixel sets are actually equal in these retained specimens, so the report's stronger matching description is supported here:

- Josefin ordinary551pixels/164×16; enhanced803/202×19.
- Work Sans ordinary505/176×15; enhanced570/185×15.

These nonempty raster witnesses establish visible fallback, alongside selected-font evidence and the genuinely pending primary request. The tolerance/crop observation is not a certificate of every glyph's paint or absolute baseline alignment. No elapsed sleep selected the checkpoint; direct CDP capture avoids a helper waiting for global font readiness.

## Success, failure and table verification

On both successes, the primary promise fulfills, its face becomes loaded, and ordinary/enhanced platform-font reports switch to Inter. On both404s, the primary promise rejects, its face is error, and the same supplied fallback remains selected even though the font set ultimately reports loaded. Failure histories preserve their ordinary/enhanced line strings, line counts and paragraph heights exactly. No acquisition, page or cleanup error is recorded; the404console diagnostic remains visible.

The Inter prefix advance261.203125px is bracketed by260.703125and261.703125px. The actual independent Inter first-line strings differ across that boundary, so this is a real wrap-boundary control, not merely two arbitrarily chosen widths.

I recomputed both widths' paragraph differences and short-witness advances. The tables are correct: ordinary Josefin10→10/0px, enhanced Josefin12→10/−46.40625px, and ordinary/enhanced Work Sans11→10/−23.203125px. Reported witness advances166.750,205.09375,179.640625and188.515625px agree with the receipts against Inter177.640625px. Josefin's10corresponding line strings change at the lower width and2at the upper; Work Sans's first line agrees below the boundary and differs above. Unchanged paragraph height therefore cannot be read as unchanged wrapping.

Across ordinary/enhanced held/settled checkpoints, computed line height stays23.2px and all recorded reference-size, heading-leading, rhythm, block/paragraph gap, indent and profile tokens are identical. The16px semantic gap versus12.5px measured paragraph-box gap distinction is correctly stated. Existing font-dependent protection padding remains visible in the raw data; token invariance should not be paraphrased as every computed padding being invariant.

The enhancement is correctly limited: repository `browser-support.mjs` pins the core Safari16.4floor and disallows active size-adjust descriptors there. A Chrome enhancement observation is not a core compatibility result. Only two preloaded supplied alternatives, one Inter primary instance, one corpus, two widths and one Chrome build are received. Cold second-font acquisition, arbitrary local availability and the other listed roles/platforms remain outside this diagnostic. No universal no-reflow, numeric-tolerance or registered-oracle verdict is inferred.

## Archiving and font bytes

**The four raw history JSON files do not embed font binaries.** I checked the complete files for data-font/base64 markers and exact full/prefix base64 encodings of the supplied fonts; all checks are negative. Their asset records contain paths, SHA256/PostScript identity and measurements; their large `packets` fields contain CSS rule data, not the dynamically constructed @font-face/data-URL registrations. There are no byte/buffer/base64 fields.

The probe constructs data URLs in memory when run, but the saved probe source contains interpolation code rather than literal encoded font assets. Archiving the selected raw JSON, source script, summaries, review results and screenshots therefore does not copy the underlying font files through those artifacts. Keep any separate `prototype/dist/assets` files outside that subset unless deliberately distributing them under their licenses. This is an artifact-content finding, not a new license determination.

## Review artifacts and scope

`review-visible-fallback.cjs` is the independent pure audit; `review-visible-fallback-checks.json` preserves source/resource checks, independently derived scales, raster comparisons, both-width line/height differences, token invariance and byte scans. `review-visible-fallback-hashes.json` identifies this report and the retained evidence. The review result contains no font bytes.

Oracle-review principles were applied to authority, independent calculations, selected/visible premises, actual checkpoints, failure fidelity and claimed limits. This is a diagnostic review: no new registered oracle, adopted fallback law, generated campaign, mutation kill or bug-class closure was produced. The corrected transition direction is resolved; no new experiment or broader matrix is requested by this review.
