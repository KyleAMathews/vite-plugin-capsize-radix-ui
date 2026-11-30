# Local code-scale expression: design/source review

The candidate is a reasonable expression-factoring refactor under the existing code laws. In the inspected producer, it preserves the denominator's dependencies and evaluation boundary, introduces no dependency cycle, and leaves typed sub/sup capture and native weight semantics intact. I found no source-derived behavioral defect in this narrow candidate.

This is not an adoption or closure verdict. Canonical code styles are unchanged in the reviewed snapshot; the before receiving campaign and virtual benchmark were still in progress. I ran no tests, browser, benchmark or mutation suite and made no canonical edits. I inspected the scratch plan/candidate, its exact diff, canonical code/normalization and MUI call paths, and the existing code receiving models/histories/checks.

## Exact candidate scope

Only `codeSubRatios()` changes. The same active four-term source-code ratio is declared once in a new private unregistered property, then referenced by the ten existing relative code ratios. No selector, call site, source-face measurement, flag/reset, font-size `activeSize`, source-owner ratio, registration, leading rule or code-block rule changes. `sourceCodeSubRatios()` remains separate and unchanged.

The private property's spelling, repeated declaration count and expression form are implementation choices. They are not oracle promises. The plan's byte attribution is an optimization motivation; it is not receiving proof or a new size law.

## Dependency and capture analysis

Let `D` denote the existing active denominator: the four source-code normal/bold/italic/bold-italic ratios, selected by the local bold/italic flags. Each old relative ratio is `sourceVariant / D`. The candidate names that same `D` locally, then uses `sourceVariant / localD`.

The new property depends only on source-code ratios and flags. It does not depend on any `--type-sub-code-*` ratio, typed `--type-code-*-size` length or current `font-size`. No existing canonical declaration references the new private name. In the current dependency graph it therefore introduces an intermediate node, not a back-edge. A dependency cycle through a typed size/capture is not added.

The property is deliberately unregistered. Its nested `var()` references resolve with the same element's source ratios and flags as the previous inlined denominator. When a relative ratio is inherited, it already contains the values selected at its declaration boundary in either representation. The candidate does not replace a local dependency with a root-computed inherited value. Declaration order within a style block does not introduce sequential computation of custom properties.

All existing `codeSubRatios()` contexts receive the local expression: code roots from `codeInlineStyle()`, managed emphasis/native-text descendants inside inline code, and native Radix code weight rules. MUI receives the same root helper through its native code role. Descendant bold/italic changes can therefore recompute the denominator where the old expression did.

Sub/sup remains a separate capture operation. Its registered length declarations still multiply the surrounding physical em by an inherited relative ratio at the reduction boundary. The candidate does not register the new scalar, move the capture, replace the typed lengths or change `activeSize`. A reduction after code and a reduction before code retain their different capture locations.

Native regular/bold/light/medium rules still reset the bold flag when they select an explicit weight, alias the normal/italic source ratios and typed sizes to the requested native face, and keep italic inheritance. Because the named denominator is evaluated on the same matching element, those local aliases/flags feed it just as they fed the old expression. No additional root or source-owner reset is required by this change.

## Existing owners and witnesses

Use the existing `code-lowercase` receiving law and independent outline/advance model as the main owner. It observes shaped-x advances, selected family/weight/style and selected paint comparisons after actual semantic/Radix/MUI mounts and updates. It does not inspect denominator text. Useful existing histories/specimens include:

- `real italic outlines`, which distinguishes actual slanted face metrics from upright metrics;
- `reduced sup` / `reduced sub`, with depth3;
- all mounted strong/em/code/reduction orderings from `codeOrders`, including both emphasis changes;
- `native weight300/400/500/700`, `merged native code roots` and `inverse native source roles`;
- native-code/reduction orderings, body/heading/native sizes and A/B/A/deep-update histories.

`code-inline-leading` and `code-block-controls` remain relevant neighbors. The new property must not change authored line distances or independent code-block sizing/leading. Source readiness and missing-face identity retain their existing resolver/receiving boundaries; this refactor does not supply missing evidence.

One enforcement addition is needed before authored mutation dispatch: the current lowercase owner names `code-styles.ts#createCodeStyles` but not the private `codeSubRatios()` function actually changed by this slice. Add genuine ownership of the changed helper to the appropriate existing receiving property. That is metadata under the adopted law, not a new helper-specific formula oracle.

## Proposed distinguishing controls

These are proposed controls, not executed kills:

| Wrong behavior | Existing distinguishing witness |
| --- | --- |
| Replace the effective denominator by1 or the surrounding body-font correction | Reduced/nested code with a non-unit source-to-code correction. The independent expected glyph advance must differ. |
| Keep an ancestor's effective denominator after a local bold/slant change | Code→em/strong→reduction→code and the inverse orderings, using faces with different regular/bold/italic metrics. |
| Drop a real bold/italic contribution from the effective local scale | Real-italic and combined strong/em/reduction orderings, with actual style/advance observations. |

Do not treat the mere absence of a duplicate property in one emitted rule as wrong behavior. A generic code rule may still declare the identical expression on that same element. A native weight rule and generic code rule can overlap without requiring duplicate declarations as a product contract. Controls must distinguish the actual computed size/capture result, not the implementation's chosen property count, name or call-site coverage.

## Evidence required before a preservation claim

Retain the unchanged laws, model, history range, seeds and budgets for before/after receiving. Record the existing constructed reach, then classify authored controls by actual registered law/checkpoint failure, setup/runtime failure, timeout or survival. Preserve any browser quantization effects separately; do not change tolerances to fit the candidate.

Benchmark output, token attribution, expression counts and structural source comparisons are engineering evidence. They do not replace the code receiving campaign or establish the overall50× objective. No new typography law or user approval is needed for this bounded expression choice.

## Reviewed source identity

| File | SHA256 |
| --- | --- |
| Canonical `src/typography/code-styles.ts` | `6f70a513739ee595c3a897d9fe66b8a9b2fae1838edcb13f19e10dd1e9aee431` |
| Scratch `candidate-code-styles.ts` | `989d58a25f0fb2dcdb88560d769f4639a5c4ac393db05e67dab8d32d78e5d24a` |

Proceed to the planned bounded receiving/negative-control evidence. The design is supported by source dependency analysis; no green production result or bug-class closure is claimed by this review.
