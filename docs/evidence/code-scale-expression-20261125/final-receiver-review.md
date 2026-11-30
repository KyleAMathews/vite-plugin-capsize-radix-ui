# Final independent receiver review: code-scale expression

The inspected `codeSubRatios()` refactor preserves its local dependencies and capture boundaries; I found no source-derived production defect in this slice. The retained unchanged receiver passes 626/626 before and after. That supports bounded preservation of the rendered behavior it measures.

There is one confirmed enforcement finding: acquisition failures after browser initialization can become registered product-law violations. A scratch controlled-collaborator reproduction demonstrates that path for evaluate transport, screenshot acquisition and PNG decoding failures. The receiver therefore does not earn an unqualified oracle-audit verdict. This finding does not demonstrate that any of the three saved authored faults failed for that reason.

This is a separate independent receiver review, not the author’s implementation review. I read the installed `oracles-review` skill, glossary and checklist v1, the adopted contract and neighboring promises, the exact source/helper context, independent model, real driver/check, saved paired results and focused mutation artifacts. I made no canonical edits, launched no browser, and ran no production tests, installs, emitters, optimizers or mutation suite. At the parent’s subsequent request I executed only the scratch reproduction described below.

## Finding: acquisition errors are credited to the lowercase law

**Claim challenged.** A rejection by the registered `lowercase matching` check establishes a wrong product result at `rendered`; setup/runtime failures outside that comparison remain distinguishable. This is required by ORC-006 (checklist v1), including its conditional mutant-outcome classification, and the review skill’s explicit instruction that setup failures and timeouts are not kills.

**Source path.** `oracles/code-browser-driver.ts:138–196` wraps fixture reset/render evaluation, screenshots and PNG decoding in one catch. Any rejection returns `{ results, errors, error: String(error) }`. In `oracles/code-rendering.oracle.test.ts:814–847`, `usable()` rejects every such outcome, and the registered lowercase check calls `violation('rendered', 'code did not render: …', 'lowercase matching')`. Screenshot/transport/decode failures do not establish incorrect lowercase geometry. The same generic unusable-outcome treatment is shared by neighboring checks. Initial browser/font setup failures occur outside this inner catch; that does not protect the post-initialization path.

**Executed controlled witness.** `receiver-error-repro.cjs` transpiles the unchanged canonical driver and supplies a controlled, already initialized history/page. It separately injects: a second `evaluate()` transport rejection after successful reset; a screenshot rejection after successful render evaluation; and a PNG decoder rejection after successful screenshot acquisition. It extracts the unchanged lowercase check body and records its call to `violation`. All three outcomes contain an acquisition error and all three call the lowercase violation at `rendered`, before any glyph comparison. `receiver-error-repro.json` records the results and source hashes. Reproduce with `node receiver-error-repro.cjs` from this scratch directory.

This is a collaborator-controlled classification reproduction, **not** a registered gap-check kill or a real-browser receiving run. It proves the source path with unchanged receiver code; it does not prove a real provider will fail this way or that the saved semantic faults did so.

**Repair.** Preserve acquisition/setup/transport errors as runtime failures outside the product-law comparison, while retaining separately observed product exceptions where the contract owes a product result. Exercise those two classes through controlled collaborators and preserve cleanup diagnostics independently. Then reconfirm the semantic faults at their intended geometry/checkpoint rejection. The parent has accepted this finding and plans the repair; it is not implemented or verified in this review.

## Independent prediction and receiving trace

The authority is `docs/typography-engine.md`, “Automatic inline code,” backed by Kyle Mathews (`KyleAMathews`), 2026-11-21. Code/kbd/samp and native Code use 92% of the surrounding source role’s actual lowercase x height after exact-face appearance normalization. Native size requests precede matching; repeated code applies matching once; emphasis and compiler sub/sup retain source geometry. Width remains natural, surrounding leading remains fixed, and blocks have separate size/leading controls. These are behavioral promises; a private property’s spelling or expression shape is not one.

For the existing `real italic outlines` history, the authored source is Literata at reference 160px and code is Space Mono. Consider its italic source/code ordering, with one compiler reduction and a nested code wrapper. From the contract alone, let `P(160, sourceItalic)` be the independently appearance-normalized source em, and let `Xs/Us` and `Xc/Uc` be exact source/code lowercase heights per em. The predicted final code em is:

```
0.75 × 0.92 × P(160, sourceItalic) × (Xs / Us) × (Uc / Xc)
```

The nested wrapper contributes no second `.92`. A depth-three history replaces `.75` by `.75 ** 3`. The expected shaped-x advance is that code em times the exact code face’s `xAdvance / Uc`; strong/native transitions choose their corresponding weight rather than silently retaining the previous one. This predicts a public geometry observation without reading the denominator implementation.

The model in `code-rendering.oracle.test.ts:~500–570` implements that independent semantic walk. It keeps authored reference size/reductions separate from code substitution, selects source/code face inputs, and uses direct-power `apparent-size-model.ts`, rather than production’s logarithmic expression machinery. It never reads emitted CSS, the new scalar or a computed font size as its expected answer. Raw exact font outlines/advances are the shared trusted inputs, with provenance in `code-font-inputs.ts`.

The legal grammar supplies 39 source fonts, two code fonts, source weights 400/700, native 300/400/500/700, base 12..160, ratio 1.2..2.5, reduction depth 1..3, contexts, theme/font histories, A/B/A updates and selected paint. Constructed witnesses include real italic, reduced sup/sub, native weights, inverse native source roles and deep updates. Each scene also mounts many emphasis/code/reduction orders, so a named history is not one isolated text specimen.

The driver creates real Typography/context and MUI packets, emits semantic/Radix/MUI CSS, and mounts the actual consumers through `renderCode()`. It records phase-wise public role metadata, glyph advance, family, weight/style, selected paint and line positions at `rendered`. The lowercase check compares every expected role in every recorded phase, including native face readiness. Neighbor laws check actual leading, independent block controls and scrolling. The success path’s checkpoint is adequate for this expression refactor; the finding concerns the unsuccessful acquisition path.

## Source dependency and capture review

The production diff is confined to `codeSubRatios()`: the same `activeRatio` is assigned to a same-element unregistered `--type-code-scale`, and the ten existing relative ratios divide by that value. `activeRatio` still uses only source-code normal/bold/italic/bold-italic ratios and local bold/italic flags. It has no dependency on the sub-code ratios, typed code lengths or current font size. The introduced dependency node has no back-edge in the inspected producer.

Every existing helper invocation emits the scalar beside its ratios: code roots, managed emphasis/native text inside code, and native code weight rules. Source aliases and flags therefore resolve at the same local boundary as the old repeated denominator. Inherited relative ratios have already resolved the same nested variable inputs in either representation. No hoisting to an ancestor was introduced.

`sourceCodeSubRatios()` remains separate and continues to divide by source `--type-font-scale`; an inherited code scalar is not consulted there. Typed code-length registrations, sub/sup capture, `activeSize`, selectors, source measurements, native flag resets and leading/block controls are unchanged. All new scalar quantities remain unitless. The source supports local evaluation and reduction preservation without inventing a declaration-count or CSS-form law.

## Retained behavioral evidence

I independently parsed both JSON reports and compared every full test name/status pair; they are identical. Each has 626 passed, zero failed and zero pending, solely in `oracles/code-rendering.oracle.test.ts`. Fixed seed 20261121, random campaigns, 25-run budget and constructed histories remain; the only receiving change relevant to this slice is genuine ownership of `code-styles.ts#codeSubRatios` by `code-lowercase`. No tolerance relaxation was observed.

The retained `semantic-gaps/results.json` is completed (`provisional:false`), run `6c9f97d31e61`, seed 20261125. This is explicitly a partial selected authored run. The focused baseline passes four tests with 622 unselected, with no exclusions or nondeterministic routes reported. Three fault replacements are reported as registered kills by **lowercase matching**, first at `code-lowercase > fixed seed 20261121: real italic outlines`:

| Authored fault | Intended wrong result |
| --- | --- |
| `code-denominator-unit-scale` | Ignore the active code-em correction. |
| `code-denominator-source-scale` | Use surrounding source scale after code substitution. |
| `code-denominator-loses-italic` | Discard italic/bold-italic scale contributions. |

These are direct production mutations, separate from the checker’s trace corruptions. The artifacts record registered rejection routes but do not retain the precise rejecting message/geometry in the inspected files. The current classification finding prevents independently certifying the actual assertion reason from those summaries alone. Nothing retained establishes that these kills were acquisition failures, so they must not be relabeled as such. There is also no executed direct stale-ancestor mutant here; the source proof and nested orderings support locality, but the source-scale mutant is not a direct ancestor-hoist control.

The selected report’s “0 gaps” means no survivor among those three selected faults. It is not a full automatic key inventory or bug-class-closure claim.

## Remaining limits and checklist v1 disposition

The paired results concern one saved configured browser/platform run. They do not establish all engines/OSes/floors, responsive native transitions outside the fixture, font-loading/fallback lifecycle stability, arbitrary external CSS overrides or all Unicode shaping. Real italic and native 300/500 resources are bounded to five families; other italic fixtures are synthetic. Advance and selected painted Latin x measurements establish the declared geometry with existing rounding allowances, not full-string perceptual equality. The private scalar is not a public override API.

| Requirement | Disposition for this bounded review |
| --- | --- |
| ORC-001 | Existing adopted authority and limits traced to contract; no new scalar/form law. |
| ORC-002 | Independent input-outline/direct-power model confirmed for the changed expression. |
| ORC-003 | Law/history/model/driver/check distinguishable; explanatory prose retained. |
| ORC-004 | Bounds and semantic dimensions inspected; no narrowing/filter/budget change in this slice. A complete reconstruction/ablation/invalid-neighbor exclusion audit was not established here; no full grammar audit is claimed. |
| ORC-005 | Real production receiver and phase-wise geometry observations present. Failure-acquisition path is the finding above. |
| ORC-006 | Existing calibration plus three selected registered rejection reports retained. **Finding:** runtime acquisition can masquerade as law rejection; exact saved mutant assertion reasons not independently retained. |
| ORC-007 | Existing fixed/random property machinery and budget retained; paired status sets match. |
| ORC-008 | Not triggered by this slice: no stateful semantic model state added, merged, split or removed. |
| ORC-009 | Source/code/reduction/native concepts map to the actual boundaries; scalar is representation only. |
| ORC-010 | Event listener cleanup remains in `finally`, with history/browser ownership. No cleanup-fault run performed. Acquisition/runtime and semantic diagnostics need the separation described in the finding; full failure-fidelity certification withheld. |
| ORC-011 | Direct-power source model, exact shaped advances and selected real paint give distinct formulations; no new copied production dependency. Arbitrary shaping remains a stated limit. |
| ORC-012 | All dispositions stated; this is bounded refactor review, not full oracle or bug-class closure. This scratch record is hash-bound but not yet a versioned archived record; archiving must retain this finding and its evidence. |
| ORC-013 | Existing real italic/native/reduction witnesses and selected wrong-scale controls distinguish the relevant consequence; no new threshold law. A full reusable-boundary audit is not claimed. |
| ORC-014 | Existing receiver loads the exact font resources. New acquisition repro uses controlled collaborators only and makes no real-provider handoff claim. |
| ORC-015 | Existing constructed states and saved reach retained; no history/driver changes or repair-closure claim in this slice. |
| ORC-016 | Existing property routes retained; no ordinary unit assertion or expected CSS-form test added to an oracle file. Scratch classification repro is expressly not a law kill. |

## Source and evidence identity

Canonical working state inspected atop HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; the hashes below bind the uncommitted content, rather than implying HEAD contains the slice.

| Artifact | SHA256 |
| --- | --- |
| Retained-before code styles | `6f70a513739ee595c3a897d9fe66b8a9b2fae1838edcb13f19e10dd1e9aee431` |
| Current code styles | `989d58a25f0fb2dcdb88560d769f4639a5c4ac393db05e67dab8d32d78e5d24a` |
| Current code oracle | `682e6908ea76a17f72e32269f5936ca37a572b6fbc66f2a6df71fe26080814bf` |
| Current code browser driver | `b7a90b6defcf4cf8271b0ef58e8b4a65909f94fd4d724e2edb8b272cef5ddc24` |
| Current trusted font inputs | `d602310665ac01781604f7ad75287f5bf6f2fe00eaca6d59df116b837dc7187d` |
| Before receiver JSON | `6b9d947a78863094dbf6ca414424fe3b918e2828ff263ef4e6ad2d985ff93398` |
| After receiver JSON | `030cfa6999ce7e256771f3b7ffe2f2fd762ce4f73c59a0a4af95d7e3561e83d3` |
| Selected authored results | `311661660476db7667ff0998ae015a0f6ba7251fed99a1e7064633ab6438bbf0` |
