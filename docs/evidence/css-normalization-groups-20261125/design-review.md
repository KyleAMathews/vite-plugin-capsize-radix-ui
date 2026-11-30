# Scalar normalization grouping: design review

Proceed with the private flat-map design. The prototype is causally sound for the current controlled scalar producer: its global actual-value guard prevents source-order conflicts, its contributor-index keys retain each property's selector coverage, and ordinary comma lists preserve branch specificity. No public API or law change is needed. Keep native Emotion, adapter-extra factoring, and responsive deletion outside this slice.

Two small implementation refinements are worthwhile: describe the selector partition as recognition of the producer's grammar, failing closed for unexpected syntax; and simplify the removal bookkeeping by deleting moved keys from shallow style copies. Neither requires a runtime CSS parser or a user approval.

This review read `plan.md`, `group-prototype.ts`, `probe.cjs`, the saved `probe.json`, the current scalar renderer/callers, and the normalization/code/prose generators. It did not edit production, execute the prototype/probe/tests, run browsers, install dependencies, or execute mutants. The saved prototype SHA-256 matches its source. The saved 36 cases report 41,158–92,962 raw bytes saved per scalar map.

## Safety argument

For one candidate property `P`, the prototype first examines **every map entry** with an own `P` property, including entries that cannot themselves be grouped. It permits grouping only if that full set contains one exact literal string. This scan must remain separate from selector eligibility and grouping partitions.

Within the declared input domain, all ordinary entries are flat rules in one outer scope, with no condition/layer/style-tag interleaving. Every winning local declaration of `P` in that map therefore has the same value. Retaining the same selectors and importance while moving an occurrence before the first contributing rule cannot change the winning token string on an element. If several original selectors match one element, their original specificity and source order can select different occurrences, but all such occurrences still supply the same string.

The other declarations keep their original selectors and relative order. Custom properties do not participate in ordinary shorthands, and `all` does not reset them. A variable-dependent declaration uses the final cascaded dependencies on that element, rather than the declaration immediately before it in source. Moving `--type-font-scale` earlier than a local ratio/weight flag therefore does not freeze an earlier dependency value.

The 29 names are deliberately narrow: active font scale, nine Radix sizes, thirteen Tailwind text sizes, and six leading tokens. Do not broaden the list to every `--type-*`, every native token returned by the helper, or an entire font prefix. The ten code-sub-ratio properties have competing source/code-owner expressions, and the typed code lengths have separate capture semantics.

### Why the contributor-index key matters

`indices.join(',')` identifies the exact ordered set of original rules that own a property in one selector partition. Different properties are bundled only when that set matches. This retains each property's declaration availability on exactly the same original selector union.

Keying a bundle only by feature signature or value would be insufficient: properties can be present on different boundaries even when their constant values and pseudo vocabulary match. The missing-body-anchor probe cases are useful here because `fontSourceStyle()` can emit only `--type-font-scale` on an unmeasured source while measured headings and weight boundaries publish the wider native token family. The increase from four to six saved groups in those cases is consistent with differing contributor sets; it is not something to simplify away.

Keeping one bundle per contributor set also avoids repeating a long selector union once for every property. No selector deduplication or selector-string reconstruction is needed for this slice.

## Selector handling

Joining complete original selector strings with `,\n` preserves ordinary comma-branch specificity and the original internal `:is()`/`:where()` semantics. Do not wrap the union in either pseudo-class: `:is()` can raise lower-specificity branches to the maximum argument specificity, while `:where()` erases specificity.

The prototype's pseudo regex is adequate as a **partition of the known producer output**, not as a general selector-capability validator. Equal pseudo-name sets do not prove equal parsing/support requirements for arbitrary CSS. Pseudo arguments, nesting position, attribute flags, escaping, or an unsupported pseudo in an unforgiving position can matter even when a name set matches. A comma list can lose otherwise valid branches if a newly combined branch invalidates the whole list.

A read-only inventory of retained scalar cores found 45 candidate-owning selectors for Radix and 27 each for Base UI/MUI. Their pseudo vocabulary is exactly `:scope`, `:is`, `:where`, and `:not`; none contains an attribute selector or escape. Current source generators agree with that narrow shape. No new browser support is being claimed: the existing floor and modern-feature limits remain unchanged.

Before copying the prototype into production, use a small private recognizer that:

- Requires `:scope` to be a complete leading atom, rather than accepting any string beginning with those characters.
- Rejects at-rule keys, braces, ampersands, and selector syntax outside the controlled grammar. Keeping unexpected attributes/escapes and unrecognized pseudo names out of grouping is a conservative first form.
- Partitions accepted selectors by their existing pseudo vocabulary without rewriting the original strings.

This is a fail-closed optimization gate. An unrecognized rule still serializes normally, and it still participates in the global value-conflict scan. Do not expand this into a generic CSS parser or advertise the recognizer as a sanitizer. If the producer later adds a selector feature, review that producer change before extending the optimization gate.

## Scope, registrations, and preludes

Keep grouping inside `renderScalarStylesheet()`, on the result of `theme.toJSON({ ...options, scope: ':scope' })`, before the existing `scopeStyles(options?.scope ?? '.typography', css)` wrapper. A single call then owns a single scalar context. The helper does not merge different scopes, queries, layers, snapshots, style tags, or caches. Adapter/density arguments must still reach `toJSON()` unchanged.

`@property` entries are excluded from grouping and retain their original text and relative position among all untouched entries. The emitter registers `--type-code-*-size`, not any of the 29 candidates. Moving an unregistered normalization declaration across an unchanged registration of a different property does not alter the registration or typed length capture. Do not strip, consolidate, or reschedule these registrations as part of grouping.

Prepared-face preludes are assembled outside this scalar map in `Typography.inputFaceStyles()`, the private scalar method, and public `toString()`. Leave those methods and their ordering unchanged. The new helper should never receive, parse, or move `@font-face` strings. The earlier first-slice guarantees about unconditional and late variant prefixes remain obligations of the unchanged assembly path.

Public `toJSON()` continues to return the original map. The prototype does not mutate it. New grouped rules are a private string-serialization representation only. Empty input, an already empty original style, and an unverified theme should preserve the current serializer/wrapper behavior.

## Smaller production representation

Retain the readable `Set`-based actual-value scan and the `Map` keyed by contributor indices. Their meaning is clear and their bounded cost is small. Avoid adding a general AST, conflict-run algorithm, or a second representation for nested CSS.

The `removed: Map<number, Set<string>>` can disappear. After collecting groups, shallow-copy each original style once and delete moved properties only from those copies. Use an insertion array indexed by the original rule position. Then emit insertion entries followed by each nonempty remaining original rule, preserving an originally empty rule if that is current serializer behavior:

```ts
const remaining = entries.map(([, style]) => ({ ...style }))
const before: Entry[][] = entries.map(() => [])

for (const { indices, style } of groups.values()) {
  before[indices[0]].push([
    indices.map((i) => entries[i][0]).join(`,\n`),
    style,
  ])
  for (const i of indices)
    for (const property of Object.keys(style))
      delete remaining[i][property]
}
```

The final walk keeps `before[i]`, original rule order, and remaining property order. Deleting an own property from a private shallow copy does not reorder its surviving siblings. This replaces two sparse bookkeeping maps with one simple indexed array plus the copied styles that serialization already needs.

Production needs only the selected CSS string, not prototype diagnostics such as `groups`, `properties`, `original`, or `entries`. Share the existing rule serializer between original/grouped paths so formatting does not drift. Return the original serialization unless the complete grouped serialization is shorter.

The prototype compares UTF-16 string length. That is sufficient for the current ASCII selector/candidate-token differences: arbitrary family/color text in untouched declarations cancels between the two strings. If the optimization is broadened to non-ASCII selectors or values, revisit the size metric rather than claiming a general UTF-8 byte guarantee. Do not add a Node-only `Buffer` dependency to this browser-capable path.

## Limits of the saved structural probe

The saved proof compares last literal assignments per exact textual selector branch, then compares the ordered noncandidate rules/declarations and whole non-rule nodes. It also checks that the input map is unchanged. This is useful engineering preservation evidence.

It is not a model of all matching-selector overlaps or the browser cascade. Its branch map overwrites earlier assignments to the same property on the same textual branch, and it deliberately discards candidate declaration multiplicity/source order. The causal reason those omissions are acceptable for this slice is the global single-value guard; the probe cannot replace that guard. Its wording should avoid implying it independently proves every cascade interaction.

The 36 cases cover three adapters, three profiles, two sizes, and known versus missing **body** family; headings stay Work Sans and code stays Source Code Pro. They do not enumerate all source-evidence configurations, the default raw `css` adapter, prepared preludes, responsive ordering, equal thresholds, container queries, selector compatibility floors, or actual receiving. Shadcn's separately generated adapter extras and native Emotion are intentionally outside this helper. The existing receiving suites remain the relevant semantic evidence after implementation, with the same laws/histories/checks and budgets.

Potential semantic wrong designs and their distinguishing observations are listed in `semantic-mutant-candidates.md`. None was executed, killed, or counted as coverage by this review. No new law or approval request follows from this design review.
