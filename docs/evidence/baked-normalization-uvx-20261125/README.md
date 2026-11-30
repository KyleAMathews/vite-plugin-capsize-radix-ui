# Baked appearance-normalization experiment — November 25, 2026

Using the user's suggested `uvx --from fonttools ttx` works. Direct PyPI requests failed, but those failures did not establish that FontTools was unavailable. The working tool is FontTools 4.68.0; the generated prototypes and independent audit now exist. No project dependency or lockfile changed.

One frozen construction was tested: Inter, Josefin Sans and Source Serif 4, static normal 400; one dimensional scaling pass using the existing 5:3 appearance correction; common 2048 UPM and exact Inter vertical metrics. Original-font controls request R*S, generated faces request R, with explicit authored line height. Ordinary HTML paragraphs use no wrappers, text-box trimming, descriptor adjustment or baseline-dependent CSS.

| Engine on macOS arm64 | Generated geometry cases | Maximum baseline difference from Inter | Maximum block-height error | Maximum source/generated text-width drift |
| --- | --- | --- | --- | --- |
| Chrome 158.0.8127.38 | 36/36 pass | 0px | 0.0125px | 0.109375px |
| Firefox 157.0 | 36/36 pass | 0px | 0.016669px | 0.333313px |
| Playwright WebKit 26.5 | 36/36 pass | 0px | 0.0125px | 0.015625px |

Each engine retains 108 total rows: 36 original WOFF2 controls, 36 decoded controls and 36 generated cases. The unchanged matrix has R16/16.5/23.125, line-height ratios .9/1.45, one/two lines and a .375px translation. All 324 marker-removal observations have zero measured interference. The vertical diagnostic stays .05px; its separate .02px sensor bound does not certify width preservation. Width drift is reported without inventing a new tolerance.

Independent Fontkit inspection covers all 1,095 glyphs, paths/topology/coverage and ten shaped runs per face. Direct scalar rounding remains within half a destination design unit; resolved compound-point residuals reach .959541/1.337686 units for Josefin/Source Serif. The independent FontTools audit checks every dimensional/layout record and unchanged name/STAT/GSUB semantics. Its 175,393 assertions are consistency checks, not additional browser cases.

The first build stopped at an overly strict raw GSUB-byte equality check after Inter reserialization. That attempt/log is retained. The final builder and independent audit verify complete parsed cmap/GSUB semantics instead; the binary layout changed without a substitution-semantic change. Generated name/STAT serialization also changes while complete parsed records remain equal. FontTools correctly clears head.flags bit 1 for Josefin/Source Serif after recomputed bounds cease to match independently rounded LSBs; OS/2 metric selection and component attachment flags remain unchanged. The review explains the affected glyphs. No table delta is hidden by a blanket byte-preservation claim.

This is a promising **vertical geometry prototype**, not production adoption. Raster/hint behavior, retained ink/clipping, native editors/carets, arbitrary wrapping, fallback transitions, other fonts/scripts/instances, Windows/Linux, actual Safari and old browser floors are unreceived. The remaining width drift can change wrapping. No normalization coefficients or frozen studies were changed.

Generated assets remain in the local research workspace. They are deliberately excluded from this versioned record pending internal naming/license and production-artifact policy work. The archive preserves their hashes, original identities, scripts, frozen plan, observations, failed attempt, independent inspections/audit/review and tool version. Reproduction requires the existing exact original fixtures and the pinned FontTools tool. No modified font is published, no production CSS uses these files and no public compiler contract is silently changed.
