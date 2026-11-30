# Reference composition checker review

2026-11-23. Independent focused review by `/root/review_history_ownership`; oracle pin 6d05f05. The installed oracle-review skill, glossary and checklist v1 were read in full after handoff. This review covers the checker-only strengthening from `before.oracle.ts` to source SHA256 `e5d554a2e1cd0dc06ec6f8a5ce4dc06ce133ab890d9aa004d49b213e7692678f`. Shared oracle, product, driver, font assets and studies were read-only. No browser, preparation command or duplicate campaign was run for this review. `review-checker-hashes.json` and `review-source-snapshot/` preserve the reviewed identities.

## Verdict

The new leaf/block counts and finite-geometry guard correctly repair the three demonstrated checker blind spots without changing the adopted law, tolerances, grammar or campaign budget. The fixed nested fixture really contains18 baseline markers in4 top-level blocks. The independent count check agrees on146 tested authored/generated histories.

Two further enforcement/reach issues remain. The checker accepts equally wrong, finite, correctly sized baseline arrays from both receivers even when they contradict its independently checked block positions. Separately, the `deep-tree` predicate records serialized width as depth; the constructed depth16 history is genuinely deep, but generated reach counts do not establish depth. These findings concern oracle judgment and reach labeling; no product layout defect is asserted. The focused helper campaign is green, but it does not close the broader authored or browser-callback inventory.

## Rebuilt observation and authority

The source authority is Kyle Mathews (GitHub KyleAMathews), 2026-11-21: keep authored size, line height and rhythm while profile protection consumes surrounding space. The neighboring contract in `docs/typography-engine.md`, managed-composition section, promises the same Inter reference placement, one exterior for nested lists/quotes, and40px last-to-first spacing for Inter16/20 with a20px paragraph gap. It also retains authored controls and standalone protected bounds. The oracle's law and limits are consistent with that contract; neither newly added count nor finiteness condition introduces a new font-sizing policy.

From those settings alone, the regression history has first reference baseline

```
24 + (20 + 16 × 1490/2048)/2 = 39.8203125px
```

Two two-line paragraphs contain4 markers in2 direct blocks. The second paragraph's first baseline is40px after the first paragraph's last. Requested upper protection is29.9375px and lower protection10.1484375px, subject to the independently observed native trimmed upper minimum. These predictions do not call the product geometry helper.

Actual path read from source: `Typography(options, {fonts:codeAnchors})` → `toString({scope:'#managed'})` → real `renderComposition` browser driver → loaded font/native Inter control → `read` observations → `layout` check. All root baseline markers and each direct block's first/last marker are recorded relative to the root. The raw control has no production declarations. The new model independently derives required counts from authored fixture structure, rather than accepting shared omissions because both DOM receivers agree.

## Finding C-R1: equal finite baseline arrays can erase the baseline observation

**Claim challenged:** the checker judges rendered baseline positions and requires complete finite geometry independently of two receivers sharing an omission. This is the adopted reference-position law and the new checker prose, rather than a new desired behavior.

**Smallest witness, run:** the Inter16/20 regression above. `review-checker-probe.cjs` captures the actual current model/check without invoking its driver, constructs finite geometry from the authority's formulas, then replaces both receivers' baseline arrays with dense `[0,0,0,0]`. Their independently checked block first/last positions remain unchanged, including first baseline39.8203125px. The current check returns `pass`. This is legal dense recorded data; no sparse-array encoding shortcut is involved.

**Why it passes:** the global arrays are compared only with one another. The independently checked `blocks[].first/last` fields are never linked to the corresponding array segments. Finiteness and count are necessary but cannot establish that the array represents the block markers. A concrete wrong-reader candidate is changing the shared baseline map from marker `.top - rect.top` to marker `.height`, while the separate block reads retain `.top`. The marker is authored with zero font and line height. That candidate has not been run through a registered receiving mutation campaign here; the confirmed result is the direct checker counterexample, not a mutation kill or measured product behavior.

**Smallest general repair:** derive each top-level block's explicit leaf-line count from the history (tree subtree counts; fixed nested counts `[2,10,4,2]`; ordinary/heading/flow `[2,2]`). Check each receiver's global-array segment first/last against its block first/last, and retain a calibration where both arrays are finite and equally wrong. That relation also validates segment ordering without importing DOM selectors or product helpers. Run the plausible shared-reader challenge through the registered authored receiving route before claiming receiving closure. Interior baseline spacing still relies on the raw Inter control; broader shared interior faults would require a separate independent relation if claimed.

## Finding C-R2: generated `deep-tree` reach is a size proxy

**Claim challenged:** a state named `deep-tree` should establish the structural condition on which deep-nesting evidence relies. The source explicitly says generated ladders reach20 and constructs depth16.

**Witness, run:** `review-reach-probe.cjs` builds a valid branching tree with3 root blocks,2 wrapper levels and48 two-line leaves. The actual history arbitrary's `canShrinkWithoutContext` returns true. Its serialized length is1939, so current `reached` reports `deep-tree`. The predicate is `JSON.stringify(h.tree).length >1000`, which admits broad shallow trees.

**Repair:** derive maximum wrapper depth independently from tree shape and name the depth threshold. Keep the existing actual depth16 construction; it genuinely enters deep nesting. Add a nearby broad/shallow negative reach control. Until repaired, describe generated `deep-tree` counts as serialized-size reach; do not treat those counts as measured depth. This finding does not invalidate the constructed depth16 witness, and changes no product spacing promise.

## Controlled evidence and limits

`review-checker-probe.json` records:

- Before SHA256 `ac1dec97ee5babececd701ef3de64758504746eacfd33d9ea13268cd1594b5ea`; current SHA256 as above.
- All three newly named corruptions pass the old checker and fail the current checker: managed height NaN, managed protection NaN, and both baseline arrays empty. The two existing calibration corruptions remain rejected.
-76 dense negative controls reject by the law, with zero runtime failures: managed/control height, baseline and each checked block scalar containing NaN, positive/negative infinity, undefined or null; both receivers' baseline/block arrays empty, short or extra.
-146 synthetic positive histories pass:46 actual constructed histories and100 actual generated histories at seed20261123. A separate iterative leaf expansion agrees with model counts for every one. It shares neither the model's recursive count helper nor renderer selectors.
-46/46 constructed histories enter their required states under the actual `reached` function. This confirms construction, not correctness of every predicate; C-R2 is the independent semantic challenge to one predicate.

The probe stubs Typography, browser-driver imports and oracle registration to capture the actual pure grammar/model/check. It uses actual fast-check and the frozen39-font manifest. Its synthetic layouts are checker controls, not browser evidence; in particular, flattened synthetic nested positions do not establish real nested rendering correctness. No campaign or registered mutation kill is claimed from these scripts.

The fixed fixture count was also rebuilt directly from the real renderer: top-level paragraph2; first list item contributes two paragraphs4 plus nested list4, second item2, giving list10; quote4; final paragraph2. Hence `[2,10,4,2]`, total18. Tree wrappers add no markers; each leaf contributes its explicit1..3 lines. Each root node yields one direct DOM block. `white-space:nowrap` makes the authored explicit-marker count deterministic.

The grammar/budgets are unchanged: size12..24, leading1..2, heading ratio1.3..2.5, spacing0..2, inset0..48, above1..2.4, below0...7, bleed0..4;39 finite font IDs;5 shapes;1..3 lines; branching depth4 and reversible ladders0..20; runs12, fixed seed20261121, bases1,46 constructions. Empty trees/containers,0-line leaves, nonfinite numeric settings and unknown shapes are rejected by this finite grammar. No filter, relaxed tolerance or removed construction was added in this slice.

Sparse arrays were investigated and rejected as a review candidate: framework `encodeData` at `oracle-property.ts` checks each index's own descriptor and raises `OracleDataError` for a sparse array. A direct `.every` sparse-array bypass would not be legal recorded observation evidence. This did not retire an owned mutant or close a campaign gap.

## Registered evidence reviewed, not rerun

- `checker-red`, run33aeb900144e:3 of148 reference baseline checks fail because the three new calibration wrong traces passed the old checker; spacing-budget22 pass. This is registered evidence for checker blindness with unchanged product code, not a product geometry RED. Its report is explicitly provisional.
- `checker-green`, rund53a076db656: reference148 and spacing22 pass.31 mutants,12 authored;23 law rejections;0 production crashes;5 gaps and3 unowned warnings. The gaps remain:4 authored `does-not-apply` patches (nested edge metadata; Radix parent; Radix native margin; MUI gutter) and1 timeout (prose trailing space). Timeout/setup failure is not a kill. The unowned warnings are literal-cap-size, descender-space-lost and MUI parent. This review neither dismisses nor closes them.
- `helper-final`, run7dfb303c41ce: reference148 and spacing22 pass;19 automatic mutants on the selected single source,19 law kills,0 gaps. This is valid finite helper evidence. Its narrower source and absence of authored mutants cannot replace the preserved broader inventory or establish browser callback coverage.

The separate callback ownership/realm audit is owned by the other review. No ownership workaround, driver instrumentation or page runtime bridge was introduced here.

## Checklist v1 disposition

| Requirement | Focused review outcome |
|---|---|
| ORC-001 | Law, named/date authority and finite limits remain consistent with the neighboring composition contract. No new policy is adopted. |
| ORC-002 | Count model is input-only; independent iterative reconstruction agrees on146 histories. Analytic expected placement uses authored Inter geometry; raw control provides browser rounding. C-R1 identifies a remaining shared-observation judgment risk. |
| ORC-003 | Opening prose now describes finite/complete counts; grammar, model, driver and check remain separate. The executable law and limits are unchanged. |
| ORC-004 | Grammar and range unchanged; contributions are font/profile, line-height/size/rhythm, heading, recursive direct-text/nested geometry. Reconstruction/count evidence covers46 constructions+100 generated histories. Nearby illegal empties/zero lines/nonfinite settings are excluded by the bounded grammar, rather than a new filter. No domain was narrowed. |
| ORC-005 | Real production/compiler/browser path and `layout` checkpoint read in full. Recorded array/scalar omissions now reject. C-R1 prevents a full observation-sufficiency closure claim. No real-browser run was duplicated in this review. |
| ORC-006 | Registered RED/GREEN calibrations establish the intended three repairs.76 further controlled negatives reject through the actual check. C-R1 is a new accepted wrong trace requiring calibration/registered follow-up. All broader gaps remain explicitly classified. |
| ORC-007 | Actual registered property retains fixed+random campaigns, same grammar/check/budget, framework replay and seed20261121. The review's `fc.sample` scripts are outside oracle files and are probes, not replacement campaigns. |
| ORC-008 | No stateful model or continuation state was introduced; trigger does not apply. Added counts are static expectations, each necessary to distinguish missing/extra measurements. |
| ORC-009 | Baselines/blocks directly map to recorded marker count/direct root children. No ambiguous model-only production concept was introduced. |
| ORC-010 | No cleanup/shrinking code changed. Driver delegates resource ownership/cleanup to existing browser-history helpers. Full cleanup/callback failure fidelity is separate review scope; no closure inferred here. |
| ORC-011 | Independent authored counts are the second formulation for shared omissions. C-R1 demonstrates the next needed independent relation between array segments and block endpoints. The two receivers' agreement alone is insufficient. |
| ORC-012 | This record names every requirement and ties evidence to source snapshots/hashes. It is a work record for the parent to promote into versioned evidence before a release/fully-audited claim; the working tree is not a clean reviewed commit. No bug-class closure is claimed with known counterexamples/gaps. |
| ORC-013 | Exact count equality and finite guards have nearby in-domain wrong observations (short/extra arrays, nonfinite values), all rejected without tolerance changes. No new numeric threshold law was added. Existing local tolerances were retained, not independently rederived in this slice. |
| ORC-014 | Synthetic checker controls are explicitly limited to the checker boundary. Registered browser campaigns remain the receiving evidence; this review's synthetic agreement cannot stand in for them. Callback realm claims remain separate and unresolved. |
| ORC-015 | All46 constructions reach required states under the actual predicate. C-R2 identifies inaccurate deep-state meaning despite genuine depth16 construction. Generated counts cannot prove the structural property until that predicate is repaired. |
| ORC-016 | Source contains one registered law with shared histories/model/check and named calibrations, no ordinary unit examples. Probe scripts are outside oracle files. |

No shared files were edited by this reviewer. The two findings and the preserved5 broader gaps require follow-up/disposition before any full composition-receiving closure claim.
