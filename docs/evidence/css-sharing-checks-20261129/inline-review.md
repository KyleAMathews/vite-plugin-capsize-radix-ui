# Independent review: inline native leading

Reviewed 2026-11-29 under the installed `oracles-review` skill, glossary and checklist v1. This is an independent review. Only this directory was written; no production, oracle, symlink target, or earlier receipt was edited.

## Verdict

**Accept the bounded oracle improvement.** No blocking oracle defect or new product defect found. The new real Radix inline Text observation closes the four named enforcement gaps on both pinned graphs without changing the numeric law, weakening a prior check, or constraining private tokens or inline-code representation. The original six block histories and their implementation are unchanged.

Current M226 and M232 remain **not-distinguished**, with their exact old counterparts and directives retained. Neither is closed by these passes. This is not a full 241-key rerun or a candidate-readiness verdict.

## Final identities and tolerance

Both final geometry oracle copies independently hash to:

```
4cdbb07a7c0a18f6c0798a758212e09836cea5fcdfc82b1ef8e217562f98f676
```

These are `oracles/native-prefix-geometry.oracle.test.ts` and `review-evaluation/baseline/oracles/native-prefix-geometry.oracle.test.ts`. `../source-pin.json` and `../summary.json` now record that same final hash. The earlier first-pass hash was observed during review and has been superseded by the final pin.

Candidate production still matches:

```
cee0fb0fa5dea313aee331448b0cf81e8a796aad19b1d7241deb300026220119  src/typography/stylesheet.ts
c4c3c8b0734b1dd4a961c36900ba9cb03f3bb82e3e42a7e3cfa2d03fcf908200  src/typography/native-control-source.ts
```

The source pin separately identifies the parent's canonical MUI and experimental font-helper integration. Those changes are outside these isolated graphs and this review. I independently checked the two candidate product hashes and paired oracle hash, not the complete 47-file manifest.

The final check at `oracles/native-prefix-geometry.oracle.test.ts:459` uses 0.02px for computed source size/leading, 0.06px for source-run advance, and 0.12px for the protected box's two edges. The existing block check already used 0.02/0.12 and is byte-identical. The first-pass new inline advance bound was 0.12; the final change **tightens it to 0.06**, matching the documented line-height geometry tolerance. There is no tolerance weakening. Strict paired receipts, rather than the first-pass receipts, support this verdict.

## Authority and one reconstructed observation

The cited promises actually support the comparison:

- `docs/typography-engine.md:39`: explicit numeric line height is reference size times the chosen ratio; exterior profiles do not increase authored leading.
- The same document at lines186–206: inline code preserves surrounding/enclosing line height; standalone code is a separate role.
- `docs/component-integrations.md:3`: body and heading leading stay explicit, independently of exterior profiles.
- `docs/responsive-recipes.md:3`: eligible patches apply cumulatively and sizes/roles/line heights resolve together.
- The existing `responsive code leading` law already owns authored mixed source/code baseline advance in native receiving.

For a compact viewport history at 519px, the authored native size3 is 14px, leading is `14 × 1.6 = 22.4px`, and the two-line protected box is `22.4 + (1.3 + 0.3) × 14 × 1490/2048 + 2 × 2 = 42.696875px`. At 520px, native size5 selects `14 × sqrt(2)` before the theme changes. At 600px, body18 and leading1.8 apply while that native size5 remains selected. At 768px, native size2 selects `18 × 2^(-1/4)`. The final599px cut returns to the earlier599px result. A named-container history uses container width for the theme minimum while viewport1200 keeps native size2 selected throughout. These predictions come from authored inputs and the public scale, not emitted CSS.

The model at lines56–93 uses input width, native size-step exponents, authored leading/profile and the frozen Inter cap ratio. It imports no production transition, normalization, native query, layout or parser helper. `inlineModel` projects the body predictions into the new observation; it does not model the production interner. The independent source-leading prediction catches faults that responsive-versus-scalar agreement could miss on both paths.

## Receiving and measurement premise

The new driver renders actual Radix `Theme` and `Text` through React SSR (`native-prefix-geometry.oracle.test.ts:271`). Its structure is valid HTML: a p Text contains a span Text, two identical source runs separated by one br, and—in the mixed neighbor—ordinary inline code on both lines. Parent and child receive the same public initial3/xs5/sm2 props. No public typography override, arbitrary authored stylesheet extension, private variable reset or implementation-specific callback is added.

The packet is mounted once. Each retained width records ordinary inline source computed size/line-height, the difference between the first/last source-run rectangle tops, and the enclosing p box height for both plain and mixed lines (lines408–429). Because the two source runs have the same face, size, text and baseline alignment, their equal font-rectangle inset cancels: top-to-top difference measures baseline advance. Profiles affect the outside of the two-line block, not that advance.

The new checker does **not** require code's computed `line-height` to equal the source's value. A zero, inherited or otherwise different internal inline-code implementation is accepted if public source/code line advance and the protected outer box satisfy the adopted law. No product custom property, declaration, selector order or byte representation is observed.

## Independent browser probe

`review/probe.mjs` calls the pinned public Typography API, renders the same real p/span Text arrangement, and separately adds zero-size inline baseline markers as a measurement control. It bundles product/test-input modules in memory and writes only `probe-result.json` here. The marker variant is a review instrument, not a permanent product-input requirement.

Run from the emitter directory:

```sh
node review-evaluation/inline-leading-followup/review/probe.mjs
```

The browser launch used exact-command execution escalation because Chrome's sandbox restriction was established in the earlier review. No launch/setup failure was counted as product evidence.

Chrome158.0.8127.38 produced **144 sample observations**: compact/extended × viewport/container × nine retained widths × plain/mixed × marker/unmarked variants.

- Zero numeric mismatches under the final 0.02/0.06/0.12 bounds.
- Each individual source and code run has one client rectangle, and no host overflows horizontally: the two-line model is not accidentally observing soft wrapping.
- Adding baseline markers changes none of source computed size/leading, source top advance or outer box height.
- Source top advance and actual baseline-marker advance agree. Both have maximum absolute error0.0076703px against the independent authored prediction.
- Maximum protected-height error is0.0225205px.

This independently supports the finite marker, wrapping, exact-face and numerical-rounding premises of the receiver. It does not establish arbitrary-font or arbitrary-leading behavior.

## Paired strict fault evidence

`../geometry-before.ts` retains the preceding owner. Removing opening prose and the appended new property makes its original block implementation byte-identical to the current one. Its six histories, model, comparisons, tolerance and calibrations are preserved. The four added inline histories select compact/extended × viewport/container; omitting regular from this new bounded domain removes no existing block history.

The direct logs record18 passing tests on each graph. The strict gap runs each record two18-test clean baselines, zero nondeterminism, no provisional owner, six selected keys, four registered **native inline leading** kills and two survivors. New reach is compact2/extended2, viewport2/container2, native-prefix2, theme-minimum4, plain-inline4, mixed-code4 and return4. Native-prefix reach is correctly limited to viewport histories; the container histories hold native viewport selection fixed.

| Current key | Old counterpart | Strict result on both graphs |
| --- | --- | --- |
| M225 | M220 | Killed: dropped ordinary inline source line-height |
| M226 | M221 | Survived, not-distinguished: code-source leading publication |
| M227 | M222 | Killed: heading leading overwrites the inline source selection |
| M228 | M223 | Killed: missing inline source rule |
| M230 | M225 | Killed: lost real inline Text selector |
| M232 | M227 | Survived, not-distinguished: missing block reference-layout offsets |

All four first registered routes are `native-prefix-inline-leading > 0/false`. These are law verdicts in `../../automatic-after-inline-leading-strict/results.json` and `../../automatic-before-inline-leading-strict/results.json`, not setup errors/timeouts or ordinary unregistered tests. The two new calibrations separately corrupt source computed leading and mixed line advance and are retained in the passing18-test runs. No production fix was made: unchanged production is GREEN and the wrong designs are deliberately introduced faults.

## Checklist v1 outcomes for this follow-up

| Requirement | Outcome |
| --- | --- |
| ORC-001 | Existing documented numeric leading, exterior-profile and inline-code laws support the expected measures; finite font/host/query limits stated. |
| ORC-002 | Pure input arithmetic and public scale replace production helpers; the observation is actual computed/line/box geometry. |
| ORC-003 | Opening prose and adjacent inline comments explain law, bounded grammar, driver and observation; model/check remain distinguishable. |
| ORC-004 | New finite compact/extended/query enumeration is explicit; source/mixed and prefix/theme axes have distinct witnesses. No original histories filtered or removed. |
| ORC-005 | Actual Radix SSR, public emitted packet and retained DOM geometry reach every promised resize checkpoint. Independent probe verifies no wrapping and the baseline interpretation. |
| ORC-006 | Two new corruption controls and four actual stable-key registered kills on both graphs; two surviving keys retain their class/directive. |
| ORC-007 | No new important generated property: bounded enumeration. Existing campaign budgets are unchanged. |
| ORC-008 | No stateful expected-result model is introduced or simplified; the pure input projection remains. |
| ORC-009 | Native size steps, recipe minima, source advance and protected box map directly to public props and measurements; no private-token model state. |
| ORC-010 | Subject emission errors are recorded and judged; browser/face setup failures remain distinct; page/browser cleanup is retained. |
| ORC-011 | Independent numeric/box formulation addresses the common-mode source-leading gap. Review baseline-marker control corroborates the source-top observation through a different measurement. |
| ORC-012 | This final-hash record supports only four bounded enforcement closures; M226/M232 and broader readiness remain open. |
| ORC-013 | Exact and adjacent520/600/768cuts plus return separate native-prefix and recipe selection; compact/extended distinguish exterior reserves from authored leading. |
| ORC-014 | Real Radix native CSS and real component SSR supply the host premise; supplied Inter400normal face is loaded. Paint/loading and other-provider claims remain outside the result. |
| ORC-015 | Both query axes, profile extremes, plain/mixed cuts, native prefix, theme minimum and return have recorded reach; old block counts retained. |
| ORC-016 | Added property/calibrations use reusable model/driver/check, with no ordinary tests inserted. This directory contains explicitly labeled ad hoc review probes. |

## Remaining uncertainty

M226 requires a supported public source/code-leading context where the missing publication changes a contractual result. This sample does not supply one, and no private-field law should be inferred from the survivor. M232 requires public managed-flow/inter-block placement observations; within-box geometry alone does not decide it. The receipt keeps both open, which this review preserves.

The permanent checker measures one fixed Inter400normal arrangement, nine widths, four new histories and two exterior profiles. It does not establish arbitrary source/code fonts, all size/weight/modifier ancestry, standalone code, every leading/profile, inter-block baseline separation, clipping/paint/loading, other OS/engines, or the independently modified canonical tree. This reviewer did not rerun the complete geometry oracle or full241-key campaign; the paired strict runs were read from their raw saved results and supplemented by the independent current-graph browser probe. Aggregate historical collation is not a new whole-campaign certificate.
