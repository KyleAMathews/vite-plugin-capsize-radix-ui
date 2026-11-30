# Public inline native leading and line boxes

The bounded inline receiver passes on unchanged old and pinned new source and adds four registered stable-key kills on each graph. Candidate production remains unchanged. Only six named stable keys per graph were run; no full inventory or broad suite was restarted.

## Adopted authority and receiving cut

- `docs/typography-engine.md`, Reference sizing: explicit numeric line height is reference size times the chosen ratio; profiles do not increase authored line height.
- The same document, Automatic inline code: inline code preserves enclosing line height.
- `docs/component-integrations.md`: body/heading line height stays explicit and exterior profiles do not change size/leading.
- `docs/responsive-recipes.md`: fonts, roles, line heights and spacing resolve cumulatively at theme minima.
- The existing `responsive code leading` owner already states that mixed native source/code lines preserve authored reference line height.

The existing native geometry file retains all six block histories and their model/check. A second property adds four histories: compact/extended profile × viewport/container. It renders real Radix `Theme` and `Text` components through React SSR. Native p Text parents contain span Text children with public initial3/xs5/sm2 size requests. Plain two-line source and mixed source/code two-line samples are neighbors. There are no arbitrary added stylesheet rules or typography overrides.

The pure input model predicts requested Inter size and numeric leading at each native viewport prefix and theme minimum. It independently predicts source computed line-height, first-to-last source-run line advance for plain/mixed lines, and the enclosing protected two-line box. Native prefixes use viewport 520/768 even when the theme uses a named container at 600. Source body size 14→18 and authored leading 1.6→1.8 change independently of compact/extended exterior profiles.

The receiver does not read a product custom property or require any particular computed line-height on code. It accepts any code representation that preserves public source/code line advance and the protected box. New calibrations corrupt source leading and mixed-code line advance separately; both are rejected. All original checks remain.

## Results

Old source and pinned new source each pass 18 tests: the original 10 block checks and 8 new inline checks. Original block reach is unchanged. New inline reach is compact2, extended2, viewport2, container2, native-prefix2, theme-minimum4, plain-inline4, mixed-code4 and return4. Each targeted CLI baseline also passes 18 tests twice with zero nondeterminism and no provisional owner.

| Current key | Exact old counterpart | Result on both | Public change targeted |
| --- | --- | --- | --- |
| native M225 | native M220 | killed | Drop ordinary inline source `line-height` |
| native M226 | native M221 | survived, not-distinguished | Drop source-code leading publication |
| native M227 | native M222 | killed | Apply heading leading to the inline Text source selector |
| native M228 | native M223 | killed | Omit the inline Text source rule |
| native M230 | native M225 | killed | Lose the inline Text selector |
| native M232 | native M227 | survived, not-distinguished | Omit reference-layout offsets |

Every kill is a registered `native inline leading` verdict on `native-prefix-inline-leading > 0/false`. These are public rendering failures, not parse/setup failures, timeouts or unregistered crashes. Unchanged production is GREEN; only deliberate faults are rejected. No real product defect was reproduced, so no production edit was made.

## Exact replay and pin

From the emitter directory:

```sh
ORACLE_SEED=20261128 ./node_modules/.bin/vitest run --config oracles/native-prefix-geometry.vitest.config.ts
node review-evaluation/run-selected.mjs after src/typography/native-control-source.ts oracles/native-prefix-geometry.vitest.config.ts inline-leading-after-ids.txt automatic-after-inline-leading-strict 1
node review-evaluation/run-selected.mjs before src/typography/native-control-source.ts oracles/native-prefix-geometry.vitest.config.ts inline-leading-before-ids.txt automatic-before-inline-leading-strict 1
```

The same direct Vitest command runs from review-evaluation/baseline for the old source. `selected-keys.json` records full stable keys and exact old/current IDs. The final command JSONs and results are in ../automatic-before-inline-leading-strict and ../automatic-after-inline-leading-strict; direct GREEN logs are before.log/after.log. Source computed size/line-height uses 0.02px; plain/mixed line advance uses the documented 0.06px bound; the two-edge protected box keeps the existing 0.12px geometry bound. Types and ESLint pass. The same six keys were first run with a looser new line-advance cut, then repeated after tightening it; both passes produce the same 4 kills/2 survivors and the strict receipts own this final check. `geometry-before.ts` preserves the preceding owner.

The two candidate product hashes remain stylesheet cee0fb0fa5dea313aee331448b0cf81e8a796aad19b1d7241deb300026220119 and native c4c3c8b0734b1dd4a961c36900ba9cb03f3bb82e3e42a7e3cfa2d03fcf908200. Both isolated graphs remain pinned; the parent’s independent canonical MUI integration was not copied into them. See source-pin.json and summary.json for exact identities.

## Remaining work

M226 and M232 stay open with their exact not-distinguished directives. Inline code preserves enclosing line boxes here, so no private code-leading publication rule is inferred from M226’s survival. A further witness must use a supported public code-leading context; unsetting a private variable or adding arbitrary CSS would not establish that promise.

M232’s reference-layout offsets concern surrounding managed flow placement as well as the boxes themselves. These tests judge within-box geometry, not baseline separation between different native blocks in a Flex/prose flow. A bounded real native flow with omitted/zero public margins and active prefixes is a more meaningful next witness than asserting offset variables. No such follow-up was started in this receipt.

Retained automatic collation is now 133 killed, 108 survived and 0 globally unreached across the unchanged 241-key inventory. All 47 old registered shared kills remain killed; 11 old shared survivors remain open. Per-key actions distinguish 39 permitted fallback alternatives, 2 unapplied removal proposals and 67 unresolved automatic gaps. These retained totals include prior campaigns plus these bounded six-key runs, not a fresh full 241-key certificate. Structural guard domains remain unresolved; arbitrary added toJSON stylesheet rules are not an approved contract. The 50× goal and combined adoption remain unproven.

This is finite Chromium/macOS receiving with exact Inter400normal and one native source/code arrangement. It does not certify arbitrary fonts/leading, all native roles, every profile, standalone code, inter-block flow, paint/loading, other OS/engines or whole-PR readiness.

The collation now preserves the most recent registered kill, otherwise the most recent reached survivor, before any narrower unreached receipt. Ordering is by actual result receipt time rather than directory name. Seven earlier “unreached” aggregate rows already had reached-survivor receipts; this bookkeeping correction adds no kill and removes no gap. Every original per-run event remains in key-status.json.
