# Portability design review

Reviewed 2026-11-23, read-only, against local source based on HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856` and Oracles `6d05f05`. No production, oracle, or human-study files changed.

The proposed floors cannot be met by dropping unsupported declarations while retaining the existing behavior. Portable implementations are plausible, but scope ownership and first/last baseline geometry need receiving witnesses before replacement. In particular, the proposed rule-token serializer does not preserve scope behavior even with a complete finite rule catalog.

## Reviewed promises

- `geometry.oracle.test.ts`: physical lowercase normalization, authored line height, exterior height `above + (n - 1) * lineHeight + below`, and certified clipped ink retention. A profile must not enlarge each inter-line interval.
- `integration-controls.oracle.test.ts`: native role sizing, reference-centered label baselines, a label margin box equal to the role line height, and padded profile protection.
- `mixed-scope.oracle.test.ts`: neighboring/nested roots and portals remain independent under both stylesheet orders and parent/child updates; nested geometry equals standalone geometry.
- `docs/component-integrations.md`: one distinct single-class name per distinct theme, common nested-root boundary across hosts, CSS-only style emission.
- Code-role source: registered lengths currently freeze relative units at the source role; nested emphasis and code must not recompute relative sizing against an already normalized descendant.

Extending receiving execution to older browsers strengthens these promises. Changing geometry, removing CSS-only usage, rejecting previously legal theme nesting, or substituting approximate evidence changes a promise and requires a stated law delta.

## Findings and design consequences

### P-D1: invalidating an absent rule token does not restore the inner cascade

**Challenged design:** normalize each selector shape to `&`, put its property value in a stable rule token, and make absent inner rules invalid so outer rules no longer act.

**Witness run:** outer `& .type-prose p { padding-top: 20px }`, inner `& p { padding-top: 7px }`, with the inner root beneath the outer prose container. Native `@scope` returns **7px**. With the outer token reset to `initial` on the inner root, the outer higher-specificity declaration still wins the cascade and becomes invalid at computed-value time. Observed padding becomes **0px**, rather than exposing the inner 7px declaration.

**Why:** invalid-at-computed-value-time is not a selector boundary and does not rerun the cascade.

**Repair:** do not use token invalidation as proof that a foreign declaration cannot win. Actual selector ownership must be enforced, or every applicable declaration must have one common structural implementation whose active context is supplied independently of foreign selectors.

### P-D2: publishing the full rule catalog still leaks ancestor context

**Challenged design:** let every root publish all core/adapter rule values, so any outer selector that crosses the boundary uses current inner values.

**Witness run:** outer prose container surrounds an inner root that contains a plain `p`, with no local prose container. Both themes possess the `& .type-prose p` rule. Native `@scope` returns **0px** padding. Tokens make the foreign outer selector apply the inner theme's **14px** prose padding. In the previous differing-rule witness, populating the complete catalog likewise returns14px rather than the correct7px.

**Why:** nearest-root token inheritance supplies current values but does not prove the selector's structural or component context belongs to that root. This affects outer `.type-prose`, `.type-flow`, code ancestors, native component classes and state selectors. Two finite catalogs cannot solve it merely by adding tokens.

**Repair:** retain actual ownership at selector matching, or refactor to shared structural rules with context flags established inside the nearest root and reset at boundaries. The latter is an architectural change requiring the entire existing composition/mixed-host matrix, not just font-value checks.

**Evidence:** `scope-token-probe.cjs` and `.json` in this directory. These are adjacent-form probes, not production mutants or oracle kills.

### P-D3: naïve ancestor filtering loses a reentrant copy of the same theme

**Challenged design:** `.a p:not(.a [data-typography-scope], .a [data-typography-scope] *)` as an unrestricted replacement for `@scope (.a) to ([data-typography-scope])`.

**Witness run:** A→B→A, where the innermost A reuses the same A theme packet. Native scope retains A's20px paragraph padding. Ancestor filtering excludes the innermost paragraph and returns0px. Font-size alone remains20px through inheritance and would hide the defect.

**Authority/coverage distinction:** documentation requires distinct names for distinct themes; reuse of the same theme is not explicitly forbidden. The current exact oracle grammar uses distinct outer/inner/neighbor classes and never constructs A→B→A. If repeated-theme nesting is intended, add that axis and observe non-inherited geometry. If it is prohibited, that is a new explicit restriction rather than an implementation detail.

Within the currently generated two-level distinct-root subset, ancestor exclusions remain a candidate, but the above result prevents a general scope-equivalence claim.

### P-D4: native baseline facts are missing at the pure style-generation checkpoint

**Challenged design:** remove `text-box` and replace it with fixed profile padding or trimming derived from x/cap height alone.

**Source evidence:** `FontScaleAnchor` contains cap height, x height and units/em. It does not contain native ascent, descent, line gap, or browser-native baseline-in-line-box offsets. `createTextStyle` currently relies on the browser's trim support for those facts.

Equal outline x/cap height does not determine the native baseline offset. A pure function without those facts cannot promise exact first/last baseline placement for arbitrary supplied fonts merely by changing padding. ORC-005's information-sufficiency question applies before the result is published.

**Positive adjacent-form probe:** after separately observing each loaded font's native DOM baseline offset, classic `::before`/`::after` table pseudo-elements with compensating margins reproduced an exterior25px ascent +9px descent and36px line height exactly for1/2/3 explicit lines across Inter, Libre Baskerville, Josefin Sans and Source Code Pro. Heights were34/70/106px; baselines25,61,97px. Josefin's native baseline24px differed from the other tested native26px, and the correction handled both.

**Limits:** current Chrome only, one size/line height/profile, no mixed inline faces, lists, floats, author pseudo-elements, framework pseudo-elements, or paint comparison. This proves the basic equation is attainable with sufficient facts; it does not certify a production replacement. Flow-root/pseudo-element ownership and native host pseudos need receiving checks. Native input anonymous editors remain a separate boundary.

Canvas font metrics are not a drop-in exact substitute: in the same probe `(L + fontBoundingBoxAscent - fontBoundingBoxDescent)/2` predicted26.5px while the actual DOM baseline was26px for Inter/Libre/Source Code Pro. Do not widen existing0.05px geometry tolerances to mask that mismatch. Also Firefox113 lacks `fontBoundingBoxAscent` (added116).

### P-D5: the existing source compiler does not remove the unsupported-CSS dependency

**Challenged premise:** the current font-source compiler has already rewritten font tables to normalize metrics portably.

**Source evidence:** `compileFontSource` embeds the supplied WOFF2 bytes unchanged and emits `@font-face size-adjust`, plus optional caller-supplied ascent/descent/line-gap override descriptors. It neither rewrites native font tables nor automatically wires its alias into every role/adapter. Ready means the descriptor artifact is complete, not that browser paint has been established.

**Compatibility evidence:** MDN BCD fetched2026-11-23 reports:

| Feature | Chrome | Firefox | Safari |
|---|---:|---:|---:|
| `@font-face size-adjust` |92|92|17|
| `ascent-override` |87|89|preview|
| `descent-override` |87|89|preview|
| `line-gap-override` |87|89|preview|
| Canvas `fontBoundingBoxAscent` |87|116|11.1|

Thus the existing descriptor form cannot provide a critical Safari16.4 normalization or metric override path. Retaining the source bytes while relying on these descriptors does not solve the stated floor. An actual font-table rewrite would be a different artifact boundary with source→derived identity and glyph/shaping-preservation evidence; it should not be smuggled in under current compiler claims.

## Candidate forms and their costs

1. **Explicit owner attributes:** a DOM ownership pass assigns each element to the nearest marked root, and generated selectors require that owner. This can model arbitrary nesting/reentrance, but JS participation, SSR/first paint, mutations, portals and cleanup become observable lifecycle obligations. It cannot silently replace promised CSS-only usage.
2. **Shared structural CSS plus inherited role/context tokens:** all themes share structural declarations; nearest roots reset composition/code context and supply values. Plausible CSS-only architecture, but full refactoring is needed so foreign ancestor selectors never choose an active context. The simple per-rule token rewrite fails P-D1/P-D2.
3. **Distinct-root selector exclusions:** smaller implementation for the exact current generated grammar. Reentrant-theme behavior must be resolved and covered before claiming full scope preservation.
4. **Classic trimming with independently established baseline metrics:** promising portable geometry primitive. Supply facts via exact source metadata with cross-engine checks or a runtime DOM-baseline provider; keep missing facts visibly unverified. Protect existing author margins and host pseudo-elements.
5. **Shadow DOM:** genuine isolation but changes public DOM and component/portal integration; unsuitable as an invisible serializer substitution.

Replace `cap`/`lh` units with explicit role-size/line-height variables where they represent known authored values. Remove typed-property registration only after relative tokens are absolute at every receiving source boundary, with nested code/emphasis/sub/sup tests. Neither change licenses an alteration to normalization or leading.

## Evidence and uncertainty

Read Oracles review, glossary and checklist in full. This is an independent design review, not a claim of oracle repair or bug-class closure. ORC-001/002/005/011 concern authority, information sufficiency and alternative formulations here; ORC-004 motivates the repeated-theme grammar challenge. No oracle histories, state, budgets, checkers or production were changed, so campaign, reach, RED/GREEN, mutant and cleanup requirements for a repair are not claimed. Before implementing, run the relevant extended receiving oracle RED on unchanged production, then retain GREEN, mutant rejection and limits at the same law checkpoint.

Probe sources and outputs are local in this directory. Initial sandbox browser launches failed during setup; reruns outside the sandbox succeeded. Setup failures were not counted as kills. No old-version browser or cross-OS execution was performed.

Reference BCD snapshots are `font-face-bcd.json` and `text-metrics-bcd.json`, fetched from:

- https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/at-rules/font-face.json
- https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/TextMetrics.json

Source hashes at review:

```
5d6fd7a54978478c0607cf8cddeedb61a35640c55b53afb83d519b45cb7be960  src/typography/scope-styles.ts
bea0515413d11ab60126fd78c169260f75f09381dd0ce6197223fe44a71efdbe  src/typography/text-style.ts
7b2895f781755aaef87351dae3ec820232ef708638db6c637e12dbde6f1c9d44  src/typography/control-layout.ts
29a79e0647f1796834991a272e96aa86988f57f0ddad86d6fd8d595d08abed2e  src/typography/font-source-build.ts
40fde23eec5e1d70560eb274eaa0bca1f940c0d655c8adb990691915454b0a0f  oracles/mixed-scope.oracle.test.ts
```
