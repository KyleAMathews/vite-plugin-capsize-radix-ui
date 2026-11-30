# Actual MUI layer handoff and a small native bridge

Research only, November 24, 2026. No repository, product API, configuration, oracle, law or fullrun99196 change. This follows [the shared-context receiver experiment](shared-context-receiver-research.md).

**The hybrid is the strongest next candidate:** keep shared semantic receivers layered and exclude `.MuiTypography-root`; retain a small unlayered native bridge for structurally local native composition. It matched the controlled scoped reference on all19 recorded elements, including the previous14, real native `sx`0/5 requests, caller priority, native heading20px and raw physical23px. It does not need a MUI provider or theme-option change. This is finite adjacent-form evidence, not whole-adapter compatibility.

MUI9.5.0 also has real supported layer controls. `StyledEngineProvider enableCssLayer` makes the native CSS lower-layerable without manually rewriting framework CSS. However, making the typography receiver layered changes its relationship with unlayered caller styles. `modularCssLayers` additionally changes the shape of resolved `sx`, which the current adapter's margin translator does not handle.

## Retained evidence

- [SSR/DOM probe](probes/shared-context/mui-shared-context-layer-probe.cjs)
- [Exact values/configurations/differences](probes/shared-context/mui-shared-context-layer-probe.json)
- [Installed-source identities, matching lines and resolved sx shapes](probes/shared-context/mui-layer-installed-source.json)
- Six `mui-context-*.html` files beside this note retain actual per-configuration SSR output and controlled receiving CSS.

One Chromium151.0.7922.34/macOS process received six small SSR documents. Actual installed MUI9.5.0 and React18.3.1 rendered the elements and styles. No full browser campaign or external App build was run.

Unlike the first experiment, this one does not hand-author the explicit native margin custom properties. It imports the **existing production** `createMuiThemeOptions(new Typography()).options.components.MuiTypography.styleOverrides.root` callback through a scratch in-memory build, and supplies that unchanged callback to actual `createTheme`/`ThemeProvider`. Thus real `theme.unstable_sx` and the current `marginRequests` path produce `--type-margin-end` for the actual `sx` props. The rest of the current typography adapter's native composition styles are deliberately not included: including those original repairs would hide whether the candidate receiver works.

The composition geometry remains controlled: A gap20px, B gap7px and a separate2px profile offset. Native role and physical size observations come from real MUI `variant="h6"` and `sx={{fontSize:'23px'}}`. This is not receiving of the library's actual apparent-size normalization, font evidence, profile trimming or paint.

## Installed supported configuration

The installed public declarations expose:

```ts
createTheme({ modularCssLayers: true })
createTheme({ modularCssLayers: '@layer base, mui, receivers;' })
<StyledEngineProvider enableCssLayer>{children}</StyledEngineProvider>
```

`ThemeOptions.modularCssLayers` is `boolean | string`. `StyledEngineProviderProps.enableCssLayer` is a boolean. These are distinct controls: a returned ThemeOptions object alone does not configure Emotion's provider/cache.

The [public MUI CSS-layers documentation](https://mui.com/material-ui/customization/css-layers/) describes enabling the engine's single `mui` layer first, then optionally enabling modular layers. It also warns that modular layering can change existing customization precedence. Installed-source observations agree with that distinction:

- `StyledEngineProvider enableCssLayer` wraps generated Emotion styles in `@layer mui` and uses a distinct `mui` cache key, avoiding collisions with unlayered `css` class names.
- `modularCssLayers:true` divides generated styles into components/theme/custom/sx groups. With the engine wrapper, these become `mui.components`, `mui.theme`, etc.
- A string layer order replaces the standalone `mui` name with the modular sublayer sequence.
- `useLayerOrder` emits the declaration during SSR and manages a head declaration on the client. It skips establishing a new order when an upper MUI theme exists; independently nested provider/order configurations need receiving.

The minimal supported provider form tested for a single native layer was:

```tsx
<StyledEngineProvider enableCssLayer>
  <ThemeProvider theme={createTheme(existingOptions)}>
    {children}
  </ThemeProvider>
</StyledEngineProvider>
```

The controlled shared CSS declared `@layer hostBase,mui,receivers;`. No framework CSS string wrapping was performed in this follow-up. This works through the actual installed provider. It still requires application/provider participation, and enabling it silently would be a default/integration change.

`modularCssLayers:true` without the engine wrapper was inspected diagnostically too. It emits bare `@layer components`, `@layer theme`, and `@layer sx`, while the default order declaration refers to `mui.*`. This is not the documented complete setup and is not a recommended shortcut for avoiding the engine provider. The accepted string option with bare layer names was also probed, with the same margin-translation limitation below.

## Native sx distinction

The installed resolver returns:

```js
createTheme().unstable_sx({mb:0})
// {marginBottom:'0px'}
createTheme({modularCssLayers:true}).unstable_sx({mb:0})
// {'@layer sx':{marginBottom:'0px'}}
```

The current `marginRequests` recognizes ordinary margin declarations and media wrappers, not an `@layer sx` wrapper. Consequently the existing unchanged callback does not publish the explicit margin request under modular mode. The shared receiver falls back to the ordinary prose gap: native zero/five margins become22px rather than2px/7px. MUI's own `sx` CSS is present; the missing information is in this adapter handoff. This is not evidence of a MUI defect.

Supporting modular mode would require an explicit adapter treatment of the resolver's layered output. It must retain ordered arrays, shorthand/logical margins, responsive requests, callbacks, explicit zero and the separate profile contribution. Do not “fix” this by dropping those existing grammar axes or accepting the theme gap as the expected result.

The single `enableCssLayer` provider, with modular mode omitted, preserves the current resolver shape and the production margin callback in the tested zero/five histories.

## Results

| Configuration | Default/zero/five native margins | Outside caller | Active low-specificity caller | Strong active caller | Native heading/raw size |
| --- | --- | ---: | ---: | ---: | --- |
| Scoped reference, default MUI |22/2/7px|19px|22px|19px|20/23px|
| `enableCssLayer`, no modular mode |22/2/7px|19px|**19px**|19px|20/23px|
| `enableCssLayer` + modular mode |22/**22/22px**|19px|**19px**|19px|20/23px|
| Modular option/string alone, diagnostic setup |22/**22/22px**|19px|**19px**|19px|20/23px|
| Default MUI + layered semantic receiver + local unlayered native bridge |22/2/7px|19px|22px|19px|20/23px|

The original14 targets also retain outside-prose UA16px, authored17px/padding7px, B-local9px, A→B→A plain17px/local22px and marked-root exclusion under the hybrid. There were no recorded differences between the hybrid and the controlled scoped reference across margin, padding, font size and explicit-margin channel at the19 elements.

### Why provider layering is not transparent

The caller rule `.caller.MuiTypography-root{margin-block-end:19px}` is unlayered. Outside managed prose it wins in the reference and provider-layer form. Inside managed prose, the reference's more specific scoped receiver wins22px; a named-layer receiver loses to the unlayered caller regardless of specificity and yields19px. An ID-strength caller wins19px in both forms. Thus enabling layers preserves the caller's general ability to override, but it changes an existing priority distinction. Do not claim exact default-semantic preservation merely because unlayered caller priority is convenient.

## Hybrid mechanism

The semantic shared receiver excludes native MUI text:

```css
@layer receivers {
  [data-typography-scope]
  p:where(:not([data-typography-scope]):not(.MuiTypography-root)) { /* shared */ }
}
```

The small native bridge stays unlayered and only applies through an immediately local parent relation:

```css
[data-typography-scope]
.type-prose:where(:not([data-typography-scope]))
> p.MuiTypography-root:where(:not([data-typography-scope])) {
  margin-block-end:calc(var(--type-margin-end,var(--ctx-gap)) + 2px);
  padding-block-start:var(--ctx-pad);
}
```

The2px and padding are the controlled probe values, not production formulas. An implementation would retain the existing profile channels and geometry.

This bridge does not need to synthesize native defaults or perform an inactive unlayered `revert-layer`. Outside a local direct-child prose relationship, it does not match: the native Emotion default/sx/caller declarations keep their ordinary cascade. The direct-child relation cannot jump across a foreign marked root. Excluding a marked parent prevents treating a root that itself has `.type-prose` as a descendant prose container; excluding a marked subject prevents decorating a nested paragraph root. The generic inherited context is still reset at every marked root.

Actual native margin defaults remain MUI's job, native explicit requests remain the current callback's job, and the bridge contributes the managed relationship. This is materially different from raising the specificity of an always-matching native rule with hard-coded0px fallback.

## Limits and next step

The hybrid's success concerns this bounded direct-child paragraph grammar. It is not a generic scope replacement or a full MUI adapter rewrite. Current code also has flow/native stacks, terminal cleanup, list/quote/definition interiors, paragraph-indent mode, native `div`/heading/code/pre carriers, inverse and merged roots, explicit weight/slant, native labels, controls and portals. A positive ancestor selector that reintroduces a foreign context would undo the gain. Source/code ownership and relative sub/sup code capture remain separate unsolved tasks.

The fixture uses static actual MUI rendering and context classes, not multiple changing native providers. It does not cover hydration, React portal movement, nested provider theme/order changes or dynamic Emotion insertion. Generic semantic receivers' interaction with arbitrary unlayered authored semantic rules is also still limited by the original layer counterexample; the native bridge does not repair that automatically. All browser floors and existing laws remain unchanged, and no50× byte reduction is claimed.

Recommended next experiment: keep MUI's default unlayered engine and the existing explicit-request callback; expand the tiny native bridge to the **existing structurally local composition relationships**, with marked parent/subject controls. First challenge local flow/Stack, terminal explicit zero, native role carried by `div`, a foreign-root placement and a merged code root. Use the actual adapter role inputs and existing receiving law/model rather than promoting the controlled2px fixture to an oracle. Preserve the provider-layer configurations as optional integration research; do not silently impose them to simplify the emitter.
