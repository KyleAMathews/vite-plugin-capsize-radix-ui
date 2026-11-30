# Responsive utility selector repair — November 25, 2026

The CSS tool audit exposed invalid emitted shadcn `2xl:` metadata selectors: a CSS class identifier cannot begin with an unescaped digit. Tailwind still supplied the element's native font size, which hid the bug in ordinary text. Nested strong text used the inherited body reference size because the adapter's utility reference metadata never matched.

The internal emitter now escapes the initial digit while preserving the public class names. Exactly 13 selectors per scalar snapshot change; three-snapshot shadcn output gains 117 raw bytes as 39 selectors become valid. Every declaration and all other emitted bytes remain unchanged. The real pinned Tailwind 4.3.3 compiler independently establishes the inclusive 96rem threshold; the controlled receiver uses 1536px. No DOM CSS.escape dependency, new browser requirement, sizing algorithm, style override policy or component API was added.

Existing utility integration role-fidelity laws own the repair. The oracle retains all previous axes, seeds, budgets and constructed histories, and adds 1535/1536/1600px widths plus all 13 prefixed utility specimens beside the existing 13 unprefixed specimens. A pure model maps all 26 unique expected names to native reference sizes. Both regular and nested 700-weight strong text are checked, including root/portal placement and font updates. This is a missing native-responsive dimension under adopted authority, not a new typography law.

Evidence:

- Unchanged production: the six selected receiving cases yield two passing below-threshold neighbors and four semantic failures at/above the threshold. The gap runner reproduces the failing clean baseline and blocks its selected owner control.
- Repaired production: all six selected cases pass. Final selected gap run `2fcb1cef4ab9` passes its six-case baseline twice and rejects the original unescaped-prefix source fault through role fidelity, with zero selected gaps.
- Full fixed/generated utility suite: **738/738**, no failures or pending tests. Framework checks and repeated host/law histories are included; this is not a count of independent fonts or platforms.
- Actual built-entry neighbor: **35/35** checks across the 32 finite package plans.
- Independent source/parser/compiler/model review confirms the selector-only delta, unchanged declaration sequence, threshold behavior and expected-map preservation. A second oracle review is retained when complete.
- Source TypeScript, changed-oracle TypeScript with existing demo dependency paths, and changed-file lint pass. The demo was rebuilt successfully.
- The same CSS audit rerun has zero esbuild selector warnings. shadcn's valid optimized output is larger than its earlier invalid-rule output; both reports remain separately identified.

The initial post-fix gap attempt refused a missing scratch mutation directory; it is setup evidence, not a product failure or kill. The initial changed-oracle typecheck used root-only paths and could not resolve existing demo dependencies; the corrected check extends the existing demo configuration and passes without an installation. The final beside-model authority comment was added after the complete test run and changes no emitted code/model behavior.

The design-grammar trigger was initially misreported as absent. Review correctly identified that moving utility expectations into a model map triggers the card. The retained card explicitly records its post-simplification timing and compares the old/new expectations in both directions under fixed witnesses. Documentation is corrected; this does not retroactively claim a different authoring order or change the adopted law.

This is a bounded Chromium/macOS utility receiving result. Three-engine selector syntax acceptance is separate diagnostic evidence in `css-tool-audit`; it is not a three-engine receiving/paint certificate. Arbitrary CSS identifiers, custom Tailwind breakpoints, different browser initial-font settings, cross-OS rendering, all Unicode, complete native-input protection, the broader observer gaps and the 50x CSS target remain separate work. No threshold, history or check was weakened, and no source/package publication occurred.
