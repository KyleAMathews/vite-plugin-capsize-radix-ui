# Shared structural receivers with explicit cascade fallback

Research only, November 24, 2026. One materially different candidate was tested: one theme-independent structural receiver set, inherited local context switches reset at every `data-typography-scope`, and **valid whole-property `revert-layer` fallbacks**. No repository source, oracle, configuration or law changed. The full-run99196 artifacts were not touched.

The candidate preserves the small semantic composition fixture, including A→B→A, but **is not a drop-in replacement for the current mixed-host cascade**. A named receiver layer loses normal margins to real unlayered MUI Emotion CSS. Moving the receivers unlayered fixes that conflict but loses outside-prose authored defaults when `revert-layer` rolls back the author declarations. An explicitly changed host-layer premise makes the finite fixture agree with the scoped reference. That identifies the integration obligation rather than closing it.

## Evidence and boundary

- [Probe source](probes/shared-context/shared-context-receiver-probe.cjs)
- [Exact observations](probes/shared-context/shared-context-receiver-probe.json)
- [Actual MUI SSR sample](probes/shared-context/shared-context-mui-native-sample.html)
- Existing repository dossier: `/Users/kyle.mathews/programs/typography-next/docs/research/future-work-20261124/portable-scope-and-code.md`
- Rejected prior designs: `/Users/kyle.mathews/programs/typography-next/docs/evidence/css-compat-20261123/review-portability-design.md`

Execution used one local Chromium151.0.7922.34 process on macOS, four tiny documents plus the two retained old negative-design pairs. There was no external app build or full receiving suite. Real MUI9.5.0/React18.3.1 SSR supplied the native class/declaration output. The composition styles and 2px profile offset were controlled, deliberately simple declarations. The probe does not call the actual typography adapter or establish font geometry, paint, native editor, portal lifecycle, or old-browser behavior.

The native MUI explicit `sx` requests are real SSR output (`margin-bottom:0px` and `5px`). The fixture additionally supplies `--request-end` on those elements to stand in for the existing adapter's explicit-margin channel. It does **not** claim that unmodified naked MUI automatically supplies that channel. The current adapter already translates native margin requests into `--type-margin-*` values and adds per-node profile offsets in managed composition; this probe investigates how a shared receiver could consume equivalent inputs.

## Candidate

Theme rules contain values only:

```css
.theme-a { --theme-gap:20px; --theme-pad:30px }
.theme-b { --theme-gap:7px; --theme-pad:14px }
```

The shared receiver rules are emitted once, independently of theme classes and physical root count:

```css
@layer hostBase, receivers;
@layer receivers {
  [data-typography-scope] {
    --ctx-prose-on: ;
    --ctx-prose-off: initial;
    --ctx-gap: initial;
    --ctx-pad: initial;
  }
  [data-typography-scope] .type-prose:where(:not([data-typography-scope])) {
    --ctx-prose-on: initial;
    --ctx-prose-off: ;
    --ctx-gap: var(--theme-gap);
    --ctx-pad: var(--theme-pad);
  }
  [data-typography-scope] p:where(:not([data-typography-scope])) {
    margin-block-end:
      var(--ctx-prose-on,
        calc(var(--request-end,var(--ctx-gap)) + var(--profile-after,2px)))
      var(--ctx-prose-off,revert-layer);
    padding-block-start:
      var(--ctx-prose-on,var(--ctx-pad))
      var(--ctx-prose-off,revert-layer);
  }
}
```

An empty custom property substitutes no tokens. A property set to `initial` supplies the guaranteed-invalid value, causing its **`var()` fallback** to be used. The complementary pair therefore produces exactly one valid receiving value:

- Local prose active: `calc(local explicit request or inherited gap + this node's profile offset)`.
- No local prose: the whole value `revert-layer`.

This differs from the rejected invalid-token design. In neither state is the receiving margin/padding declaration invalid. The inactive property explicitly returns to a lower cascade layer. The other important difference is that there is no themed outer `.a .type-prose p` receiver deciding whether a target is in prose. A local prose element establishes context; a nested marked root resets it; every paragraph uses the same receiver.

The arithmetic stays at the receiving paragraph, so an explicit zero or five-pixel request and a node-specific profile offset can participate there. Publishing the entire expression as `--ctx-margin:calc(var(--request-end,...) + var(--profile-after))` on the prose ancestor would resolve those references on that ancestor and lose this distinction. Only the context's gap/padding values and the switches are inherited here.

The broad `[data-typography-scope] p` match is harmless for ownership only because every matching declaration is common and its context is local/reset. The marked root subject itself is excluded. Reentrant A uses A's inherited values after its own context reset; no unique physical-root key or per-root CSS is involved.

## Observed finite results

All values below are computed `margin-block-end`; the controlled profile contribution is 2px.

| Receiver/cascade placement | Outside authored default | A prose | Explicit zero | B local prose | A→B→A plain/local | Actual MUI default/zero/five |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Scoped reference |17px|22px|2px|9px|17px /22px|22px /2px /7px|
| Named receiver layer, real unlayered MUI |17px|22px|2px|9px|17px /22px|**0px /0px /5px**|
| Unlayered receiver, real unlayered MUI |**16px**|22px|2px|9px|**16px** /22px|22px /2px /7px|
| Named receiver layer; unchanged MUI declarations explicitly moved into lower `hostBase` |17px|22px|2px|9px|17px /22px|22px /2px /7px|

Other useful observations:

- The outside-prose UA paragraph remains16px margin in every form; that alone would miss the authored-default regression.
- Outside-prose authored padding7px survives in the named-layer form but becomes0px with unlayered fallback.
- B has no active outer-A prose context; its own local prose uses padding14px. The reentrant A plain paragraph retains authored padding7px and its local prose uses30px in the named-layer form.
- A marked paragraph root retains authored margin17px/padding7px and receives no outer-prose decoration.
- The changed host-layer form agrees with the scoped reference at all14 recorded elements for both recorded properties. This is a finite agreement under a changed premise, not product compatibility or an oracle GREEN claim.

### Exact MUI counterexample

Real default SSR output contains a normal unlayered rule like:

```css
.css-...-MuiTypography-root { margin:0; /* other native typography */ }
```

Inside active A prose, the receiver computes22px. Nevertheless MUI's unlayered normal declaration wins against a named layer, producing0px. Specificity does not repair this: normal layer order precedes specificity in the cascade. The explicit0/5px native cases similarly lose the separate profile contribution.

The fourth probe does not claim to repair that automatically. It wraps the same generated host declarations in lower `hostBase`, without changing their values. That makes the named receiver effective and allows inactive `revert-layer` to expose native/default declarations. Adoption would require a controlled native-layer handoff and preservation of user overrides, not merely moving a `<style>` element earlier.

### Exact unlayered fallback counterexample

The simple authored rule `.authored-default{margin-block-end:17px;padding-block-start:7px}` applies outside prose. An unlayered high-enough-specificity shared receiver selects the paragraph, sees inactive context and resolves its values to `revert-layer`. That rolls back the unlayered author declarations too. Observations become UA16px margin and0px padding. This is different from the prior computed-invalid mechanism, but it still violates the requested preservation of authored/native defaults.

Explicitly enumerating a native default0px in an unlayered receiver can cover one host default. It cannot generally recover a winning caller declaration that was never encoded into a fallback channel. Raising specificity while hard-coding defaults would add new override losses. That is not a general fix for this counterexample.

## Old counterexamples retained

The same tiny process reran the original invalid-token and complete-catalog pairs to keep their distinction visible:

| Old design | Scoped observation | Rejected design observation |
| --- | ---: | ---: |
| Outer prose rule invalidated at inner root, inner plain7px |7px|0px|
| Full theme catalog but inner root has no local prose |0px|14px|

The new receiver's success on local contexts is therefore not a claim that those old transformations began working. It avoids their selector structure and supplies an actual valid fallback.

## What the result supports for the compact emitter

There is a useful shared representation here: inherited **local context** plus receiving-node arithmetic and valid whole-property fallback. It can keep structural rules constant as themes and physical roots grow. Root packets need only publish values/reset context; responsive changes can eventually update relevant variables rather than repeat the receiver set. This is compatible with SSR and needs no DOM measurement or owner stamping for the tested grammar.

However, the full mixed-host default contract does not follow. The implementation-ready blocker is the host cascade handoff:

1. Identify exactly which native declarations must be lower than the receiver when active, and visible again when inactive.
2. Establish whether each actual integration can supply those declarations in a controlled lower layer while preserving native explicit request channels and caller overrides.
3. If an adapter instead materializes explicit defaults into a shared native receiver, identify the finite contract it covers and the authored declarations it cannot recover. Do not call that generic `revert-layer` equivalence.

The probe does not justify imposing a global layer order on applications. A new host-layer requirement changes an integration premise and must be made explicit before production adoption. Arbitrary unlayered host CSS remains a concrete counterexample to the named-layer candidate as currently emitted.

## Unresolved boundaries

- **Composition grammar:** the fixture models broad prose paragraphs. Current production also distinguishes direct children, flow, terminal paragraphs, list/quote/definition interiors, paragraph indent mode and native stacks. They need separate local context channels or provably local structural relations. A positive descendant selector must not reintroduce foreign ancestor activation.
- **Source/code ownership:** these on/off switches do not solve which source/body/heading/native role owns a merged inline node, or block overrides through native components. Shared source tables and code context must be designed and challenged separately.
- **Relative code capture:** registered em lengths across sub/sup and repeated code remain unsolved. No `@property` removal, source-size change or approximate normalization was tested.
- **Default recovery:** `revert-layer` recovers a layer, not an arbitrary previous declaration. Unlayered native/caller declarations are the exact obstruction above. `!important`, inline styles and native injection order have not been covered.
- **State/request inheritance:** the fixture's explicit margin requests live on receiving nodes. Native wrappers, nested role elements and root resets must prevent request values from being inherited by unrelated descendants.
- **Other properties:** font-family, display, trimming participation, overflow, pseudo-elements and focus ownership need valid fallback values or explicit local role channels. Numeric multiplication alone cannot disable them. `:has()` focus ownership and baseline facts remain separate portability work.
- **Products/floors:** only modern Chromium was executed. No browser floor changed. Layer support alone is insufficient evidence for fallback-after-variable behavior on every declared oldest browser; actual receiving remains required. Actual Safari and other OSes were not exercised.
- **50× target:** no full emitted-CSS byte comparison was performed. The architecture removes per-root structural duplication in this toy fixture, but no production reduction factor is claimed.

## Recommended next bounded experiment

Keep the valid context-switch representation as a candidate and treat **native layer handoff** as the next discriminating question. Use one actual adapter-produced MUI paragraph for each of default, native0, native5px and authored-class outside prose, then one nested A→B→A pair. Observe both active/inactive contexts and profile contribution using the existing laws. Test the host's actual supported layering route rather than wrapping SSR strings as a proof of integration. If that route cannot preserve existing override semantics, retain the exact counterexample and do not start a broad receiver rewrite.

Only after that handoff is established should the experiment add local flow/list/terminal contexts or full native role arithmetic. Keep the full-run99196 checkpoint frozen and avoid adopting a layer-based expected result simply because it is compact.

Relevant public standards: [Cascade layer order](https://www.w3.org/TR/css-cascade-5/#layer-order), [revert-layer](https://www.w3.org/TR/css-cascade-5/#revert-layer), and [custom-property substitution/fallback](https://www.w3.org/TR/css-variables-1/#using-variables). These explain the mechanisms; the existing typography laws decide which results are acceptable.
