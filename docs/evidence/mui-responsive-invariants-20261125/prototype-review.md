# Typography-role responsive pruning: prototype review

No concrete pruning defect was found for the current private producer domain. The prototype implements the intended first slice: complete base typography roles, actual-value invariants across original role snapshots, exact base-path witnesses, copied responsive patches, and unchanged component/callback assembly. It is a reasonable candidate for adoption **after** the pending behavioral before/after and fault evidence, with the provenance corrections below.

This is a source/evidence review, not a preservation certification. I read `plan.md`, `mui-role-invariants.ts`, the canonical-to-candidate diff, the measurement override and retained reports. I did not run tests, browsers, an emitter, optimizer, or mutation; no canonical source, oracle, dependency, or prototype implementation was edited. This note is the only review edit.

## Causal safety

### Base witness immutability is sufficient here

`baseRoles = { ...output.typography }` is captured before responsive role assembly begins. Its values are references to original scalar role objects. That shallow snapshot is sufficient because the candidate never mutates those objects: assembling a role replaces `output.typography[name]` with a new spread object, and `prune()` constructs new records recursively with `Object.fromEntries()`.

The growing output is therefore not used as the witness. Creating all variant snapshots before assembly also keeps the invariant scan independent of already-added query keys. The scalar factory is synchronous and the inspected construction has no intervening observable callback invocation; collecting snapshots first does not execute ownerState callbacks early. Late unready results still return the unready packet rather than partial output.

This proof depends on the present nonmutating integration. If later code starts mutating a nested base style in place, the shallow snapshot would no longer be enough. Deep-cloning or freezing the public output is not needed for this prototype and should not become a product requirement.

### The invariant test protects resets

The scan visits all original typography records, including declarations that are not themselves eligible for deletion. It records actual candidate values before any patch is pruned. A candidate enters `invariant` only when every encountered value is the same literal string. Importance remains part of that literal; no numerical/computed equality is inferred.

For an `A → B → A` candidate-property stream, the value set has two members and the property is never removed. This avoids the classic base-only diff error where the last A would be omitted and leave B active. Changing source/weight ratios, profile values, code lengths, ordinary fonts/leading and composition fields are outside the exact 29-name list and remain in the patches.

Equal-minimum and distinct query order use the same `variants.entries()` order as the existing scheduler. Duplicate query keys retain the existing object-assignment semantics, and the unchanged component callback branch retains its ordered interpolation chain. The pruner does not create a query-order policy.

### Conditional-only paths are retained

Deletion requires an own property on the corresponding original base record with an exactly equal value. A property absent in base is kept, even if it has the same value somewhere else. A nested selector missing in base is visited with an empty witness, so its declarations survive as well. A sibling role/selector or inherited root value cannot serve as a witness.

This matters for unknown-to-known source transitions: a new locally published native token family must not be treated as an inherited invariant merely because its expressions occur on another role. The prototype's exact nested-path lookup handles that case structurally; receiving evidence for partial source metadata is still a separate open dimension below.

### Local variables still compute locally

The base expression remains declared on the same role or nested source/weight selector. At a responsive width, changes to local reference sizes, source ratios and weight/slant flags participate in that element's final computed values. Removing a duplicate expression from the query does not inherit a root-computed result or require its dependencies to be adjacent in source.

All base roles remain complete. Button, InputBase, MenuItem, TableCell and other consumers of `theme.typography.*` still receive those same base declarations when MUI embeds the role. This differs causally from moving normalization only into MuiTypography or an unrelated semantic stylesheet, neither of which this candidate does.

## Opaque content and the actual scan boundary

Arrays, functions, nonplain objects and nested at-rule records found in the typography snapshots set one global `opaque` flag. In that case `prune()` returns each original patch unchanged. That is a conservative optimization fallback, not an exclusion from legal rendering. Primitive noncandidate fields remain untouched. The precedence in the opaque condition is consistent with the intended object-or-function test.

Ordinary nested plain records are recursively treated as the private producer's selector paths. The helper does not parse arbitrary Emotion/System CSS, validate a selector language, inspect cycles, or interpret unknown callback contracts. Its comment and eventual internal call sites should continue to describe it as a pruner for these controlled scalar role snapshots.

One proof boundary deserves explicit documentation: **the value scan covers `options.typography`, not component slots, callback outputs or arbitrary caller-supplied ThemeOptions.** The plan's phrase “complete stream” should mean the complete original role snapshot stream at this seam, not all possible MUI style interpolation.

For the current factory, source inspection supports the narrower premise: static component normalization uses the same 29 expressions, and the existing Typography callback contributes margin/code/pre handling rather than competing assignments to these candidate names. The callback's resolved-sx projection retains margin channels, not arbitrary custom-property assignments. Component slots and callbacks remain unchanged. No current competing-value counterexample outside the role scan was found.

This is not a general proof for future producer changes. If a component callback/static override later introduces a different candidate value that can intervene in the same consumed style stream, include that producer in the conflict analysis or fail closed for the affected optimization. Do not evaluate callbacks with fabricated native arguments to discover assignments. No expansion of the current prototype is requested solely to anticipate hypothetical public arbitrary-CSS inputs.

## Integration boundaries preserved

- The scalar/no-responsive return path is unchanged.
- Only `[query]: style` for static typography roles becomes `[query]: prune(originalBaseRole, style)`.
- Static component slots, callback arguments, lazy evaluation, ownerState/gutterBottom, resolved sx, interpolation arrays and their order remain unchanged.
- Selectors and their internal `&` syntax are not rewritten, so specificity and Stylis selector interpretation are not a new transformation premise.
- Core CSS, scope/root/portal props, prepared fonts, registrations and typed code capture stay outside this helper.
- MUI/Emotion still control hashing and serialization. No rules move to another consumer, global sheet, cache or manually merged tag. Generated hashes/tag counts remain diagnostics, not laws.

No smaller correctness-relevant representation is needed. The closure over the invariant set and opacity decision, plus a small recursive copy, is adequate. A different internal tree or callback return layout could also be correct; this review does not require either as a public shape.

## Saved size result and provenance

The retained `prototype-size/results.json` now contains a completed candidate measurement:

| MUI result | Canonical grouped baseline | Prototype | Raw difference |
| --- | ---: | ---: | ---: |
| Scalar full | 1,843,076 | 1,843,076 | 0 |
| Three-snapshot native | 5,082,618 | 3,479,998 | −1,602,620 |
| Three-snapshot full | 5,405,005 | 3,802,385 | −1,602,620 |

The core hashes are unchanged, and 68 native style-tag units remain in this saved fixture. These are diagnostic observations of actual saved Emotion SSR output, not correctness laws or proof of unchanged runtime cascade. Keep the original full MUI denominator **5,560,204** and target **111,204** from `docs/css-reduction-plan.md`; a report field computed as current bytes divided by50 does not replace the original acceptance target.

Two provenance items need repair before archiving this measurement:

1. `prototype-source-sha256.json` matches the current candidate (`a5398da6…`) and helper (`f1f34006…`), but its measurement-script hash is stale. It records `af365c20…`; the current script hash is `f2d18b65…`, following the resolveDir repair. Refresh the manifest with the exact script used for the successful run and retain the failed attempt separately.
2. The measurement's `onLoad` hook substitutes candidate contents at canonical `src/typography/mui.ts`, while the generic metafile-based `sourceSha256` loop hashes the physical canonical file. That canonical-file entry alone does not identify the executed candidate. Keep an explicit substitution record containing canonical module identity, candidate path/hash, helper path/hash, and override-script hash. The separate manifest already supplies most of this; link it to the successful result.

These are evidence/provenance gaps, not a demonstrated pruning or rendering defect. Do not silently attribute candidate bytes to the unchanged physical canonical MUI source.

## Behavioral evidence still required before adoption

At review time `before-recipes.json` reports **198/198** passing. The native integration/responsive-edge baseline is still running; no completed `before-native.json` was present. No candidate behavioral after-run or executed candidate mutation result was supplied. A before-only pass and a size run do not establish preservation.

Use the existing general native/recipe/scope/code laws and their actual mounted/SSR observations, with unchanged or strengthened histories and budgets:

- `integration-role-fidelity`, `integration-rendered-composition`, `integration-context`, and update/readiness owners: standalone non-Typography consumers, source/weight changes, open native portals, and repeated updates.
- `recipes-native-responsive-relationships` and `recipes-paragraph-separation`: actual MUI role/control receivers at 599/600/601/899/900/901 and return599, viewport/container selection and explicit zero/positive sx margin behavior.
- The existing equal-minimum/source-order/context cases in `responsive-edges`: preserve their results, and distinguish what is API snapshot evidence from actual native CSS receiving.
- Existing mixed-scope and code-rendering owners remain neighboring gates because roles carry local source/code data. Callbacks are unchanged but still participate in the native composition that receives the pruned role.

The useful authored challenges are a required conditional-only declaration removed despite no base witness, a changed source/weight value treated as invariant, and lost local source/emphasis normalization. Receive their actual size/leading/scope/override consequences. Array layout, record-key counts, tag counts and a structural patch comparison are not substitutes.

Partial complete/absent/normal-only/bold-only source metadata under fixed loaded files remains open from the prior task. The prototype's conservative path/value logic is encouraging, but this review does not close that receiving dimension or claim complete automatic mutant-key coverage.

## Verdict

The prototype is internally coherent and preserves the intended source-boundary/cascade mechanism for the inspected producer. No implementation defect requires a redesign before the planned behavioral checks. Correct the measurement identity, complete the before/after native receiving and scoped semantic faults, and retain the open evidence dimensions explicitly before adopting it. No private output shape or new product law is prescribed.
