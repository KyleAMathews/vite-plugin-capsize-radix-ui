# Reversed baseline-wrapper v3 receiving

The exact reversal predicted in [the frozen Gecko source note](gecko-baseline-export-research.md) passes the same four bounded cases in Chrome 158.0.8127.38, Firefox 153.0 and WebKit 26.5. All 12 candidate rows satisfy both endpoint checks within the unchanged 0.05px tolerance. Marker removal changes neither height nor width in any of the 24 received rows.

This is an observed representation result, not production integration, proof of general CSS portability, or proof of the installed Gecko binary's exact execution path. Original v1 and v2 failures remain retained. The source note and every file hashed by the three prior receipts are unchanged.

## Frozen input and one change

[The v3 script](portable-baseline-wrapper-v3.cjs) copies v2, then applies exactly the source note's reversal: inner last-baseline grid with `grid-template-rows:0 auto`; spanning text with its large negative margin at the end; descent guide only in row 2; outer first-baseline grid with the ascent guide. The 1000px negative margins remain a bounded research device. Guide content, columns, font bytes, sizes, leading, widths, viewport, sensor rules and endpoint tolerances are unchanged. Chrome ran first and passed before receiving Firefox and WebKit. No random variants, font substitutions, production/oracle/API edits, dependency changes or browser-floor changes were made.

Exact Inter 400 normal source SHA256: `8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`.

The targets remain first text baseline `A = 19.4609375px` and `outerHeight - actualLastBaseline = D = 7.23828125px`, with authored body line height 23.2px. The actual Radix 3.2.1 Text size 8 SSR markup retains its established 45.2548339959px size and 65.6195092941px authored line height; each engine's computed size/leading and mixed-line baseline advance match its own reference row. No content was shrunk and no leading was increased.

## Received endpoints

Case order is one line at width 600, three explicit lines at width 600, larger native inline followed by a body line at width 600, and ordinary wrapping at width 140. Candidate line counts remain 1/3/2/5.

| Engine | Candidate heights in case order (px) | Max first error (px) | Max descent error (px) | Failed cases |
|---|---|---|---|---|
| chromium 158.0.8127.38 | 26.6875 / 73.09375 / 60.3125 / 119.5 | 0.001937500 | 0.010531250 | 0/4 |
| firefox 153.0 | 26.699997 / 73.100006 / 60.616669 / 119.5 | 0.006062500 | 0.005284302 | 0/4 |
| webkit 26.5 | 26.6875 / 73.09375 / 60.453125 / 119.5 | 0.001937500 | 0.010531250 | 0/4 |

Firefox's native `text-box` reference is unavailable (`CSS.supports` false); its untrimmed diagnostic rows are not native-reference failures. The Firefox candidate passes the independent endpoint targets, and its multiline heights now grow rather than staying at the one-line height observed in v2. This agrees with the prediction made before receiving: populating the inner last-baseline group in CSS row 2 allows a first-baseline fragment fallback at the unset track index 0. Agreement does not attest the exact patched binary source or establish a browser bug.

Chrome's candidate heights and markers match its native reference rows. WebKit's candidate first anchor and descent satisfy the independent targets; tiny native-reference differences remain within the retained tolerance. The v3 mixed native-inline baseline advance equals the corresponding reference-row advance within each engine, allowing floating-point rounding. Marker effects are zero.

## Artifacts and scope

- [Chrome receiving](portable-baseline-wrapper-v3-chromium.json)
- [Firefox receiving](portable-baseline-wrapper-v3-firefox.json)
- [WebKit receiving](portable-baseline-wrapper-v3-webkit.json)
- [v3 receipt with input preservation checks](portable-baseline-wrapper-v3-receipt.json)

The result supports this wrapper representation for these four cases and exact source/size/environment. It does not receive other fonts, tall content beyond the negative-margin bound, nesting, host semantics, writing modes, fragmentation, selection/accessibility, complete composition laws or an approved public wrapper/API contract. Normal SSR geometry remains a requirement; these measurements are test instrumentation only. Adoption and any broader receiver remain separate decisions.
