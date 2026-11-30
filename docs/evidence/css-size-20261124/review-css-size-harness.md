# Independent review — CSS size measurement harness

Reviewed 2026-11-24 by `/root/platform_runner_review` using the installed oracle-review method. Scope: `scripts/measure-typography-css.mjs`, original planning baseline, `css-size-current`, `css-size-final`, and review-local byte/SSR observations. No production CSS/source edits or browser runs were performed by this reviewer.

**Accounting verdict:** the harness measures real emitted CSS. It preserves the six original Radix/Base UI/shadcn scalar/responsive baseline measurements and three raw50× targets. MUI is measured through actual native constructors, ThemeProvider, a fresh Emotion cache and server-rendered style tags; ThemeOptions JSON is never used as a byte surrogate. I found no omitted style tag or declared finite fixture case and no target gaming in the current results.

**Infrastructure finding closed:** the original outside-cwd invocation failed during source hashing. After the parent added `absWorkingDir: root`, the actual unmodified script completed from a different cwd with exit0. Independent remeasurement confirms identical CSS payloads and metrics; only the script source fingerprint changed. The original ENOENT receipt remains preserved. No open blocking finding remains for this bounded measurement harness; see the final addendum.

## Independent measurements

`review-css-size-verify.cjs` independently rereads22 CSS files across the initial/final directories and recomputes raw byte count, CSS minified count, raw-CSS gzip/Brotli sizes and SHA256. All match. It also verifies26 end-of-run source fingerprints against current source as reviewed, each MUI combined payload's exact core-prefix plus newline plus native-SSR suffix, and the net-subtraction arithmetic. Receipt: `review-css-size-verification.json`.

`review-css-size-original-baseline.json` compares the final report directly with `/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/css-plan-20261124/baseline.json`: all six original raw/gzip/Brotli rows and all three target values match exactly.

| Adapter | Scalar raw CSS | Three-snapshot raw CSS |
| --- | ---: | ---: |
| Radix |308,636|925,412|
| Base UI |160,270|479,056|
| shadcn |253,595|1,081,268|
| MUI, core + actual fixture SSR |1,894,809|5,560,204|

MUI's same-fixture stock native CSS is73,683 raw bytes. Scalar MUI comprises159,142 core bytes +1 separator byte +1,735,666 actual SSR CSS bytes. Three-snapshot MUI comprises477,585 +1 +5,082,618 bytes. The reported net additions are therefore1,821,126 and5,486,521 bytes respectively. These are actual measurements of the stated fixture, not extrapolated option sizes.

No reduction has occurred in this infrastructure slice. The50× values remain planning targets against preserved raw baselines; adding MUI does not alter the existing three adapter denominators.

## Reconstructed path and SSR completeness

The script bundles the current public Typography/adapter source plus the same `codeAnchors` input provider with esbuild, then evaluates the resulting Node module. Adapter factories receive the actual scalar or three-snapshot theme and produce `packet.css`. For MUI, the script passes actual `packet.options` to actual installed `mui.createTheme`/ThemeProvider and renders the native tree with ReactDOMServer. It collects the **contents of every emitted style tag**, in emission order. Both native and adapted renders must produce identical CSS on repetition with newly allocated Emotion caches. It concatenates core and SSR CSS and retains separate files/hashes as well as the combined payload.

I added independent observation guards in a **review-local copy** of this same fixture, preserving all actual CSS output and making no repository edit. These guards enumerate rendered element classes and style-tag opening/closing boundaries. All six renders (native twice, scalar adapted twice, responsive adapted twice) contain:

- 26 native Typography elements: exactly two per each of13 variants, with13 gutters;
- 3 outlined Buttons with the three declared sizes;
- 6 TextFields and6 native input elements, covering three variants × two sizes;
- 1 native select and26 inline code elements.

Every opening and closing style tag is captured:70 tags in each native render and68 tags in each adapted render. The different counts arise from the actual renderer/cache output; no tag count is forced to match between themes. All11 CSS artifacts from this instrumented audit are byte-identical to `css-size-final`. See `review-css-size-capture-verification.json` and `css-size-review-capture-v2/review-ssr-captures.json` for per-render HTML/CSS hashes and counts.

This establishes complete capture for the **declared finite SSR tree**. It does not establish browser CSS insertion/hydration behavior, interactive states, every MUI control variant, portals/dialog/menu CSS, prepared font-source CSS/bytes, or font rendering. The benchmark correctly names itself `not-rendering-certification` and explicitly records no prepared input sources or embedded font bytes. A native select is the stated fixture choice; a client-open popup is not being silently counted as covered.

## Accounting interpretation and limits

- `gzipBytes` and `brotliBytes` compress the **raw** CSS string. `minifiedBytes` is a separate CSS transformation result. These are not minify-then-compress transfer metrics. Keep that basis explicit in documentation/comparisons.
- The73,683-byte stock result is a **same-fixture native baseline**, not a proven irreducible floor. Adaptation rewrites native CSS, changes rule identities and may change deduplication. The script explicitly describes net subtraction rather than byte-level attribution and retains both full totals. Do not call every subtracted byte an unavoidable dependency cost or every net byte exclusively additive engine CSS.
- The eight adapter/snapshot rows are alternative fixture outputs, not a claim that an app ships the sum of all eight payloads.
- CSS payload counts exclude HTML/style-tag wrappers, JS and font delivery. That is appropriate for a CSS size benchmark, and does not measure total app transfer or parse/render cost.
- The source receipt is an end-of-run fingerprint, not an atomic proof of all compilation-time bytes; installed package versions/lockfile are retained, but the runner is not a hermetic dependency/OS closure. Preserve source stability for comparisons. Parent's full integration inputs remain frozen.
- The current Node SSR environment is measured; it is not a browser production-bundle certificate. NODE_ENV is inherited rather than set/recorded in the report, so future comparisons should preserve or explicitly report that mode. Reviewer environment had NODE_ENV unset. This is a reproduction limit, not evidence that current native/adapted accounting differs in mode: both paths use the same process/modules/fixture.

The installed versions in the final receipt are Node24.19.0, MUI9.5.0, React18.3.1 and Emotion11.14.0. The independent verification also records esbuild0.27.2 and the Node zlib version. Recompression from saved exact CSS bytes matched the reported values.

## Outside-cwd infrastructure finding

Claim: the CLI can run from any directory and record hashes of the source actually compiled.

Smallest observed invocation:

```text
cwd=/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/implementation-20261124
node /Users/kyle.mathews/programs/typography-next/scripts/measure-typography-css.mjs --out /private/tmp/typography-css-review-cwd
```

The actual unmodified script exits1 at its final source-hash pass with ENOENT opening `/programs/typography-next/css-size-benchmark.ts`. It does emit CSS first, but never writes its completed results receipt. This is an infrastructure/setup failure, not a measurement result or an oracle kill. The observation is saved in `review-css-size-outside-cwd-failure.json`; reviewed failing script SHA256 is `ed3b1f89d6678ceb9bc887e5bc969ae26879ddf4fb2b890765c8df2be35fd943`.

Cause: changing process cwd after esbuild's import does not set esbuild's import-time/default working directory. Its metafile keys are then relative to a different cwd, while the script resolves them from the repository root and fails to exclude the virtual stdin input. Minimal repair: set `absWorkingDir: root` on `build()`. The review-local SSR audit includes that explicit working directory and completes while preserving all11 CSS artifacts. The parent's actual repaired CLI invocation must establish the shipped script's behavior; the audit copy alone is not that receiving witness.

The earlier moved-copy instrumentation run failed at the same receipt path before the explicit working-directory setting. It stays a separate audit setup failure and was not used to prove actual CLI breakage; the unmodified invocation above supplies that evidence.

## Oracle-review applicability

This is a measurement/infrastructure slice, not a new product oracle, generated history grammar, model state machine or production behavior repair. No oracle law, tolerance, budget, generated domain or mutation ownership changed. ORC-006/007/008/013/015/016 therefore do not require a newly invented product law, campaign or mutant for this script. The applicable review concerns are source/payload provenance, real production-path observations, exact independent byte recomputation, repeatability and accurate limits (ORC-001/002/003/005/009/010/011/012/014 as a review method). These are documented above; no general compatibility or bug-class closure is claimed. Versioned archival remains necessary if these measurements decide a later oracle/refactor verdict.

## Final addendum — 2026-11-24: outside-cwd finding closed

The parent added only `absWorkingDir: root` to esbuild's build request and ran the actual repository script from `/Users/kyle.mathews/Documents/Codex/2026-11-20/lo`, outside the repository. The returned process status was exit0 (session92844) and completed `css-size-reviewed/results.json` contains all eight rows. This is the actual repaired CLI witness; the earlier review-local fixed copy is not substituted for it.

I independently reran byte/hash/minification/raw gzip/Brotli verification over the22 prior-final/reviewed CSS files and checked all26 reviewed source fingerprints. All measurements and CSS payload hashes match the previous valid final output. The source receipt differs only for `scripts/measure-typography-css.mjs`; all compiled production/font-input source fingerprints remain identical. `review-css-size-reviewed-verification.json` holds that verification, and `review-css-size-final-receipt.json` ties the new report/script hashes to the preserved original ENOENT receipt and parent's actual process completion.

The outside-cwd finding is closed. No CSS-size reduction, browser rendering result, universal SSR completeness, irreducible native floor, or minify-then-compress transfer claim follows from this infrastructure slice. All accounting and finite-fixture limits stated above remain in force.

## Metadata note — 2026-11-24

The parent subsequently added `environment.nodeEnv` (recorded without overriding it) plus esbuild/zlib/Brotli versions. `css-size-recorded/results.json` records NODE_ENV:null, esbuild0.27.2, zlib1.3.2.1-motley-3246f1b and Brotli1.2.0. I verified all11CSS file digests remain identical to `css-size-reviewed`, and that the metadata report's script fingerprint matches the actual script (`fce56a476090d097722d144a2755d4ac8248d6dc058030a61aa2bab883f36951`). The only changed source fingerprint between these two benchmark receipts is the script. Receipt: `review-css-size-metadata-receipt.json`. This addresses the NODE_ENV reporting note; it does not alter the original source intervals or accounting verdict.
