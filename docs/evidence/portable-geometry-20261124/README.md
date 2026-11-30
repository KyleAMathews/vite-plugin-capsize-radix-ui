# Original-font baseline experiments

These are bounded geometry experiments with original source fonts, not production
repairs or browser compatibility certificates. The frozen appearance algorithm,
authored size/line height and font bytes are unchanged. A precomputed metric
correction can place a leaf text box without runtime DOM measurement, but the
candidate used-baseline formula differs among the tested browser engines.

| Engine and scope | Tested candidate | Holdout result |
| --- | --- | --- |
| Chrome 158, 102 exact static faces | Integer ascent/descent and half-leading rounding | 0/4,896 portable failures; maximum baseline error .010791px |
| Firefox 153, 102 exact static faces | Font-size rounding to 1/60px, selected metrics rounded to 1/1024 then ceiled, continuous half-leading | 0/4,896 portable failures; maximum baseline error .030090px |
| WebKit 26.5, same 102-face prior dataset | Continuous selected ascent/descent and half-leading | 0/4,896 continuous-candidate failures; maximum baseline error .016397px |
| WebKit 26.5, fresh frozen eight-face holdout | Same continuous candidate | 0/192 failures; maximum baseline error .014636px |
| Actual Safari27, native UI, same frozen holdout | Same continuous candidate | 0/192 failures; maximum baseline error .014636px; separate reviewed receipt |

Chrome's rounded candidate fails 172 of the fresh 192 WebKit cases. The earlier
WebKit receipt's top-level summary deliberately evaluates the Chrome candidate
and is RED (4,596/4,896). Do not overwrite that report: its separately recorded
continuous rows are analyzed in [the retained summary](webkit-baseline-prior-summary.json).
The fresh WebKit holdout then tests that candidate independently.

Full observations are gzip archives, identified by raw hashes in [results.json](results.json).
The original source metrics catalog remains in the [research probe](../../research/future-work-20261124/probes/portable-text-geometry/source-metrics.json).
Historical scripts retain local paths, original selected fonts and independent
holdout parameters. The [WebKit source analysis](webkit-baseline-research.md)
and [source manifest](webkit-source-manifest.json) cite a pinned upstream source
snapshot explaining its continuous metric path. That upstream revision is not
claimed to be the installed browser binary's exact source revision.

The experiments cover original-size leaf text, explicit line height, fractional
sizes, multiple lines and translated parents, with marker-interference checks.
The [later actual Safari receipt](../native-safari-20261124/README.md) includes
native UI attribution, exact payload/licenses and two reviews; it is independent
of Playwright's browser label. The [later CSS-selection probe](../portable-css-dispatch-20261124/README.md)
receives the candidate feature-query cascade on the recorded Chrome/Firefox/WebKit
installations. It establishes a bounded engine proxy, not a universal selector.

These experiments do not establish a general portable engine-selection mechanism, arbitrary CoreText
metric selection, nested composition, original glyph paint/clipping, native
editors, fallback, browser floors or Windows/Linux. Those remain
the next receiving and representation boundaries.
