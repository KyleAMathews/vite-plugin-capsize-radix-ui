# Independent MUI inverse-wrapper challenge — 2026-11-23

Reviewer `/root/review_integration_registration`. Uses installed oracles-review; skill/checklist/glossary previously reread in full for this ongoing slice. No production, oracle, documentation or study edits. Small actual receiving probe only, using one browser page; no broad competing campaign. Exact source hashes in `review-mui-inverse-hashes.json`, and reviewed code-style source saved as `review-mui-inverse-code-styles.ts`. Dirty base HEAD remains `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`.

**Confirmed C-I3: native MUI Typography inside inline code-family wrappers bypasses code substitution in normal style.** This is the same accepted causal class as C-I2 in Radix; the prior final2 report's584-pass statement remains true for its explicitly bounded Radix matrix, but does not imply the MUI inverse boundary passes.

## Authority and contract distinction

`docs/typography-engine.md`, “Automatic inline code”, and code-rendering.oracle.test.ts adopt source-request-first substitution: native size/family/weight/style requests apply before code matching, which applies once across nesting. Kyle Mathews (KyleAMathews),2026-11-21. This is a shared component integration promise, not a Radix-only convention. The neighboring pre law independently owns block physical geometry; it does not authorize inline descendants to bypass the code role.

Therefore `<code><Typography component="span" variant="h1">x</Typography></code>` should use the h1 source role and then substitute the code face once, just as `<Typography component="span" variant="h1"><code>x</code></Typography>` and `<Typography component="code" variant="h1">x</Typography>` do. All these forms use managed native props and legal phrasing content, without arbitrary CSS overrides. An inverse role should neither inherit the outer body's physical code size nor render the native source face as its final code face.

## Concrete actual receiving witness

The scratch fixture `review-mui-inverse.tsx` imports the real production Typography and MUI factory, actual MUI createTheme/ThemeProvider/Typography, real React, and measured Inter/Source Code Pro resources. The original production callback is passed directly to actual createTheme in the browser; there is no callback stripping, oracle packet restoration, mock component or synthetic native class.

Configuration:12px body, scale1.2, body weight400, heading700; numeric .9 body leading and default1.1 heading leading. Exact normal/italic400/700 font assets are loaded before readings.

Smallest witness:

```tsx
<code><Typography component="span" variant="h1">x</Typography></code>
```

Observed **Inter14.4px**, cap-height adjustment **.727539**, weight700 normal, x advance **8.359375px**. The independent source-role/outline expectation is **Source Code Pro14.5807711694px**, adjustment none, weight700 normal, x advance **8.7484627016px**. Both passing adjacent forms above achieve that expected code role.

The model is independent: nominal h1/body/caption sizes come from12×exp(step×log(1.2)) for steps1/0/−.5, then normalized Inter lowercase target×.92 is mapped through the exact requested code face's font-file x outline and x advance. The probe never asks the production resolver for its expected result. Font family, physical size, adjustment, weight, style and corrected x advance are all compared.

## Exact matrix and failure counts

`review-mui-inverse.cjs/.json/.log` runs3 tags (code/kbd/samp) ×3 variants (h1/caption/body1) ×2 styles (normal/inner italic) ×3 forms (inverse/wrapped/native component root), for **54 cases per serializer**, **108 total**.

For each flat/scoped serializer:

| Form | Checked | Failed |
| --- | ---: | ---: |
| inverse code-family wrapper→Typography |18 |9 |
| Typography→code-family wrapper |18 |0 |
| Typography component=code/kbd/samp |18 |0 |

Every normal inverse combination fails, regardless of tag or variant. Every inverse italic combination passes because the descendant emphasis rule reapplies code family and physical sizing. This is the same asymmetry that exposed Radix C-I2; styling a normal sample italic accidentally repairs the missing substitution boundary.

The browser closes in finally. No page error, setup timeout or process failure is counted as a product rejection. Scratch checks are direct evidence, not registered oracle mutant kills.

## Why current enforcement misses it and repair

The current code descendant normalization list contains Radix `.rt-Text/.rt-Heading` but not `.MuiTypography-root`. MUI's native role styles supply their own source font family, physical nominal font size and body adjustment, overriding the inherited code values. Existing actual MUI receiving covers Typography outside/merged onto code and inside pre; the newly added inverse dimension is only Radix. Generated font and size axes cannot reconstruct an absent component tree.

Extend the existing oracle receiving/model before production edits: code/kbd/samp containing MUI Typography span with h1/caption/body1 normal/italic, compared by the existing source-role model. Preserve current-production RED. Then let the shared inline descendant substitution handle MUI's native role after its source request, while retaining zero-specificity descendant matching so pre's independent physical inheritance wins. Keep passing component-root/wrapped MUI, Radix inverse/merged, and native block roles as neighbors. Retain the current missing-MUI reset as an authored wrong design rejected through the registered lowercase law. No new law or numeric tolerance change is justified.

## Review status

This is a confirmed public receiving defect (ORC-001/002/005/014), and a history-grammar/declared-reach gap (ORC-004/015). It prevents claiming cross-component inverse-wrapper bug-class closure (ORC-012/013). Oracle roles/history/checker structure can reuse the existing model without new temporal state (ORC-003/008/009). Fixed/random budgets should remain unchanged (ORC-007), and original RED plus retained wrong design are needed before closure (ORC-006). Scratch cleanup preserves evidence (ORC-010), the passing sibling forms provide a meaningfully different relation (ORC-011), and no ordinary unit test was added to oracle files (ORC-016).
