# CSS tool audit — November 25, 2026

Yes: dedicated tools help distinguish formatting, repeated declarations and source architecture. This run uses Project Wallace's CSS Analyzer 9.1.0 and PostCSS 8.5.3 for metrics, plus esbuild 0.27.2, Lightning CSS 1.33.0, cssnano 7.1.2 and CSSO 5.0.5 for optimization experiments. Tools were installed only in a disposable workspace directory. The library's package manifest and lockfile were not changed.

The input is the reviewed first-slice output at `css-emitter-first-slice/repaired-final-size`, identified by hashes in `results/report.json`. It is an Inter/Work Sans/Source Code Pro theme at three responsive sizes, with no embedded font assets. These initial shadcn numbers intentionally retain the 39 invalid selectors that motivated the subsequent repair; they do not describe the post-fix output. MUI native CSS retains all 68 original style-tag units: every tool operates on each unit separately. Results are diagnostic candidates, not rendering certificates or adopted production output.

| Three-snapshot output | Input bytes | esbuild | Lightning CSS | cssnano default | CSSO restructuring candidate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Radix | 925,412 | 882,633 | 819,226 | 849,558 | 619,193 |
| Base UI | 479,056 | 455,719 | 424,982 | 440,315 | 263,291 |
| shadcn | 762,482 | 726,440 | 658,923 | 701,419 | 476,175 |
| MUI scoped core | 477,585 | 454,489 | 423,795 | 439,116 | 262,104 |
| MUI native, original tags retained | 5,082,618 | 5,057,412 | 4,961,001 | 4,930,716 | **1,865,901 — loses rules/tokens; not safe savings** |

The conventional minifiers save 4.6–13.6% of raw core CSS but only 0.5–3.0% of native MUI. Core CSSO candidates also need full receiving verification. CSSO restructuring increases Brotli bytes in every core fixture: its raw reductions are not transfer-size savings. A successful parse, reduced bytes or unchanged global property-name inventory does not prove cascade equivalence. These are separate alternatives, not additive savings. The report also retains gzip/Brotli bytes, warnings, declaration counts, missing property names and the non-restructuring CSSO control.

The main finding is architectural: custom properties contribute 92.44–95.05% of declaration token text across these outputs. The same long active-font expression appears 135 times in Radix and 1,146 times in native MUI. Ten code sub-ratio properties also repeat heavily, but each has competing values, so global deduplication would change behavior. Repeated P=V byte totals deliberately ignore selector/support/cascade constraints and are opportunity accounting only.

This supports the next source changes: group constant normalization declarations on their original matching elements, preserve local var() evaluation and comma-branch specificity, then remove guarded responsive repetitions. Native MUI object/slot serialization needs a separate change that respects lazy insertion, callbacks and style-tag boundaries. Root-hoisting computed tokens, pruning promised spacing aliases or merging all native tags is not justified.

The tools also uncovered correctness issues and limitations:

- esbuild reported 39 unescaped leading-digit `2xl:` selectors. All three installed engines reject the unescaped selector and accept the proper CSS escape. The extended native-utility receiver reproduces a real nested-emphasis failure at/above 1536px and passes immediately below; the repair is tracked separately under `shadcn-prefix`.
- CSSO removes entire native MUI rules containing nesting selectors inside functional selectors, even without restructuring. Two minimal samples shrink from 3,561 and 1,037 bytes to empty output. Chromium, Firefox and WebKit accept both original selectors. Losing the only italic/profile token declarations makes this tool configuration unsuitable for direct adoption. Browser syntax acceptance does not establish every selector's matching semantics; no broader native-rendering certificate follows.
- cssnano's calc plugin warns about a nested variable/max expression accepted syntactically by all three engines. This is not established as a product error. CSS.supports with var() does not prove computed-value validity for every dependency assignment. The raw warnings and expression remain in the record; no source change was made on that warning alone.

`syntax-probe.json` identifies the exact installed engines: Chromium 151.0.7922.34, Firefox 153.0 and WebKit 26.5. These are the pinned Playwright products used by this syntax experiment; the separate earlier FontTools prototype used different explicitly recorded engines. There is no browser-floor change or cross-OS claim.

Reproduce metrics/candidates with `node audit.mjs` using the recorded pinned tool dependencies, and syntax acceptance with `node syntax-probe.cjs`. No demo coverage pruning, source-map attribution, minifier adoption, package publication or 50x success is claimed. The original raw-byte targets remain fixed. A CI size report should retain raw/minified/gzip/Brotli accounting and require existing receiving laws before accepting any candidate rewrite.


## After the selector repair

The same five-input/25-output audit was rerun against the post-fix benchmark in `shadcn-prefix/after-size`; results are in `postfix-results`. Four inputs are byte-identical. shadcn changes by exactly 117 raw bytes to 762,599 as its 39 selectors receive the required escape. Its esbuild syntax warnings fall from 39 to zero.

| Post-fix shadcn | Raw bytes | Reduction from post-fix input |
| --- | ---: | ---: |
| Input | 762,599 | — |
| esbuild | 726,518 | 4.73% |
| Lightning CSS | 691,162 | 9.37% |
| cssnano default | 701,536 | 8.01% |
| CSSO restructuring candidate | 511,201 | 32.97% |
| CSSO without restructuring | 717,526 | 5.91% |

The current conventional core range is **4.6–11.5%**, with native still **0.5–3.0%**. The earlier 13.6% shadcn number belongs to the defective input, where an optimizer could legitimately discard invalid rules. The repaired output retains those now-valid rules. Both reports stay available; no receiving failure was hidden to obtain a lower size.
