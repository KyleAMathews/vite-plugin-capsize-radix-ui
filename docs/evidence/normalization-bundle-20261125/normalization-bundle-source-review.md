# Normalization bundle: draft source review

The scratch candidate is a reasonable local producer refactor. I found no source-derived behavioral defect in the inspected change. It groups identical declarations on the same original matching elements, keeps individual face/flag decisions, preserves ordinary selector specificity and separates control selectors from body selectors. It does not move normalization to an ancestor or across Emotion style units.

This is a pre-adoption source review, not receiving proof. I inspected the plan, candidate diff, canonical consumers, existing owners and same-scope research design/probe artifacts. I ran no tests, browsers, benchmarks or mutations and made no canonical edits. The canonical `font-normalization.ts` was unchanged at review time.

## Why the local change appears safe

The original six body selectors—strong, italic and four native weight classes—carry the same native token bundle, font-size adjustment reset and active font-size expression. The candidate emits those common declarations under an ordinary selector union, then retains bold/italic flags and native weight aliases on the original individual selectors. Both control selectors likewise retain their distinct medium/input aliases and share only the identical bundle/reset.

These custom properties still compute on every original matching element. The active expression therefore sees that element's final local flags and normal/italic aliases, irrespective of declaration order within the producer. It does not inherit an ancestor's already-computed scale. `sourceCodeSubRatios()` remains part of each effective bundle, preserving local source-to-code relationships outside the separately owned code boundary.

Ordinary selector lists preserve each branch's existing specificity; no max-specificity `:is()` wrapper or low-specificity replacement is introduced. All body branches retain the exact code-owner exclusion. Body branches share their existing `:is`/`:where`/`:not` feature set, while controls retain a separate `:where` group. Their acceptance and cascade premises are therefore narrower than an arbitrary selector parser/optimizer.

I checked the current consumers: scalar `toJSON()` assembly and the MUI role builder consume the producer's entries as stylesheet/nested-style entries. Neither source consumer depends on a particular normalization selector key owning a full declaration bundle. MUI's role builder inserts those nested entries inside the same native role style unit, and the current private role pruner treats the resulting paths as paths rather than splitting nested selector strings. No cross-component cache or global style hoist is introduced.

The native sizing/leading aliases are retained, including foreign adapter vocabularies. Dropping unused-looking aliases would be a different, less local optimization because same-scope consumers can use them. The candidate correctly does not combine that removal with grouping.

## Existing law ownership and receiving

No new product law is needed. Source/face normalization, native role/weight fidelity, code isolation/capture, scopes and authored leading/spacing remain the observable guarantees. The producer's selector-key map, declaration multiplicity and formula spelling are not the contract.

`fontNormalizationRules()` already has ownership under code block controls and the mixed-scope receiver. Before authored challenges, ensure the directly relevant native/source role-fidelity receiver also owns the changed producer; code-block ownership alone does not assign all source glyph-size behavior to that check. Use actual local glyph/line/source observations for mutation dispatch.

The retained native baseline reports1185/1185 passes. Copied preceding recipe227 and code626 receipts are separately scoped preservation neighbors. None is an after-candidate receiving result. The reported prototype size is engineering evidence and does not establish grouping correctness or the overall50× objective.

Recommended behavioral challenges under existing laws are wrong effective local scale, a lost selected weight/style flag/alias, and accidental code-owner inclusion. Use real measured source/weight/style differences and original code capture histories. Do not demand a particular shared selector key or count the removal of a redundant same-value declaration as a semantic defect.

## Same-scope research remains unresolved

The research design is appropriate in principle: native MUI body/heading source boundaries, ordinary alias consumers, two selected-sheet orders, exact/absent/partial metadata independent of loaded assets, and same-node responsive swap/return. Original-size shaped runs and line displacement can observe the aliases without reading their formula strings.

The inspected `same-scope-research/setup-probe.json` is a **before** probe with2 histories,6 frames and156 samples. It records36 assertion differences and no setup/runtime exceptions. One difference is shadcn `body-bold` expecting weight700 while observing400. This result predates candidate adoption and cannot establish a regression from grouping or a successful preservation boundary.

The probe is scratch research, not a registered oracle kill. Reconcile whether its host/specimen expectations describe an already supported source relationship before promoting them into an oracle. If the fixture/model is wrong, repair the premise; if the unmodified product violates an adopted relationship, capture that separately and do not dismiss it as old. If a genuinely new mixed-host behavior is being proposed, keep it distinct from this representation refactor. Preserve the current failing evidence while resolving the question.

The candidate can preserve an existing behavior without proving an unimplemented mixed-host API. Conversely, a passing ordinary native campaign cannot establish same-scope alias behavior that it never consumes. The final claim should identify the actual supported receiving histories rather than infer either direction from token inventories.

## Reviewed identity

| File | SHA256 |
| --- | --- |
| Canonical `src/typography/font-normalization.ts` | `62dfbe8880d9deaea70f97020797e552043011fe76bf3483cfecbdf910bee12c` |
| Scratch `candidate-font-normalization.ts` | `2c207902461731cee08cbe6e366d90ee51b960ae5a9825b6abee77890db2bd33` |

Proceed with bounded receiving and authored negative controls after the unresolved same-scope premise is separated clearly. No new CSS-shape requirement or product approval is needed for the inspected local grouping choice.
