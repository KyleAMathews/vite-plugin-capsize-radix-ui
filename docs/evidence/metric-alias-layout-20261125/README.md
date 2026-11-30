# Vertical-metric aliases: bounded layout result

A frozen scratch candidate rewrites hhea/OS2 ascent/descent/gap fields toward
Inter-reference metrics while preserving original outlines, advances, shaping
and the current ordinary CSS appearance correction. It does not align every
tested baseline: Chrome has a retained1px counterexample.

| Installed engine on macOS/DPR1 | Josefin alias failures /12 | Source Serif alias failures /12 |
| --- | ---: | ---: |
| Actual Chrome158.0.8127.38 | 2 | 2 |
| Firefox157 | 0 | 0 |
| Playwright WebKit26.5 | 0 | 0 |

All four failures are at reference16px/line-height14.4px, one/two lines:
firstbaseline12.0125px versus Inter13.0125px. The other sizes are16.5and23.125px;
leading ratios are0.9and1.45. Original WOFF2, decoded-control SFNT and aliases
supply108rows per engine. All324rows retain explicit height/line advance,
source widths and unchanged baseline-sensor checks within the existing bounds.
The Chrome rounding explanation remains incomplete; no fitted variant followed.

Independent audits verify all table/whole-font checksums, only permitted
metric/checksum byte changes (Inter0/Josefin17/SourceSerif22), all1,095glyph
paths/bounds/advances and30finite shaped runs. The probe/source/asset freeze
remains intact. This is numeric layout plus source-preservation evidence,
not paint/clipping, actual Safari, old-floor or Windows certification.

This artifact would need a separate contract if pursued: the existing
protected-input transformer permits gap/checksum changes and preserves
ascent/descent; the ordinary compiler preserves source bytes. The failed
candidate gives no reason to change either contract now. No production,
test, API, dependency, policy or original font file changed.

[Records](records.tar.gz) retain the full report, builder, fixed probe, raw
receipts, byte/glyph audits, setup failure, freeze and independent review.
[Manifest](manifest.json) binds every archived record. The locally generated
font assets, dependencies and local review ledger are deliberately excluded.
Historical source paths identify the executed input, not bundled fonts.
