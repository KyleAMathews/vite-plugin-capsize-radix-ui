# Next native MUI CSS reduction: bounded research

The next candidate should be **guarded responsive deletion inside the existing native role/static-slot objects**. Keep each scalar base role complete, and omit only duplicate constant normalization declarations from a responsive patch when the exact base selector path already owns them and no competing value occurs in the relevant generated stream. Start with static objects; retain callback/array composition unchanged.

This reaches every component that consumes a role without moving rules into `MuiTypography`, a global sheet, or another Emotion style unit. It offers a larger known opportunity than native comma-selector grouping and a smaller implementation/proof surface than general structural parameterization. It remains research until the existing behavioral gates are corrected and receive the changed path. No implementation or experiment is supplied by this note.

This task read `mui.ts`, the retained size manifest, relevant existing oracle/driver/fixture source, and installed MUI source. It did not edit production/oracles/dependencies, launch tests/browsers, emit CSS, run an optimizer, or execute a new probe.

## Baseline and opportunity

The completed grouping slice is archived at `docs/evidence/css-normalization-groups-20261125`. Its retained scratch `after-size/results.json` records:

| MUI fixture | Scoped core | Native SSR | Full CSS including separator |
| --- | ---: | ---: | ---: |
| Scalar | 107,409 | 1,735,666 | 1,843,076 |
| Three snapshots | 322,386 | 5,082,618 | 5,405,005 |

Native SSR is approximately 94% of the current three-snapshot output. Its saved 68 original style tags are unchanged from the earlier factoring research; the native three-snapshot SHA-256 remains `c2a458e51c30a67f95d3261ba44c76bad913872565611228e9707175b19fdf22`. The previous per-tag offline estimates therefore still describe these saved native bytes:

| Earlier retained-output candidate | Native three-snapshot byte opportunity |
| --- | ---: |
| Exact-selector/base-witness responsive deletion of globally single-valued candidate properties | 1,700,664 |
| Constant same-context selector grouping, retaining original tag boundaries | 325,215 |
| Responsive deletion followed by constant grouping | 1,809,069 |

These alternatives overlap. They are source-shape estimates, not demonstrated ThemeOptions savings. In particular, the 1,700,664-byte figure includes all eligible saved native streams; a first static-object-only implementation has not been measured. Realizing that entire opportunity would leave 3,704,341 full bytes by subtraction, still far from the original target.

Keep `docs/css-reduction-plan.md` denominators fixed: initial full MUI **5,560,204**, full target **111,204**; stock native **73,683**; initial net addition **5,486,521**. The stock result is not an irreducible floor, and subtraction is not attribution to individual rules. Other original adapter denominators are unchanged. No 50× claim follows from this note.

## Where the native expansion originates

`createMuiScalarThemeOptions()` constructs thirteen full typography role objects. Every `role()` includes code-source metadata, role font settings, eight nested normalization boundaries, and composition/layout rules. Native MUI consumes these objects in multiple places. Installed source confirms:

- `Button/Button.js` spreads `theme.typography.button`.
- `InputBase/InputBase.js` spreads `theme.typography.body1`.
- `MenuItem/MenuItem.js` uses body1 and a body2 branch.
- `TableCell/TableCell.js` spreads body2.

The same role maps are also used by native Typography variants and other host composition. Moving common normalization only into `MuiTypography.styleOverrides.root` would remove behavior from non-Typography consumers. Reusing a JavaScript object or memoizing `fontNormalizationRules()` would reduce construction work but would not by itself reduce the serialized declarations copied into those consumers.

`createMuiThemeOptions()` then inserts an entire scalar role at `[query]` for every responsive snapshot. Static component slots receive entire scalar patches in the same way. Callback slots instead build ordered interpolation arrays that retain the previous result and the new query result. Thus invariant normalization expressions are repeated across queries inside each resulting native style unit, before considering repetition between components.

## First candidate: trim only invariant responsive normalization declarations

Use the existing `createMuiThemeOptions()` assembly seam. A private helper can receive an original base role/static slot, one scalar patch, and a conservative invariant-property set. It returns a copied patch, without changing public factory arguments or packet fields.

### Eligibility

Restrict the first candidate to the same 29 unregistered normalization names used by scalar grouping: active font scale, nine Radix font sizes, thirteen Tailwind text sizes, and six leading tokens. Use actual literal values/importance, not only a name allowlist.

For a declaration at an exact nested selector/context path:

1. The unmodified base object must own the exact property with the exact value at the same path. Inheritance from a parent, another role, a sibling slot, or core CSS is not a witness.
2. The property must have no different value/importance in the complete relevant generated snapshot/slot stream, including nested branches that can intervene. A more conservative scan across all generated native snapshots is acceptable for the first implementation.
3. Keep conditional-only paths inside their query. Missing or newly available source evidence can add normalization declarations absent from base; those must remain.
4. Retain all noncandidate fields and their ordering, every remaining nested path, query identity, and authored query order. Do not combine queries or convert them into deltas by numeric equivalence.
5. Treat arrays, callbacks, unknown object kinds, and unknown conditional structures as opaque. Leave their composition intact in the first slice.

The invariant scan must not silently omit a possible intervening assignment just because its containing node is ineligible for pruning. If opaque content might assign a candidate property, either establish that it cannot from the private producer's construction or conservatively skip optimization for that stream/property. Do not execute callbacks with fabricated `ownerState`/theme arguments to discover invariants.

The current private Typography callback handles margin channels, code substitution and pre blocks; those paths should remain untouched initially. Its dependence on native `theme.unstable_sx()` is a collaborator boundary, not a plain nested-record input. Preserve that distinction rather than widening the helper into a general Emotion optimizer.

### Why this can preserve behavior

Base declarations remain on their original role/selector elements. Their variable references still compute there from the final active source/weight/reference inputs. Responsive changes to those dependencies therefore continue to affect the base expression locally. Removing an equal declaration inside the query does not turn the expression into an ancestor-computed token.

The no-competing-value rule is intentionally strong. A naive comparison only against base fails on `A → B → A`: omitting the final A because it equals base leaves the earlier B active. It also fails when a nested branch supplies a competing assignment. Keep changing ratios, source flags, physical sizes, code sizes, profile values and ordinary properties out of this initial deletion pass.

Exact nested paths preserve relative `&` semantics for the eventual consumer. No selector is rewritten or joined. This avoids the Stylis/unresolved-nesting uncertainty that blocked automatic native minifier adoption.

### Concrete representation

Keep unmodified scalar inputs separate from the accumulating public output. A safe small sequence is:

1. Obtain the scalar native options for base and responsive snapshots, preserving the recipe schedule.
2. Retain immutable base role/slot references and collect actual-value invariants over the controlled inputs.
3. Assemble output with the current loop, passing eligible static patches through the private deletion helper before assigning `[query]`.
4. Leave the current previous-function/patch-function interpolation branch intact.

Do not accidentally use the accumulating `output.typography` or component overrides as the base witness: those objects are mutated/replaced as queries are assembled. Retain an independent original entry map or build a fresh output tree while keeping base snapshots intact.

The smallest first implementation can change only the static `output.typography[name] = { ...previous, [query]: style }` branch. All thirteen base role objects stay complete, so Button/InputBase/MenuItem/TableCell consumers keep the same source coverage. Static component slots can follow in a second reviewable increment using the same proof. Their additional byte opportunity is currently unmeasured.

Do not add a public optimization flag, change `toJSON()`, replace `options` with a new public packet type, or expose a new renderer API. A private ordered/native-style representation is an implementation choice, not a new product law.

## Boundaries that remain fixed

### Callbacks, ownerState and overrides

The current callback uses `ownerState.gutterBottom`, native-resolved `sx`, explicit-zero margin channels, and responsive margin objects. The scheduler wraps previous callback output and the next patch in source order. Keep callback evaluation lazy, with the original arguments and ordering; do not evaluate callbacks twice to compare outputs, memoize them only by role name, or substitute a captured result from a default case.

Later callback pruning would require an input-dependent proof under the existing law. `prepareMuiCallback()` captures actual installed MUI constructor inputs in Node, and `restoreMuiCallback()` rejects an unmatched described input. This is useful transport instrumentation, but it must not become a product requirement for a particular array depth, callback return shape, or interpolation count. Its descriptor currently covers gutterBottom plus `theme.unstable_sx(ownerState.sx || {})`; update that instrument if production ever reads another native input.

Keep ordinary `font`, `fontSize`, `lineHeight`, `sx`, margin requests, and native component size overrides in their original precedence. No ordinary shorthand factoring is proposed. Existing raw physical-size and explicit native-margin promises remain.

### Emotion lifecycle and source scopes

Operate on each original role/slot context before MUI serializes it. Do not gather generated classes into a shared sheet, merge independent style tags/caches, supply custom cache keys, or move styles into the semantic scoped sheet. MUI/Emotion must continue to own class hashing, per-consumer serialization, lazy injection and mount order.

New content naturally changes generated hashes; exact class names and the saved count of 68 style tags are diagnostics, not laws. The behavioral obligation is that independently mounted consumers, nested providers, sibling themes, open portals and either stylesheet order retain their own behavior. Do not create a tag-count gate to freeze one serialization.

Keep native descendant-root exclusions and `labelSelector` unchanged, including Dialog/Menu label ownership. Keep explicit scopes, container ownership and inclusive query order unchanged. Base and conditional declarations must remain in the same consumer stream; a same-text selector in a different slot or style unit cannot supply the witness.

### Code and prepared sources

Do not prune `--type-code-*-size`, source/code-owner sub-ratios, registrations, code flags, `fontFamily`, or authored code leading. Registered relative-length capture and source substitution have separate contracts. Core `@property` and prepared-face assembly remain outside this native-options pass. The size fixture has no prepared assets; it cannot certify font-prelude/loading lifecycle behavior.

## API-preserving alternatives

| Alternative | Benefit and boundary | Recommendation |
| --- | --- | --- |
| Static responsive invariant deletion per role/path | Removes repeated declarations without changing selector grammar or consumers; largest retained narrow opportunity. | First candidate, initially typography roles only. |
| Same-owner native selector grouping | Share constant bundles inside one original native style object/class. The previous per-tag estimate is smaller, and translating `&`/nested functions through Stylis requires fresh receiving. | Later slice; do not reuse the scalar string serializer on nested ThemeOptions. |
| Parameterize structural native role rules with local values | Can remove larger repeated templates across recipes while keeping source boundaries local. Code lengths, inheritance and capture need a broader design. | Later after static/callback handoff behavior is secure; no byte target estimated here. |
| Share normalization only under MuiTypography or in one global MUI sheet | Appears to remove cross-component duplication but drops role consumers and changes cache/scope/insertion behavior. | Reject for this slice. |
| Memoize role/helper objects | Saves JavaScript construction work, but spread/interpolation still serializes them per consumer. | Separate runtime optimization; do not claim CSS savings. |
| Adopt CSSO/minifier output | Native CSSO dropped browser-accepted rules and custom-property names in retained evidence; other minifiers offer modest native savings. | Not the source reduction strategy. |

## Existing behavioral owners and exact witnesses

Use the existing general laws and real native receivers. Repair provider/transport gates first where they constrain packet shape rather than consumed behavior. No new law, native-only normalization model, query-count expectation, or array-layout expectation is needed.

| Owner | Existing witness/checkpoint to retain | Role in this candidate |
| --- | --- | --- |
| `oracles/integration-config.oracle.test.ts`: `integration-config-native-roles`, `-native-spacing`, `-context-and-readiness` | Constructed `mixed authored settings`, `default integration settings`, `inherited body color`, `variable body color`, `unavailable normal`. Native constructor/preflight helpers supply actual callback/color collaborator inputs. | Public adapter/readiness/spacing boundary and all thirteen role facts. This configuration boundary alone does not prove browser behavior or authorize fixed nested packet layout. |
| `oracles/integration.oracle.test.ts`: `integration-role-fidelity`, `-exterior-profiles`, `-native-spacing`, `-rendered-composition`, `-context`, `-updates-and-readiness` | `numeric ready`, `distinct body and heading fonts`, `distinct authored weights`, `missing inline source face`, `breakpoint 519/520/521`; native role matrix inside flow/prose, default Typography, standalone Button/TextField/Select/code without semantic CSS, open Dialog/Menu through updates. | Main general native MUI receiving owner. Demonstrates why role coverage must survive outside MuiTypography and scoped semantic inheritance. Preserve its native source evidence distinctions. |
| `oracles/recipe-receiving.oracle.test.tsx`: `recipes-native-responsive-relationships`, `recipes-paragraph-separation` | Enumerated `host:mui`, viewport and named container, gap/indent and switchMode, omitted/zero/positive native margin. Widths **599,600,601,899,900,901,599**. Real body1/h1, small Button and TextField; explicit `sx.mb` 0/1. | Direct SSR responsive and callback/native override gate. It uses actual MUI construction, not merely equality of returned query objects. |
| `oracles/responsive-edges.oracle.test.ts`: `responsive-ordered-context-source-snapshots`, `responsive-exact-normal-reference-readiness` | `conflicting-equal-source-order`, `reversed-distinct-source-order`, `meaningful-context-schedule-replacement`, `threshold-tie-true`, `environment-true/false`, `source-*`, undefined/context cases. | General schedule/source/default/readiness semantics. Do not assume this non-rendered snapshot owner alone establishes native cascade for equal queries. |
| `oracles/mixed-scope.oracle.test.ts`: `mixed-scope-independence` | Enumerated MUI outer/inner with each foreign host, both style orders, Dialog/Menu, portals inside/outside, six ancestor forms; parent-only, child-only and restoration/source-swap phases. | Cache/insertion/scope/portal isolation behavior. Preserve native exclusions; never merge independent style units to satisfy a size metric. |
| `oracles/code-rendering.oracle.test.ts`: `code-lowercase`, `code-inline-leading`, `code-block-controls` | `merged native code roots`, `inverse native source roles`, `native weight 300/400/500/700`, `real italic outlines`, `unverified default source history`, `missing default source recovery`, native block variants and emphasis. | Protect role/code substitution and local size/leading capture if any adjacent representation work touches these paths. Existing `prepareMuiCallback` transport must stay faithful. |
| `oracles/demo-mui-reference.oracle.test.ts`: `demo-mui-reference-sizing`, `demo-mui-inline-code`, `demo-mui-reference-composition` | `mui real italic explicit update`, `mui mixed step update`, `Inter native role`, `mixed source update`; managed, standalone and body-in-heading wrapper scenes. | Public library-size-prop consumer path beyond default role maps. Useful neighboring evidence, not a substitute for native adapter receiving. |

### Distinguishing extensions before a preservation claim

Existing owners provide most of the grammar; a few combinations need explicit receiving rather than object-shape assertions:

- Native MUI width history with a source/weight change and return-to-base, including **A → B → A** and equal minima with conflicting earlier fields. Extend the recipe/native receiving path under the existing cumulative-schedule law.
- Same component/slot with `gutterBottom` false/true and omitted, zero, positive, negative and responsive `sx` margins; include strings/arrays only where the existing native `sx` grammar already permits them. Observe actual baseline separation and override results, not callback arrays.
- Real non-Typography role consumers, especially InputBase and Button, at the same responsive widths. The current recipe's small Button/TextField is a useful starting point; actual body2 MenuItem/TableCell consumers may need a small scene if that role is changed.
- Complete/absent/normal-only/bold-only source metadata under fixed loaded files remains the acknowledged next behavioral task. Native pruning must not claim that dimension solved by constant-expression inventories or missing-reference-table cases.
- An actual late/lazy native consumer mounted after a neighboring theme, then update/remount in the reverse order, if the implementation moves anything between style units. The proposed first candidate avoids such movement; any broader sharing design must receive it.

Useful unexecuted wrong designs are: omit a required late reset by diffing only against base; promote a conditional-only path; delete a changed source flag with the constant expressions; apply a static callback snapshot to another gutter/sx input; and move normalization solely into MuiTypography. The existing laws should reject their actual size/leading/spacing/scope effects at their receiving checkpoints. A CSS map difference, setup failure, or cache/tag count is not the kill.

## Bounded next step

First correct and rerun the relevant native callback/configuration gates with behavior-preserving representation freedom. Then prototype **static typography-role responsive pruning only**, retain all ordinary fields and callback/static-slot code, compare the fixed size fixture, and run the same adopted native/recipe/code/scope owners before and after with explicit semantic faults and independent review. Keep partial source evidence and all unmeasured source-size opportunities visible. No production implementation or complete preservation verdict is made by this research note.
