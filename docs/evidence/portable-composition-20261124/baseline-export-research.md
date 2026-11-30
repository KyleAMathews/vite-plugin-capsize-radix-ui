# Baseline export: cause, source-motivated two-row variant and receiving

Research November25,2026. No production, oracle, dependency, study, API or browser-floor change. Initial work was source/spec-only; a later explicit instruction authorized exactly one separate two-row/span2 variant on the existing four cases, Chrome first and then Firefox/WebKit if Chrome passed. No other variants were run.

**The one-row failure has a source-supported explanation:** the inner grid's shared first-baseline alignment takes priority over a text child's actual last baseline when the container exports its baseline set. A two-row text-spanning form separates those paths in the inspected Blink implementation and works in the tiny Chrome/WebKit receivers. Firefox153 still fails multiline bottom reservation, so this is not a portable replacement at the declared floors.

## Primary sources

Read November25,2026:

- [Published CSS Grid1 §10.6](https://www.w3.org/TR/css-grid-1/#grid-baselines), CR draft March26,2025.
- [Grid1 editor's draft §10.6](https://drafts.csswg.org/css-grid-1/#grid-baselines), October12,2026 text, including its spanning-item rules. The published and current draft formulations are not identical; neither identifies the exact source of an installed browser.
- [CSS Box Alignment3 §9.1](https://www.w3.org/TR/css-align-3/#baseline-export) and [baseline groups §9.2](https://www.w3.org/TR/css-align-3/#baseline-sharing-group).
- [CSS Flexbox1 §8.5](https://www.w3.org/TR/css-flexbox-1/#flex-baselines).
- [CSS Inline3 `baseline-source`](https://www.w3.org/TR/css-inline-3/#baseline-source).
- [Blink `grid_layout_algorithm.cc`, pinned revision `b71505b9e1f146f4dbe156328fd90bc2e53f3ecb`](https://chromium.googlesource.com/chromium/src/+/b71505b9e1f146f4dbe156328fd90bc2e53f3ecb/third_party/blink/renderer/core/layout/grid/grid_layout_algorithm.cc), especially `BaselineAccumulator` around3158–3290 and propagation around3437. [Retained source](baseline-export-sources/blink-grid_layout_algorithm.cc) and [source manifest](baseline-export-sources/blink-source-manifest.json).
- Retained public MDN BCD: [`baseline-source`](baseline-export-sources/baseline-source-bcd.json), [`align-items`](baseline-export-sources/align-items-bcd.json), and [`display`](baseline-export-sources/display-bcd.json).

Direct shell retrieval of Chromium/W3C domains hit the sandbox's network allowlist. Specs were read through the public web tool; the same pinned Blink revision was retrieved from its public raw GitHub mirror. Two guessed auxiliary Blink filenames returned404 and remain in the manifest. These retrieval events are not browser or typography failures. The inspected Blink revision is explanatory source, not claimed exact provenance for Chrome158's binary.

## Why the one-row inner grid loses its actual last text baseline

Grid export considers occupied edge tracks and prioritizes shared baseline alignment there. The current draft distinguishes first/last preference and then falls back to an item's own baseline set; its spanning rules restrict which track supplies that participation. First alignment is not an instruction to preserve a separate actual text-last export.

The inspected Blink accumulator makes the consequence concrete:

1. It records first/last fallback baselines from the corresponding child fragment, together with grid placement and the first/last occupied row-set indices.
2. It separately records major/minor shared row baselines.
3. `LastBaseline()` prefers a last-row minor baseline, then a last-row major baseline, and only then the saved fragment last-baseline fallback.

With one inner row, that row is both first and last occupied. Its shared first/major baseline wins for both exported ends. The outer `last baseline` therefore receives a valid **container** baseline that happens to be the first/shared one; it is not a request to ignore the container's export rules and find a descendant text line. That matches the original result: text's first anchor is correct while the outer reservation stays `A+D` for any line count. No font-metric hypothesis or browser-bug claim is needed.

## Why the obvious display/property changes are not a proven escape

**`baseline-source:last`:** this selects an inline-level box's alignment preference; it does not create an unavailable last baseline inside a grid container. A grid item is blockified, and this property is specified for inline-level boxes. BCD reports Chrome111, Firefox115 and no Safari support, missing the core Firefox113/Safari16.4 floors. It cannot become a critical fallback here.

**`display:block` / `inline-block`:** a normal block container can forward first/last baselines from its in-flow line boxes or contributing block child. Adding a block shell around the same grid therefore forwards the grid's already-selected export; it does not inspect the text behind it. Changing the baseline-aligning inner grid itself into a block removes its grid first-anchor mechanism. Inline-block defaults to its last baseline for inline alignment, but that preference does not override a nested grid's own baseline construction; blockification when used as a grid item adds another distinction. No such alteration was tested.

**Row flex:** Flexbox likewise gives shared baseline-aligned items priority when constructing the relevant main-axis baseline set. Replacing a one-row grid with a same-axis baseline-aligned flex row is not source-supported as a cure for this coupling. Column flex changes axis mapping; its cross-axis export has different fallback rules, but its alignment no longer supplies the same vertical first-anchor operation. No flex result is claimed.

These are limitations of particular constructions, not a proof that CSS-only baseline reservation is impossible. Extra wrappers, a different formatting structure, or future features remain separate research/API questions.

## The one justified next variant

The source suggests removing the shared group from the **last occupied inner track**, while keeping it in the first:

```css
.inner {
  /* existing columns, first-baseline alignment and margins retained */
  grid-template-rows:auto 0;
}
.inner > .text { grid-row:1 / span 2 }
.inner::after { grid-row:1 }
```

The real text spans both rows; the first-baseline guide stays in row1. In the inspected accumulator, text's span makes row2 the last occupied row set. The shared first baseline remains associated with row1. The last-row shared-baseline tests can then fail, allowing the text fragment's actual last-baseline fallback to be exported. A zero-height row is still structurally occupied by that spanning item; the code tracks row-set identity, not only positive geometric height.

This is a discrete source prediction, not a random margin tweak. It keeps the same two wrappers, guides, exact Inter source, source sizes/leading, widths and large sacrificial margins. No duplicate text, runtime measurement or font rewriting is introduced.

The syntax itself uses existing Grid1 row placement, first/last baseline alignment and negative margins. BCD reports first-baseline alignment at Chrome59/Firefox52/Safari11, and last baseline at Chrome108/Firefox52/Safari16.2. Those version facts fit the declared floors. They do **not** guarantee the particular export/auto-sizing behavior, as the receiving below demonstrates.

## Exact bounded receiving of v2

New artifacts only:

- [v2 script](portable-baseline-wrapper-v2.cjs)
- [Chrome158 results](portable-baseline-wrapper-v2-chromium.json)
- [Firefox153 results](portable-baseline-wrapper-v2-firefox.json)
- [WebKit26.5 results](portable-baseline-wrapper-v2-webkit.json)
- [v2 receipt and original-preservation check](portable-baseline-wrapper-v2-receipt.json)

All three receivers use macOS, Node24.19.0, DPR1 and the same original Inter400normal SHA256 `8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`. Chrome is the explicit installed Chrome158.0.8127.38 executable; Firefox153 and WebKit26.5 are the installed Playwright-selected engines. No downloads or browser settings changed.

Each engine runs exactly four cases/eight rows: one line, three explicit lines, two lines with the larger Radix size8 inline request, and five normal wrapped lines at140px. The candidate must place the first baseline at `A=19.4609375px` and reserve `D=7.23828125px` after its actual last text baseline, at the original.05px threshold. Sensor width/height effect remains limited to.02px. These targets do not use a selected-face native-baseline formula. The native reference comparison is supplemental.

| Engine | Candidate heights:1line /3lines /native inline /5wrapped lines | End-point result |
| --- | --- | --- |
| Chrome158 |26.6875 /73.09375 /60.3125 /119.5px|4/4 pass; same heights/baseline positions as native trim|
| Firefox153 |26.699997 /26.699997 /26.699997 /26.699997px|1/4 pass; multiline descent reservation still fails|
| WebKit26.5 |26.6875 /73.09375 /60.453125 /119.5px|4/4 pass; differences from native trim stay below.05px|

All24 rows have zero recorded text-sensor height/width effect. The candidate retains widths, native inline size/leading and wrapped-line counts in these finite cases. Maximum candidate first/descent error in the passing Chrome/WebKit cases is about.011px.

Firefox's first anchor is also correct within.007px, but its multiline outer height remains one-line-sized. Three-line descent target error is−46.405284px; native-inline−33.921284px; wrapped−92.805284px. Its `textBox=false` reference rows are unsupported diagnostics and are not used to reject it. The independent `outerHeight - actualLastBaseline = D` relation is enough to reject the candidate's exterior reservation.

Thus the same source-grounded variant works in two current engines and fails in a third. This receipt does not locate Firefox's internal branch, prove its source revision or establish a browser bug. Feature availability and the inspected Blink source are insufficient evidence for portable export semantics.

## Handoff and remaining limits

The useful positive is narrower than “portable trimming”: first-anchor baseline alignment handles the larger native inline without engine-B formulas, and the two-row export path can reserve the last baseline in Chrome/WebKit. The missing piece is a representation whose first/last export and auto-sizing contract is received consistently, including Firefox and oldest supported products.

Do not adopt the two-row form or add engine-specific structural branches on this evidence alone. Further source investigation may explain the Firefox result; no additional display/row/flex variants were attempted here. Original one-row script/results/receipt remain unchanged, and the earlier table-pseudo composition artifacts remain separate.

Even a later cross-engine success would still require decisions about mandatory wrappers and checks for semantic selectors, lists/containers, selectable text, intrinsic sizing, author decorations, negative-margin bounds, keyboard/accessibility behavior, glyph paint/clipping, fallback and other OSes. No new API, requirement restriction, automatic fitting, browser-floor change or CSS-only impossibility conclusion follows from this research.
