# CSS selection of the leaf baseline candidates

The same stylesheet selected the intended frozen leaf calculation on the three
recorded macOS browsers. Every portable case passed at the unchanged0.05px
threshold; forcing a different formula produced baseline failures. Selection
uses CSS feature queries, with no runtime font measurement or user-agent choice
on the clean path. This remains research; production CSS did not change.

| Browser | Portable cases | Wrong-formula failures | Maximum baseline / height error |
| --- | ---: | ---: | --- |
| Chrome158.0.8127.38 | 192/192pass | 164/192 | .010052 / .038715px |
| Firefox153.0 | 192/192pass | 192/192 | .026402 / .031218px |
| Playwright WebKit26.5 | 192/192pass | 172/192 | .014637 / .015798px |

Each lane also has192raw-control rows,576unique rows in total. Eight exact
static faces, three fractional sizes, two line heights, one/three lines and two
parent translations reuse the previous frozen holdout. All sensor perturbation
and wrong-selection counts are zero. The new v2 runs explicitly receive
DPR1,visual scale1 and900×700viewports. Receipt identity covers script, frozen
inputs, exact font bytes, Node and browser entry file before/after; it does not
hash every browser framework/resource.

The experimental cascade defaults to Chromium, selects the continuous candidate
under `@supports(font:-apple-system-body)`, then gives Gecko's candidate priority
under `@supports(-moz-appearance:none)`. These features are **engine proxies**;
they do not test rounding behavior itself. Correlation across other versions,
operating systems, forks and actual Safari's active stylesheet has not been
received. Safari's separately recorded capability signature agrees with the
candidate; its [native geometry experiment](../native-safari-20261124/README.md)
used the continuous formula directly.

Firefox153reports `textBox:false` and passes this experimental leaf path without
that property. The full production emitters still need unsupported critical CSS
replaced at their declared floors. Nothing here establishes nested/prose/native
control geometry, source loading/fallback, glyph paint or stable release support.
The numerical domain is a replay through a new CSS selector, not a new holdout
establishing generalization of the formulas.

[Independent review](review.md) verified every row, reopened font metrics/bytes,
and challenged the actual checker. It found missing display-premise enforcement
and a cleanup failure that could erase a receipt. The original source and
receipts remain preserved as v1. V2 enforces display/capability consistency and
saves primary plus cleanup errors; independent negative controls reject the
original defects and their context neighbors. All three actual v2 runs retain
the same geometry results. These controls are research instrument checks,
not registered production-oracle mutation kills.

Original and v2raw receipts are gzip files beside this record. Historical source
and pure review probes are in [source/](source/); they retain original local paths
and are not relocatable runners. The [archive manifest](manifest.json) records
stored and decompressed hashes. Exact embedded font payloads/licenses for these
same eight sources are preserved in the linked native Safari archive.
