# Portable scope ownership and relative code sizes

Research date: November 24, 2026. Source reading and one bounded Chromium probe; no production, oracle, configuration, dependency, study or release changes. The working tree is dirty on `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; these conclusions concern the current source, not the older published preview.4 bytes.

The two dependencies perform different jobs. `@scope` gives selectors a particular root and excludes nested roots. Registered code lengths capture a physical size before a descendant changes its font. Removing either syntax without replacing that job loses existing behavior. A portable root-instance selector compiler has a concrete semantic witness, but costs an identity and potentially a stylesheet per physical root. A shared structural stylesheet could avoid that cost; it remains an architectural hypothesis, not an established replacement. The remaining hard code boundary is relative `sub`/`sup` capture.

Related: [portable text geometry](portable-text-geometry.md), [current compatibility evidence](../../evidence/compatibility-20261124/README.md), and [the November 23 portability review](../../evidence/css-compat-20261123/review-portability-design.md).

## Current boundary

| Source | Function or rule | Portable replacement must retain |
| --- | --- | --- |
| `src/typography/scope-styles.ts` | `scopeStyles` | Root inclusion, exclusion of every marked descendant root, including a foreign integration |
| `src/typography/typography.ts` | `toJSON`, `toString` | Flat-map API versus isolated CSS API; responsive query snapshots; all embedded `:scope` references |
| `src/typography/code-styles.ts` | `codeSourceStyle`, `resizedCodeSourceStyle` | Exact source family/weight/slant ratios and absolute sizes; size-only requests inherit source identity |
| Same | `codeLengthRegistrations`, `createCodeStyles` | Ten `<length>` captures; `sub`/`sup` relative sizes freeze before nested substitution |
| Same | `nativeCodeWeightStyles`, `codeInlineStyle` | Native explicit weight wins; inline substitution occurs once; source leading stays fixed |
| `src/typography/font-normalization.ts` | `fontNormalizationRules`, `nativeFontSizeTokens` | Body normalization excludes local code roots/subtrees; tokens recompute at source/weight boundaries |
| `src/typography/{radix,base-ui,shadcn}.ts` | Adapter factories | Root/portal packets; native size and weight relationships; marked boundary interoperability |
| `src/typography/mui.ts` | Native Emotion options and `labelSelector` | Native rules also live outside `scopeStyles`; changing that helper alone cannot establish isolation |
| `src/typography/control-focus.ts` | `controlFocusStyles` | Nearest same-scope frame owns keyboard focus paint; unframed/foreign input retains fallback |

`toString` first asks `toJSON` for `:scope`-based rules and then wraps them with `@scope (<requested root>) to ([data-typography-scope])`. `toJSON` deliberately remains a flat selector map. Its consumers already own boundary-preserving emission; a new compiler must not silently turn it into a different API.

The adapters currently return reusable `rootProps` and `portalProps` with a theme class and common marker. Documentation requires distinct classes for distinct themes, not a distinct stylesheet for each card or popup. Raw CSS callers mark their own roots. Preserve this distinction when evaluating mount identities.

The browser-support configuration currently promises core/Radix/Base UI Chrome/Edge 111, Firefox 113 and Safari/iOS 16.4; MUI has higher floors; shadcn raises Firefox to 128. Existing selected modern-engine receiving is not floor certification.

## Standards and compatibility facts

Public sources were read/retrieved November 24, 2026. Compatibility version numbers describe published data; they are not receiving results. The retained [BCD extract](probes/portable-scope-code/bcd-extract.json) includes source URLs and the Safari scope caveat.

| Primitive | Chrome | Firefox | Safari | Consequence at the core floor |
| --- | ---: | ---: | ---: | --- |
| `@scope` | 118 | 146 | 17.4 initially | Critical unsupported dependency |
| `@property` | 85 | 128 | 16.4 | Critical Firefox gap |
| `cap` | 118 | 97 | 17.2 | Chrome/Safari gap |
| `lh` | 109 | 120 | 16.4 | Firefox gap |
| `:has()` | 105 | 121 | 15.4 | Focus emitter remains a Firefox gap after scope removal |
| `:is()` / `:where()` | 88 | 78 | 14 | Available at these declared floors |
| Selector-list `:not()` | 88 | 84 | 9 | Available at these floors; still needs actual receiving |
| Typed length/length division producing a number | 140 | 158 | 26 | Cannot replace captures at the declared floors |

BCD records Safari 26.0–26.3 scope support as partial because scoped rules do not apply to input/textarea, with full support at 26.4. This is a published compatibility note, not a defect reproduced here. Root-unit variants `rcap`/`rlh` also miss floors and refer to the document root rather than the nested typography role.

Standards explain why a textual substitution is insufficient:

- [CSS Cascade 6, scoping](https://drafts.csswg.org/css-cascade-6/#scoping): a scope has roots and limits. Scope proximity is an additional cascade criterion. A prelude selector's specificity is distinct from an explicit `:scope` in a rule. This is a working draft; the library's adopted behavior remains the authority.
- [CSS Variables 1](https://www.w3.org/TR/css-variables-1/#invalid-variables): failed substitution does not expose a losing declaration. Unregistered variables retain relative length tokens, although their variable references resolve where declared.
- [CSS Properties and Values API 1](https://www.w3.org/TR/css-properties-values-api-1/#calculation-of-computed-values): registration changes value computation; relative-length dependencies can also create font-size cycles.
- [Selectors 4 specificity](https://www.w3.org/TR/selectors-4/#specificity-rules): `:where` contributes zero specificity; functional selector arguments need structured handling. Keep legal `:is`, `:where` and selector-list `:not`; replacing every modern-looking selector would add work without resolving a floor gap.
- [CSS Values 4 arithmetic](https://www.w3.org/TR/css-values-4/#calc-type-checking): portable length × number and number ÷ number arithmetic is different from the much newer length ÷ length arithmetic. The latter cannot recover an absolute source size here.

`CSS.registerProperty()` is registration through JavaScript, not a portable CSS-only substitute for unsupported `@property`. It also changes normal-generation participation. Feature queries can select a genuinely correct alternative; they cannot authorize a reduced contract on older browsers.

## Failed shortcuts to retain as distinguishing designs

The [earlier review](../../evidence/css-compat-20261123/review-portability-design.md) already establishes three failures. Do not rediscover them through broad campaigns.

1. **Invalidate the outer rule's token at an inner root.** Outer `.type-prose p` has padding 20px; inner `p` has 7px. The outer, more specific declaration still wins and becomes invalid at computed-value time. Observed padding is 0px, not 7px.
2. **Give every root every rule token.** Outer prose surrounds an inner root with no local prose container. The foreign selector still matches and consumes the inner theme's prose value. Native scope gives 0px; the catalog gives 14px. Values do not establish ownership of the selector's context.
3. **Exclude every descendant of a nested marker using a reusable theme class.** In A→B→A, the exclusion anchored to an outer A also excludes the innermost A's own content. Inherited font size can hide this; non-inherited padding exposes it.

Neither adding more catalog entries nor increasing specificity repairs those matching errors. `all`, `unset` and `initial` are not resets to the inner authored cascade. `revert` changes cascade origin; `revert-layer` changes a layer. Either needs a designed cascade contract rather than being treated as token invalidation with a different spelling. Layering also changes interaction with unlayered native Emotion/host CSS.

## New bounded observations

Retained [probe source](probes/portable-scope-code/bounded-probe.cjs) and [observations](probes/portable-scope-code/bounded-probe.json). One macOS Chromium 151.0.7922.34 process, tiny documents, computed styles only. A sandbox launch failed before observation; the permitted local rerun completed. No font loading, original-source paint, alternate engines, old-version browsers or oracle kills are claimed.

### Root identity distinguishes a viable adjacent form

The document is A→B→A. The outer A alone has a `.type-prose` ancestor. Each A paragraph rule asks for 20px top padding; a locally matched prose paragraph would ask for 30px bottom padding.

| Form | Inner top | Inner bottom | Meaning |
| --- | ---: | ---: | --- |
| Native scoped rules | 20px | 0px | Own A role applies; foreign outer prose does not |
| Reusable A-class ancestor exclusions | 0px | 0px | Reentrant A is lost |
| Distinct `.a1` / `.a2` physical-root exclusions | 20px | 0px | This witness has the intended ownership |
| Reusable theme attributes on prose witness and target | — | 30px | Even marking both compounds by theme identity permits the outer A witness across B |

The last case matters for “just stamp every element” proposals. A repeated theme identifier is not an instance identifier. An ancestor and target can both belong to theme A while belonging to different A root occurrences.

### Ordinary absolute code sizes conceal the registration dependency

The probe obtains real current CSS from `new Typography({baseFontSize:'16px'}).toString({scope:'.theme'})`, then compares it with registration declarations removed. No measured face evidence is supplied, so this is a code-size computation witness, not verified face matching.

| Path | Registered | Registration removed |
| --- | ---: | ---: |
| Body → code | 14.72px | 14.72px |
| Body → code → code | 14.72px | 14.72px |
| Body → sup → code | 11.04px | 11.04px |
| Body → sup → code → code | 11.04px | **10.1568px** |

Replacing the superscript's ten code-size properties with explicit 11.04px captures restores the nested result without registration in this one equal-ratio fixture. That is evidence for the *representation* “absolute source-boundary capture.” It is not an algorithm that can discover each source boundary or its ten face-specific sizes from the current theme-only emitter inputs.

## Scope approaches and their real costs

### 1. A selector compiler with identity per physical root

This is the smallest concrete scope experiment. For a root selector `R` that cannot also match a nested physical root, replace each `:scope` structurally with `R` and apply a zero-specificity subject guard:

```css
R p:where(:not(R [data-typography-scope], R [data-typography-scope] *)) { ... }
```

The guard must precede any pseudo-element. It excludes the nested boundary element itself as well as its descendants. Every repeated physical root receives its own `R`, allowing A→B→A to use one theme's values with different occurrence identities. Reuse among sibling roots is sufficient for that static shape, but requiring unique physical identities is simpler than depending on roots permanently forming an antichain.

Likely implementation details:

- Use the already installed PostCSS and selector parser; do not split comma lists or replace selector strings with regular expressions.
- Preserve nested media/container queries, rule order and declaration order. Transform all `:scope` occurrences, including those inside negative code-owner selectors and `:where(...)`.
- Prefer an instance attribute selector with class-level specificity. Core accepts arbitrary root selectors today; replacing explicit `:scope` with an ID selector would raise specificity. Adapter single-class rules are only a subset of the public surface.
- Keep font-face artifacts outside selector transformation. Registration removal is a separate code-size repair.
- Audit MUI's native options separately. Its `&` selectors belong to native component roots and are emitted by Emotion outside `scopeStyles`.
- Observe isolation with non-inherited geometry and source evidence, rather than relying on inherited font size or color.

**API and volume cost:** `rootProps` and `portalProps` currently reuse a packet. A physical-root identity cannot safely mean only “one provider” or “one theme packet”: a portal can be mounted inside another root that reuses that packet. It needs a fresh occurrence identity in that case. Repeated cards and popup roots can therefore multiply emitted rule bodies or selector lists. Sharing declarations in comma lists reduces duplicate bodies but still grows selector bytes and complicates updates/removal; it is not zero-cost deduplication. Existing responsive snapshots and adapters already have a reported CSS-volume problem. Do not adopt this design solely because one short witness passes.

**SSR:** explicit caller-supplied stable occurrence keys permit complete CSS at server render with no DOM measurement. Random IDs, process-global counters and late mutation are poor defaults for streaming/concurrent SSR and hydration. A framework helper could allocate stable mount keys, but the core should remain framework-independent. Retain ordinary reusable typography settings; separate theme values from mount identity rather than requiring users to recreate every control setting for every card.

**Limit:** this is not a generic `@scope` polyfill. Native proximity ranking against other scoped/unscoped author rules does not follow from a fixed selector rewrite. The current library's disjoint marked scopes avoid many internal ties, but arbitrary author styles need a stated override contract and separate witnesses. No transparent all-CSS equivalence is established.

### 2. Compile ownership into the rendered tree

An SSR/build renderer can assign every element to the nearest physical root and emit local source/context metadata. A runtime pass can do the same after mutation. An owner identifier on the target alone is insufficient if the selector's ancestor witness remains unowned; theme-level identifiers on every compound also fail the A→B→A probe. Correct occurrence-based witness constraints, or pre-resolved local role/context attributes on the target, are necessary.

[Vue's scoped-style compiler](https://vuejs.org/api/sfc-css-features.html#scoped-css) and [Svelte's scoped styles](https://svelte.dev/docs/svelte/scoped-styles) are proven examples of transforming CSS *and* markup. Their contracts differ from this library's: Vue documents recursion and child-root caveats; Svelte manages component classes/specificity. Neither is evidence that a stylesheet-only theme emitter can know ownership inside arbitrary third-party output, slots, raw HTML or future portals.

This form can also carry absolute relative-code captures, making it a useful joint research path. Its cost is renderer participation. A React transform cannot silently cover raw CSS consumers or DOM created by another framework. Runtime stamping adds first-paint, mutation, reparenting, overlapping-owner, cleanup and portal lifetimes. A post-hydration observation cannot certify the promised server-rendered first paint.

### 3. One structural stylesheet with locally established context variables

This is the most promising path for retaining reusable theme packets without per-root rule duplication. It requires a redesign, not a serializer pass.

All themes would share structural declarations. Roots publish values and reset inherited context. A local `.type-prose`, code root, source role or native component establishes its own context within that system. Descendant declarations consume the nearest local context; an outer `.type-prose p` selector must never be allowed to choose whether an inner declaration applies.

Plausible examples include an inherited prose-gap channel, code-block size/leading channels and source-role tables reset at marked roots. Root-only value changes could then remain cheap across many card roots and portals.

The unresolved part is **inactive declarations and precedence**. A plain paragraph outside local prose must retain its native/author margin behavior. A universal paragraph declaration with an invalid token resets a property rather than exposing the native declaration; the prior review already rejects that mechanism. Family, display, overflow and trim participation also cannot all be represented by multiplying a numeric flag. Source/native overrides, merged code roots and explicit zero margins need deliberate channels. Cascade layers may help a designed integration but can also give unlayered host styles priority over normalization.

The next spike should resolve those concrete cases before attempting the full rule catalog. No evidence here shows that a finite flag vocabulary preserves the whole current composition grammar. Keep this hypothesis available because it could avoid the root-instance API and CSS-volume cost, and because portability precedes optimization without making needless per-root duplication a product goal.

### 4. Shadow DOM, depth unrolling and fallback approximations

Shadow DOM changes DOM boundaries, host styles, slots and portals. It is an explicit integration architecture, not an invisible replacement. Unrolling selectors to a fixed nesting depth can pass the current finite histories while rejecting deeper legal trees; it would narrow the contract. Dropping scope, accepting double normalization, or using approximate old-browser geometry does not satisfy the requested portability work.

## Removing registered code lengths

Most current code-size publication is already portable arithmetic. `codeSourceStyle` publishes ten physical pixel values plus dimensionless exact source/code ratios. `resizedCodeSourceStyle` publishes requested pixels multiplied by an inherited numeric ratio. Those values can be inherited without a registration because no descendant-relative length remains.

The exception is `createCodeStyles`'s `sub`/`sup` rule:

```css
--type-code-normal-size: calc(1em * var(--type-sub-code-normal-ratio));
```

Registration computes this at the reduced source. Without it, `1em` is still a token when inherited; the next code's font-size interprets it against a parent that may already have undergone substitution. The bounded witness rejects simple registration deletion.

Candidate paths, ordered by what is known:

1. **Absolute publication at every actual source/reduction boundary.** This is sufficient in the bounded equal-ratio fixture. A renderer/compiler supplied with the role tree and compiler-owned 75% reductions can calculate each variant and publish pixels. Exact source/body/heading/native weight and real-italic data must remain available. The current theme-only stylesheet emitter has no future tree, so this needs a genuine integration design.
2. **Refactor relative behavior around native font-size inheritance.** First code substitution followed by nested `font-size:inherit` handles a simple repeated tag. It does not by itself handle reductions on either side, emphasis/native source changes inside code, or merged roots. Investigate only as a finite state/context redesign and challenge all operation orders. No successful general solution is claimed here.
3. **Pre-expand reduced-size tables/selectors.** The existing oracle grammar uses 75% reductions to depth three, so it is easy to produce a misleading finite success. A public maximum depth or forced source-size annotations would be a contract/API change. Do not ship a hidden depth cap.
4. **Runtime computed-size capture.** Can obtain actual source pixels, but changes CSS-only/SSR participation and creates observation/update ordering. Optional collaborators remain optional; they cannot make normal generation correct only after mount.

Do not replace relative captures with a same-element `--x:calc(var(--x)*.75)` recurrence: that is a custom-property cycle. `inherits:false`, a unitless `@property`, or a registration with universal syntax does not preserve the current inherited-length job. Nor can `rem` stand in for the nearest source role. Preserve the independent block path: `pre` owns block size and leading while nested managed roles inherit them; explicit weight/slant remain available.

## Remaining units and selector dependencies

`control-layout.ts#createControlLabelStyle` uses `1cap` and `1lh`; Radix's inherited-size block in `typography.ts` uses `1lh`. Explicit reference-size/role-leading tokens can replace known authored values, but the label's actual selected-face cap and browser baseline facts are separate inputs. See [portable text geometry](portable-text-geometry.md); do not substitute the reference cap for the selected physical cap or claim that these unit rewrites solve trimming.

The focus emitter's `:has(input:focus-visible)` misses Firefox 113. Removing `@scope` leaves that dependency active. `:focus-within` includes more focus kinds and descendants and does not establish nearest same-scope ownership. Two explicit alternatives deserve a small receiving spike: an adjacent dedicated focus carrier in frame markup, or an opt-in observer that tracks the true frame using focus-visible state and scope ownership. The former changes markup/positioning responsibilities; the latter changes lifecycle/SSR participation. Existing frame geometry, source text/caret, nearest owner and unframed fallback laws remain fixed. Native MUI's `&:has(> .type-control-label)` also needs inventory against its own floor; it is not the core Firefox 113 dependency.

## Laws and the next oracle design

Existing adopted requirements come from the scope, native-code, apparent-size and focus decisions already recorded in [scope evidence](../../evidence/scope-20261123/README.md), [code evidence](../../evidence/code-cascade-20261123/README.md), [inline-code evidence](../../evidence/inline-code-balance-20261121/README.md) and [focus evidence](../../evidence/focus-frame-20261124/README.md). The current TODO/research assignment explicitly requires reentrant themes; the older review's question about that intent is no longer a reason to ban A→B→A.

Preserve these independently:

- Receiving roots and portals retain their own source role, profile and semantic spacing under parent/child updates and stylesheet reversal; nested geometry equals standalone geometry.
- Raw CSS sizes remain physical. Library helpers/native size requests provide reference sizing. Current apparent normalization and missing-evidence semantics stay unchanged.
- Inline code targets 92% of its exact source role's actual lowercase height once, including weight/slant, native roles and nesting; authored surrounding leading stays fixed.
- Code blocks retain independently authored size/leading, long-line scrolling and explicit weight/slant through native wrappers and merged roots.
- Focus paint belongs to the visible nearest same-scope frame while frame, editor and source geometry stay in place.

Proposed strengthening histories and faults, **not implemented or claimed as new GREEN**:

| History dimension | Distinguishing observation/fault |
| --- | --- |
| A→B→A, A→A, A→B→C→A; same packet reused | Non-inherited padding/margins; reject shared-class exclusions and theme-ID stamping |
| Outer prose/flow/code context present, inner local context absent/present | Reject inherited values that allow a foreign structural selector to activate |
| Marked paragraph/code/pre root itself | Boundary subject stays excluded from outer decorations |
| Both stylesheet orders; parent-only, child-only, reset and responsive updates | Reject stale owner/value catalogs and accidental order dependence |
| Portal outside, inside foreign root, inside a root from the same packet | Reject provider-level identity reused as physical-root identity |
| All current five-host paths; real native MUI output | Reject a compiler that fixes semantic CSS but leaves Emotion labels/roles leaking |
| Sup/sub before/after two code substitutions; depth one/three and a deeper neighbor | Reject registration deletion and hidden finite-depth patches |
| Strong/em/native weights before/after reduction and code; merged/inverse wrappers | Reject inherit-only code fixes and wrong source-role capture |
| Block root/native roles, explicit sizes, weights and real italic | Reject body normalization entering code-owned content or inline reduction entering blocks |
| Keyboard focus/blur, nested/foreign/unframed editor | Reject `:focus-within`/first-ancestor replacements that lose frame ownership |
| SSR first paint, hydration, insertion/reparent/removal if an owner pass exists | Reject a result that becomes correct only after a later ownership pass |

Use a pure plan model assigning nearest **physical root**, local role and ordered source/reduction operations. Theme identity and root occurrence must be separate model fields; A→B→A is their distinguishing continuation. Read independent exact outline/source inputs for physical advance and code targets, not generated CSS. Keep direct receiving geometry/paint separate from CSS parsing and source evidence status. First paint, each update and teardown/remount are distinct checkpoints when lifecycle state exists.

Retain the current generated grammars and their budgets. Add constructed histories for the new states rather than changing limits to make a rewrite pass. A nearby invalid case is an unmarked foreign “root”: the contract does not infer a boundary that the caller omitted. Invalid IDs and incomplete custom evidence need separate API rejection/unverified histories, not silent filtering. A compiler-based implementation should additionally preserve old/new common fault rejection and reject the original mechanism through the registered receiving law; the tiny probes above are adjacent-form evidence only.

The installed oracle design guidance, glossary and checklist were read. This dossier creates no oracle and makes no audit/bug-class-closure claim. A later oracle change should retain authority, independent model, generated-history reconstruction/ablation/range/exclusion, observed production path, calibration, fixed/random replay, reach and cleanup evidence. A shared-context redesign also triggers design-grammar review because it changes/simplifies the model; changing implementation is not permission to rewrite expected results from its output.

## Recommended next experiments and handoff

1. **First, a small common-structure/context spike.** One root value packet, local prose, plain paragraph, inline code, block code and a native text override. Exercise A→B→A plus absent local prose and foreign code ancestry in both stylesheet orders. Require native/author paragraph behavior to survive when prose is absent. Explicitly reject the old invalid-token/cascade designs. If this works, it offers reusable settings and root-independent rule volume; record exactly which declarations/contexts remain unresolved before extending it.
2. **Keep a root-instance compiler as the concrete comparison.** Transform actual emitted selectors with the existing parser in scratch, using separate stable physical-root keys. Compare the same witnesses, pseudo-elements and embedded negative selectors; include a same-packet portal mounted inside a root. Report CSS bytes/selectors for one theme with 1/10/100 roots and responsive snapshots as a design cost, without starting an optimization campaign. Do not adopt the API based only on semantic success.
3. **Independently resolve relative-code capture.** Supply a bounded tree compiler with explicit source roles and 75% reductions; publish all ten absolute variants and run existing operation-order witnesses, including real italic and a non-default native weight. Compare with an inherit/context design. Success of source-tree annotation would establish that representation, not automatic compatibility of current callers. Keep the original registration-deletion witness as the first negative control.
4. **Then choose the integration and extend receiving.** Make source/owner information available at SSR first paint; strengthen existing code/scope/focus receiving before changing production. Run the unchanged/strengthened properties on old/new implementations as appropriate, retain targeted source faults, and only then receive supported oldest engines and actual products/OSes. The present Chromium probe cannot certify a browser floor.

The genuine product decisions are whether normal usage may gain an SSR/build renderer requirement, whether physical-root keys/per-mount CSS are an acceptable portable mode, and how a dedicated focus carrier would enter headless markup. A runtime ownership requirement would change the existing CSS-only promise and needs an explicit law delta. Reentrance, once-only code normalization, current sizing/leading and existing frame behavior are requirements to preserve, not decisions to reopen.

Routine engineering choices include using the existing AST parsers, keeping theme values separate from mount identity, preserving query/source order and public entry points, and testing marked root subjects. No new dependency or browser-floor increase is needed to decide those choices. No production implementation is recommended until the common-structure and absolute-capture spikes establish a form that satisfies the existing laws.
