# V3 DPR 2 and size/content edges

The unchanged v3 wrapper passes all five specified cases at DPR 2 in Chrome 158.0.8127.38, Firefox 153.0 and WebKit 26.5. All 15 candidate cases meet the same 0.05px first-baseline and last-descent targets. Every one of the 30 received rows has zero marker height/width effects. Candidate widths and line counts are correct.

The 128-line case has a text box approximately 2970px tall and passes in every engine with the original `-1000px` margins. Thus total text height greater than 1000px is not itself a failure condition for this form. The earlier description of the margins as a bounded research device remains appropriate, but it should not be read as a demonstrated 1000px maximum content height.

## Exact bounded follow-up

[The new source](portable-baseline-wrapper-v3-dpr2-edges.cjs) preserves v3's wrapper CSS byte for byte, verified before receiving. The only inputs varied are the authorized body reference size, explicit line height, explicit line count, and DPR. There are no structural variants, new negative constants, fonts, dependency installs, production/oracle/law/API changes or browser-floor changes. The exact source and all original inputs were [frozen before receiving](portable-baseline-wrapper-v3-dpr2-edges-freeze.json). Chrome, Firefox and WebKit ran sequentially. The receiver would stop immediately on a real candidate failure; none occurred.

All five cases use DPR 2, a 1000×1000 CSS-pixel viewport, scale 1, and the exact Inter 400 normal resource SHA256 `8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`. Headless browser identities, actual `devicePixelRatio`, resolution media result, screen metadata, font-loading status, executable paths, Playwright/Node versions, OS/architecture, computed display/font/line-height values and source hashes are retained in each result and the receipt. These are headless DPR settings, not physical display coverage.

The profile remains `above:1.5`, `below:0.45`, `bleed:2`, with `A = R*1490/2048*1.5+2` and `D = R*1490/2048*0.45+2`. Each case has an explicit authored line height H; no automatic leading adjustment is applied.

| Case | R (px) | H (px) | Width (px) | Expected lines |
|---|---|---|---|---|
| Small size, tight leading | 9 | 4.5 | 600 | 3 explicit |
| Large size, loose leading | 72 | 180 | 600 | 3 explicit |
| Long text | 16 | 23.2 | 600 | 128 explicit |
| Original native inline size 8 | 16 | 23.2 | 600 | 2 |
| Original soft wrap | 16 | 23.2 | 140 | 5 |

The explicit-line content remains `Hgypqj`; the original word-level `white-space:nowrap` spans and wording remain in the soft-wrap case. The native inline retains the established actual Radix 3.2.1 Text size 8 markup and authored 45.2548339959px size / 65.6195092941px leading. Its computed size and leading equal the paired reference row within each engine.

## Received results

Heights below are in the case order above. Endpoint errors use the raw marker positions; the prior three-decimal diagnostic values are also retained. Both calculations pass the unchanged 0.05px threshold.

| Engine | Candidate outer heights (px) | Maximum first error (px) | Maximum descent error (px) | Failures |
|---|---|---|---|---|
| chromium 158.0.8127.38 | 25.75 / 466.125 / 2973.484375 / 60.3125 / 119.5 | 0.011718750 | 0.010156250 | 0/5 |
| firefox 153.0 | 25.766663 / 466.133331 / 2973.100098 / 60.616669 / 119.5 | 0.007553101 | 0.005584717 | 0/5 |
| webkit 26.5 | 25.75 / 466.125 / 2973.09375 / 60.453125 / 119.5 | 0.011718750 | 0.010156250 | 0/5 |

Every engine receives line counts 3/3/128/2/5 and widths 600/600/600/600/140. Relative marker advances match the paired reference rows within 0.02px. This preserves each engine's own line-box quantization, including accumulated rounding over 127 line advances; the test does not substitute an ideal `127*H` for the actual last baseline. Firefox does not support the native `text-box` reference, so those paired rows are untrimmed diagnostics; the independent A/D endpoints are decisive.

| Engine | 128-line text height (px) | First baseline within text box (px) | Last baseline to text-box end (px) |
|---|---|---|---|
| chromium | 2970.000000 | 17.006250 | 6.196875 |
| firefox | 2969.600098 | 17.600000 | 5.600165 |
| webkit | 2969.593750 | 17.412500 | 5.790625 |

The long text extends the distance between the first and last baselines while the local first/last baseline insets remain small. Across all five cases, those local insets are far below 1000px. These observations are consistent with the negative margins providing local cancellation for baseline insets rather than limiting total text height. They do not prove that this is the only bound, identify the precise failure threshold, or receive a case with a 1000px local inset. No further cases or constants were tried.

## Preserved evidence

- [Chrome result](portable-baseline-wrapper-v3-dpr2-edges-chromium.json)
- [Firefox result](portable-baseline-wrapper-v3-dpr2-edges-firefox.json)
- [WebKit result](portable-baseline-wrapper-v3-dpr2-edges-webkit.json)
- [Receipt and original-input hash checks](portable-baseline-wrapper-v3-dpr2-edges-receipt.json)

All 22 previously frozen files remain unchanged, including the original v1/v2 failures, v3 results, source prediction and receipts. This remains representation research. Public integration, host semantics, additional sources/platforms and untested composition behavior require separate decisions and evidence.
