# Independent review: CSS size accounting

Reviewed 2026-11-24 by `/root/research_oracle_foundations`. Scope: `scripts/measure-typography-css.mjs`, `css-size-current/results.json`, final artifacts in `css-size-final/`, and the original `work/css-plan-20261124/baseline.json`. No repository source edit, SSR rerun, browser run or full campaign was performed by this reviewer. The reviewer transformed only saved CSS to verify its minified size and independently rehashed/recompressed the saved bytes.

**Verdict: the reported totals, artifact identities, compression metrics, original-row comparison and 50× target arithmetic are supported for this fixed fixture. No accounting blocker found.** These measurements establish a baseline, not a CSS reduction or typography/rendering correctness result. The MUI full-output target is111,204 raw bytes; its separate net-addition target 109,730 is informational and is not interchangeable with the full-output target.

## Independently verified receipt

The bounded audit is preserved in `review-css-size-accounting.{cjs,json,log}`. It verifies 19 metric packets over 13 unique CSS payloads: the eight main outputs, eight corresponding core views, two native-role files and stock-MUI file. For every packet, raw byte length, esbuild minified byte length, gzip size, Brotli size and SHA256 match. MUI core views are independently recovered as byte prefixes of the full artifacts and checked against their recorded core hashes. The full MUI artifact is also checked as exact core bytes + one newline + exact native-role file bytes.

All 11 saved CSS files are byte-identical between `css-size-current` and `css-size-final`. All 26 first-party/script/package/lockfile source hashes in the final report match the files read by this reviewer, and the measurement script is stable across the audit. The final run changed only its reporting of MUI's full-output target: its CSS payloads did not change. The script SHA256 is `ed3b1f89d6678ceb9bc887e5bc969ae26879ddf4fb2b890765c8df2be35fd943`; final-results SHA256 is `db4f66cde2131e241a4412317826b76a1bd5346380a6d6163e6c0c94855f7428`.

The audit runtime is Node 24.19.0, esbuild 0.27.2, zlib 1.3.2.1-motley-3246f1b and Brotli 1.2.0. The measured report records MUI 9.5.0, React 18.3.1 and Emotion React 11.14.0. These versions matter when reproducing byte counts; minifier or compressor upgrades can change them without a semantic change.

## Original baseline and final three-snapshot rows

Every recorded field for all six original scalar/three-snapshot Radix, BaseUI and shadcn rows reproduces: raw, gzip, Brotli, and the existing three-snapshot raw targets. Thus this new benchmark does not move those original baselines. The only changed source hash in the intersection of the original source record and the final source record is the separately reviewed MUI gutter repair; MUI had no original measurement row.

| Adapter | Raw bytes | Minified bytes | Gzip of raw | Brotli of raw | Maximum raw bytes for 50× |
| --- | ---: | ---: | ---: | ---: | ---: |
| Radix |925,412|882,634|42,747|14,252|18,508|
| BaseUI |479,056|455,720|22,167|7,528|9,581|
| shadcn |1,081,268|1,029,771|46,425|9,890|21,625|
| MUI, core + adapted native fixture |5,560,204|5,509,207|195,551|22,240|111,204|

Every target is `floor(rawBytes/50)`, the largest integer raw-byte output that meets at least a 50× reduction against its fixed row. No row currently meets that target. Minification and compression are separate observations, not credit toward the raw target. In particular, `gzipBytes` and `brotliBytes` compress the original raw CSS using the Node defaults; they are not compressed-minified sizes, browser transfer measurements or server-configured encoding measurements. Compressed sizes cannot be added/subtracted across payloads because compression is not additive.

## MUI accounting and attribution

For the three-snapshot row:

```
core adapter CSS                 477,585
concatenation newline                  1
actual adapted native SSR CSS  5,082,618
full measured CSS             5,560,204
same fixture, stock MUI theme     73,683
full minus stock              5,486,521
```

The scalar row follows the same definition: 159,142 +1 +1,735,666 = 1,894,809 total, less 73,683 stock = 1,821,126 net addition. Both sums, exact concatenations and subtractions match the artifacts.

The stock fixture is measured with the same React element tree under `mui.createTheme()`. The adapted fixture uses actual `mui.createTheme(packet.options)` and `renderToStaticMarkup`, with a fresh Emotion cache for each render. It extracts emitted style contents from the returned HTML, rather than serializing a JavaScript ThemeOptions object. The script repeats stock and adapted renders and rejects unequal CSS. Stock emits 70 style tags and adapted emits 68; deduplication/style identity can change between themes, so a tag count is descriptive, not a matching-rule decomposition. Style-tag/HTML markup is excluded; extracted style contents are joined with newlines. MUI's adapter core CSS is retained alongside all native SSR CSS.

The net 5,486,521 is the change in this measured payload envelope. It includes newly emitted and rewritten native styles, shared-rule/deduplication changes and the adapter's core rules. It is not a byte-level partition into original native rules and pure typography-only rules; the script correctly says so. Preserve the stock and full adapted files with this label. Its50×raw target is 109,730 net bytes. Meeting that informational net target while preserving the stock 73,683-byte payload would permit 183,413 total bytes, which would not meet the distinct 111,204-byte full-output target.

The existing Radix/BaseUI/shadcn rows measure emitted adapter packets; they do not add each host library's ordinary native-component stylesheet. The MUI full row necessarily has a different envelope because it includes fixture-realized native Emotion CSS. These are useful per-adapter fixed baselines; the raw table does not establish a host-independent efficiency ranking.

## Fixed inputs and native fixture coverage

The scalar request uses Inter body, Work Sans headings and Source Code Pro at 16px, numeric body leading 1.45 and heading leading 1.1. The responsive request adds 18px at 640px and 20px with scaleRatio 2.25 at 960px. The scalar and first responsive snapshot use the current public scaleRatio default 2. Scope/className is `size-probe`; prepared native-input sources are absent. Other omitted settings use the source-hashed current defaults. Preserve these requests and defaults when comparing a later emitter; a changed font/profile/default is a changed benchmark premise, not a demonstrated byte saving.

The fixed native tree contains:

- All 13 MUI Typography variants, each with gutterBottom false and true, and an inline code child: 26 Typography instances.
- Three outlined Buttons at small/medium/large, with the managed control-label span.
- Outlined/filled/standard TextFields at small/medium: six controls with labels and values.
- One native Select, scoped Box and native Stack with spacing/padding requests.

This is representative fixture coverage. It does not realize Dialog/Menu/portal overrides, every control variant/state, every sx/override/media combination, arbitrary semantic markup, every font/weight/style, or prepared-input aliases. A future native mapping change can alter SSR output only for mounted components; keep this limitation explicit. It does not invalidate the fixed baseline or justify calling it the complete MUI CSS payload of every application. The packet core CSS is broader than only the DOM nodes mounted in the native fixture.

The report records 168 font anchor identities over 102 unique resource hashes. Those are compiler measurement inputs, not embedded assets. All 11 saved CSS files contain zero `@font-face` rules and zero `data:` URLs, consistent with the recorded embedded-font bytes 0. No claim is made about total application font/network payloads. Font-resource identities, source hashes and lockfile identity support bounded reproduction; the source hash list is not a hash of every dynamically loaded installed dependency or the complete filesystem. The final artifacts themselves have independently verified hashes.

## Remaining limits

The review supports the measurement instrument and its fixed current-source baseline. It does not establish CSS rendering equivalence, browser parse acceptance, specificity/cascade behavior, font loading, caret/paint, compatibility, minifier semantic equivalence, real network latency or completion of the 50× optimization. Those require their existing separate acceptance evidence. Freeze the benchmark fixture and dependency/runtime envelope for subsequent reduction comparisons, and keep full/native/core/net quantities labeled as above.
