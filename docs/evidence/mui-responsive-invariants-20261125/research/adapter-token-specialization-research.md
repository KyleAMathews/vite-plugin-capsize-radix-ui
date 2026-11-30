# Specializing native MUI adapter tokens

**A narrow MUI-native specialization has existing authority.** The CSS reduction plan explicitly includes removal of unrelated-adapter tokens, while the integration docs assign Radix native type mapping to the Radix adapter and Tailwind text/leading mapping to the shadcn adapter. I found no blanket promise that every MUI native role publishes those foreign ladders. Shared `--type-*` behavior, documented spacing aliases on their owning adapters, native MUI behavior, and raw physical CSS guarantees must remain.

**That does not establish preservation for normalized, unmarked same-scope interop.** Both adapters selected on the same root, or a Tailwind/Radix size request on the same MUI source boundary, is materially different from separately marked mixed-host scopes. The inspected docs/owners do not settle that complete joint contract. It must not silently become an unsupported case merely to obtain savings. A broader interop promise needs either a preserved bridge or a product decision; no approval is requested by this research note.

The concrete next candidate is a private MUI projection that omits exactly28 foreign aliases from native ThemeOptions construction, leaving public `fontStyle()`, `toJSON()`, other adapters, and MUI's returned semantic CSS unchanged. Existing authority is sufficient to investigate and implement that bounded native responsibility with the general behavioral gates. It is not sufficient to advertise universal same-element cross-adapter preservation without resolving the joint case described below.

This note read source, documentation, installed MUI consumers, existing laws/fixtures and retained CSS. It ran no production emitter, tests, browser, optimizer or mutation and edited no canonical source, oracle, or dependency. The only numeric analysis was a read-only inventory of saved CSS declarations; those bytes are not authority or a safe-removal proof.

## Contract distinctions

| Surface | Authority found | Consequence |
| --- | --- | --- |
| Shared `--type-space-*`, rhythm, composition, reference sizes/leading and paragraph tokens | `docs/spacing-tokens.md` says every resolved core/adapter stylesheet shares them; `typography-engine.md` repeats the shared contract. | Preserve availability and behavior. Their exact duplication at every role is not itself a law. |
| Local `--type-font-*`, code-source/substitution fields and registered code lengths | Native/source/code laws preserve local face correction, weights/slant, code relationships and capture. | Keep the fields needed for those behaviors. No `--type-*` prefix deletion. |
| `--space-1..9` aliases | Spacing docs explicitly promise them for Radix and Base UI; shadcn inherits the Base UI aliases. MUI spacing is its native8px coefficient convention scaled by rhythm/density. | Keep selected Radix/Base UI/shadcn aliases. Do not infer that “Radix-looking” means removable from shared output. |
| `--font-size-1..9` physical native aliases | The Radix section documents native type-token mapping; raw Radix emission is selected with `adapter:'radix'`. Shared docs instead advertise `--type-size-N` as reference intent. | No blanket MUI-native alias promise found. Retain the Radix route, its local recomputation and actual native sizes. |
| `--text-*`, `--leading-*` | The shadcn section explicitly maps Tailwind4 native text/spacing and retains explicit leading priority. | Keep selected shadcn utility behavior. No blanket MUI-native publication promise found. |
| MUI native role/spacing/geometry | MUI docs say ThemeProvider supplies native geometry, while returned CSS covers ordinary HTML/prose. Existing native owners exercise many consumers. | Preserve all thirteen roles and non-Typography consumers, controls, callbacks, sx, leading, profiles and scope/update behavior. |
| Raw physical inline size and applicable native overrides | Existing general laws distinguish raw CSS physical size from library normalized size; MUI sx/gutter/margin semantics are documented. | Preserve those actual outcomes. Removing foreign aliases is not permission to repair a layout by changing physical sizes, leading or priority. |
| Distinct marked mixed-host themes | Shared marker/scoping contract and `mixed-scope-independence`. | Already owned behavior; preserve it. No new policy choice is needed. |
| Normalized foreign utility/native request on a MUI element in one shared scope | No complete explicit joint-adapter contract or receiving witness found. Neither is a new prohibition documented. | Keep as an explicit authority/receiving question. Do not treat missing coverage as permission to reject the usage. |

The docs' “every adapter emits shared tokens” language concerns the shared spacing/prose/reference contract. It does not say every adapter natively owns all other hosts' text-variable names. Conversely, absence of a foreign name in the docs does not on its own prove every existing interop outcome may change; the named selected adapters, ordinary overrides and actual mixed-host relationships still matter.

## Why the current emitter is broader than MUI alone needs

`nativeFontSizeTokens()` currently combines:

- Ten shared `--type-sub-code-*-ratio` expressions.
- Shared active `--type-font-scale`.
- Nine Radix `--font-size-N` aliases.
- Thirteen Tailwind `--text-*` aliases.
- Six Tailwind `--leading-*` aliases.

`fontSourceStyle()` spreads that complete map when evidence exists. `fontNormalizationRules()` repeats it at semantic/native weight boundaries. MUI uses those functions for every role, Button size override, InputBase source and Dialog/Menu root, so foreign families enter native Emotion even though MUI's own role sizes and line heights are expressed through its native settings and shared `--type-*` inputs.

Installed MUI directly spreads `theme.typography.button` in Button, body1 in InputBase/MenuItem, and body2 in TableCell/MenuItem. The specialization must cover those generated native style objects, not move their shared normalization into MuiTypography alone.

A useful additional source observation is that `--type-utility-size-*` reference values are currently initialized in `shadcn.ts`, not the MUI factory. Thus the mere presence of `--text-*` formulas in a MUI role is not evidence that MUI alone implements the complete selected shadcn utility contract. Those formulas can even depend on absent variables without a shadcn/shared source. This is not a demonstrated browser defect or a proof that deletion is behavior-neutral; it is a reason not to infer a support promise from emission alone.

### Saved native inventory

The retained canonical native files after responsive-role pruning contain:

| Alias family | Scalar declarations / token bytes | Three-snapshot declarations / token bytes |
| --- | ---: | ---: |
| Radix nine sizes | 3,438 / 216,594 | 3,834 / 241,542 |
| Tailwind thirteen text sizes | 4,966 / 345,328 | 5,538 / 385,104 |
| Tailwind six leading values | 2,292 / 115,364 | 2,556 / 128,652 |
| Total | 10,696 / 677,286 | 11,928 / 755,298 |

These are declaration-text bytes, excluding terminators, against scalar native1,735,666 and three-snapshot native3,479,998 raw bytes. No deletion was performed, and class hashing/serialization overhead is not modeled by this inventory. It is an opportunity ranking only. Original50× denominators/targets remain fixed.

## Legitimate minimal removal seam

Specialize the private `cssObject()` projection in `src/typography/mui.ts`, before converting ordinary hyphenated properties to MUI camelCase. Omit an exact private set of the28 foreign alias names while retaining every other property.

This projection already handles:

- The ordinary source/font style embedded in each native role.
- Every nested `fontNormalizationRules('&')` style map.
- Native Button size and InputBase source styles.
- The root object copied into native Dialog/Menu.
- Label, code/pre and reference-layout styles, whose shared/ordinary fields stay intact.

The direct `codeSourceStyle()` spread contains shared `--type-*` data rather than these aliases and should remain. No selector removal is proposed, including existing `.rt-Strong`/`.rt-Em`/weight handling: a shared semantic/emphasis selector is not equivalent to a foreign alias family and may still serve adopted code/source behavior.

Keep these boundaries unchanged in the first candidate:

1. **Public helpers and map:** no change to `Typography.fontStyle()`, `toJSON()`, the default behavior of `nativeFontSizeTokens()`, or `fontNormalizationRules()`.
2. **Selected other adapters:** no change to Radix, Base UI or shadcn construction, `--space-*` aliases, Tailwind ladders, utility metadata or local re-evaluation on their selected routes.
3. **MUI returned semantic CSS:** keep the existing `css: typography.toString(...)` route unchanged. Specialize native ThemeOptions only. Narrowing core/default CSS would be a separate contract and receiving exercise.
4. **Shared fields and native behavior:** retain `--type-font-scale`, all current source/weight/slant/code/profile/reference fields, normalizer declarations, ordinary font/leading/layout properties, ownerState/sx callbacks and query order.
5. **Lifecycle:** no global sheet, tag merging, new cache key, class/marker protocol, or early callback evaluation.

An exact28-name set is preferable to a broad `--text-`/`--leading-` prefix purge: it states the reviewed foreign ladder without silently deleting a future differently owned property. Naming the projector as MUI-native internally would explain the specialization, but neither helper name nor private representation is a law. No public flag or new optimization option is needed.

This is a smaller authority surface than parameterizing public `fontStyle()` with a new adapter argument or changing shared defaults and repairing every caller. It also keeps direct consumer uses of the public style helper unchanged.

## Same-scope interop is a real distinction

An inherited custom property containing `var()` has already resolved its dependencies at the declaration element. If a MUI heading changes `--type-font-scale`, it does not retroactively re-evaluate a foreign alias inherited from the wrapper. Today the native MUI role republishes all aliases locally; deleting them can expose the ancestor-computed value.

A useful proposed witness is one same marked root using both selected MUI ThemeOptions and selected shadcn CSS for the same theme. Give body and heading different measured faces. Put a Tailwind text/leading request, or application CSS consuming `var(--text-lg)`, on a MUI h1/standalone native consumer, ensuring that request actually wins the ordinary cascade. Compare its glyph output and leading at initial, source-swapped and restored settings, with nested emphasis. A parallel Radix native-size consumer under a MUI source boundary examines the corresponding Radix issue.

The mechanism predicts a possible local-correction difference; no browser outcome is claimed here. Some combinations are already ineffective because required utility metadata or cascade-layer setup is absent. That too is a fact to establish, not a premise to assume from a green MUI-only scene.

The inspected existing fixtures do not settle the joint promise:

- `mixed-scope-fixture.tsx` gives each host its own adapter packet and marked root. It demonstrates nesting/neighbor/portal isolation, not foreign native sizing on the same MUI role element.
- The utility receiver selects the shadcn packet for both its semantic and registry specimens; its foreign Base UI child has its own root/stylesheet. It does not select MUI for an unmarked utility/native hybrid.
- The code fixture has separate semantic, Radix Theme, and MUI ThemeProvider sections. Radix native code-order scenes sit in the Radix section; MUI scenes use MUI native roles. Shared ordinary code/emphasis semantics still must survive.
- The demo keeps Tailwind reset/utilities inside the shadcn preview and the Radix sidebar separate. That is evidence of this app's isolation design, not a universal prohibition on combining libraries.

Do not add an “MUI cannot use Tailwind/Radix classes” restriction to an oracle. If normalized joint use is intended to remain supported, retain the local aliases through an appropriate selected-adapter bridge or another behavior-preserving representation. Moving local rebinding into selected adapter CSS is an alternative, but it must reach all supported MUI role consumers/weight boundaries and cannot assume MuiTypography is the only consumer. That is broader than the simple projection and needs its own receiving design.

## Required general receiving

| Existing owner | Concrete witness/observation for specialization |
| --- | --- |
| `integration-role-fidelity`, exterior/profile/composition/context/update owners in `integration.oracle.test.ts` | All thirteen native MUI roles, distinct body/heading faces and weights, native Button/TextField/Select, isolated native consumers without semantic CSS, open Dialog/Menu, repeated updates and responsive519/520/521. Judge glyph/leading/profile behavior, not role-object keys. |
| `recipes-native-responsive-relationships` and paragraph separation | Current four-face all/none/regular/bold/body/heading metadata cases and source/weight A→B→A; viewport/container widths599/600/601/899/900/901/599; native small Button/TextField and explicit zero/positive native margins. Preserve code/status/byte-provider classification. |
| `mixed-scope-independence` | MUI→Radix/shadcn and the reverse, neighboring and nested marked themes, both stylesheet orders, parent/child updates, foreign code ancestors and marked Dialog/Menu roots. No alias deletion should change the selected inner host. |
| `code-lowercase`, `code-inline-leading`, `code-block-controls` | Existing native h1/caption/body1, nested emphasis/weight orders, merged code roots and relative code capture. The projection must keep all shared normalization/code inputs even while foreign aliases disappear. |
| Existing shadcn utility role/leading owners | All selected native text requests, responsive2xl, measured native-sized emphasis, current leading controls and raw inline physical-size overrides. Other adapters should remain unchanged through the local seam; do not reinterpret their native ladders as optional. |
| Public helper/shared spacing owners | Actual app CSS consuming `--type-space-*`, rhythm, reference line heights and prose/paragraph tokens; density and updates. Public `fontStyle()` and selected other-adapter helper output remains available. Token declaration multiplicity is not the assertion. |

Add a small behavioral witness to the appropriate existing native/utility owner for the joint case if it is part of the adopted scope. A raw inline physical-size override is already owned and must retain priority; it is not automatically a complete normalized arbitrary Tailwind-class interoperability promise. Likewise a separately marked inner shadcn theme is already owned but cannot replace same-element coverage.

Useful negative controls are a projection that also drops `--type-font-scale` or source/code flags, global removal that accidentally changes the selected shadcn/Radix route, and loss of a marked foreign theme's own correction. Any claimed kills must be actual registered glyph/leading/spacing/scope failures, not missing-key or style-tag-count assertions. No controls were executed by this research.

## Authority decision

The existing reduction plan and adapter-specific contracts are enough for a **MUI-owned native-packet specialization candidate** that keeps all documented shared/native/raw-CSS behavior and the selected other adapters intact. This requires ordinary implementation/receiving work, not a new public optimization mode or approval for an internal projection.

They are **not** enough to make any of the following changes silently:

- Remove shared `--type-*` availability or promised Radix/Base UI/shadcn spacing aliases.
- Change public helper/default maps or selected Radix/Tailwind behavior as collateral cleanup.
- Declare all unmarked or same-element mixed-library use invalid, merely because current isolation tests pass.
- Promise that selecting both adapters on the same scope remains normalized after local rebinding is removed, without a receiving witness and a supported bridge.

For that last joint-adapter question the inspected authority is incomplete: no blanket promise and no blanket prohibition was found. A product decision is needed if the implementation would resolve that ambiguity by withdrawing normalized joint behavior; alternatively preserve it with a bridge and receiving. Record the question explicitly while progressing the legitimate MUI-native candidate. Do not infer permission from saved byte totals or turn a new restriction into the test expectation.
