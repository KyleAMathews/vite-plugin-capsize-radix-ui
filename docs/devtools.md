# Live typography devtools

The optional `typography-next-devtools` package provides a controlled React panel.
It bundles Radix controls and their styles, so applications using Base UI, MUI,
shadcn or plain CSS do not install Radix to use the editor. React and React DOM
remain peers and use the application's existing instances (React18.2+ or19).

Install the standalone tarball linked in the current preview release as a dev
dependency. Import both the component and its stylesheet below; the stylesheet
contains vendor and panel rules, scoped to the editor and its portalled menus.
The current experimental stylesheet requires CSS `@scope` support.

The existing `vite-plugin-capsize-radix/typography/devtools` and
`vite-plugin-capsize-radix/typography/devtools.css` imports also ship these same
bundles. Existing users can keep those paths and remove a Radix dependency
added solely for DevTools. The original plugin and Radix adapter still use
Radix in applications that choose that integration.

```tsx
import { useState } from "react"
import {
  TypographyDevtools,
  type TypographySettings,
} from "typography-next-devtools"
import "typography-next-devtools/styles.css"

const presets = [
  { id: "workday", title: "Workday", body: "Inter", heading: "Inter" },
  { id: "field", title: "Field notes", body: "Work Sans", heading: "Fraunces" },
]
const defaults: TypographySettings = {
  preset: presets[0],
  body: "Inter",
  heading: "Inter",
  size: 16,
  ratio: 2,
  leading: "normal",
  headingLeading: 1.1,
  profile: "regular",
  coverage: "basic-latin",
  customSamples: "",
}

function Editor({ theme, ready, diagnostics }) {
  const [value, onChange] = useState(defaults)
  // Compile value into the host's TypographyConfig and measure/load fonts there.
  // Pass the latest compiled theme back, setting ready=false while it is stale.
  return (
    <TypographyDevtools
      value={value}
      onChange={onChange}
      defaultValue={defaults}
      presets={presets}
      fonts={["Inter", "Work Sans", "Fraunces"]}
      theme={theme}
      ready={ready}
    >
      {diagnostics}
    </TypographyDevtools>
  )
}
```

`TypographySettings` is an editor view model, not a replacement for
`TypographyConfig`. The host maps `size` to `baseFontSize`, `ratio` to
`scaleRatio`, `leading`/`headingLeading` to the corresponding line-height
settings, and body/heading strings to font-family arrays. The host also owns
context recipes, asset loading, exact-face evidence, integration compilation,
diagnostic inspection and export actions. The demo demonstrates that handoff.

Mount the panel outside generated application typography scopes. Its stylesheet
provides fixed editor typography and styles its portalled menus separately.
The host chooses placement, dimensions, scrolling and visibility with
`className`; the demo keeps its existing sticky sidebar and mobile layout.
Generated IDs permit multiple panels. Supply `idPrefix` only when the host needs
stable explicit IDs, and keep it unique across mounted panels.

The initial editor's presets supply font-pair defaults only. Selecting a preset
replaces a font still equal to its previous preset default and retains a font
that differs. An override that becomes the selected preset's default follows
that default on a subsequent selection. Other controls remain unchanged.
Preset IDs must be unique and the list must contain the selected preset. Font
choices should include the current values and preset fonts. Richer preset
recipes and additional composition controls are later extensions.

The host can update `value` externally. Reset emits `defaultValue` and does not
submit a containing form. Controls use the compiled explicit line heights. Default numeric and Inter-reference
leading compile synchronously without DOM measurement, including during SSR.
Unavailable host themes display an em dash. Switching from Inter reference to
custom uses the compiled ratio so that line height is retained.
No setting is enlarged to hide overlap warnings.

## Evidence and limits

See `docs/evidence/devtools-20261123/README.md` for exact source hashes, independent
reviews, registered oracle reports and browser receiving evidence. The state
helper has a full generated mutation audit. Panel markup uses three laws with
selected original review faults; this is not a full panel mutation audit.
Real client receiving checks cover independent panels, labels, native carets,
fixed editor styles, measured transitions, forms and diagram CSS variables.
Bundled-package evidence is recorded in `docs/evidence/devtools-package-20261123/README.md`.
Cross-OS, broader component versions, high-frequency controlled edits and full
registered client-style receiving remain separate work.

App layouts can consume the [shared spacing and prose tokens](spacing-tokens.md).
Recreate the adapter output from the edited configuration so tokens and text
geometry update together. `density` affects layout spacing; prose gap follows
normalized body font size and `blockMarginBottom`. The panel's paragraph hint
points to `--type-margin-end`, the variable that changes the space after one
element while the engine keeps its offsets exact (see
[author spacing](spacing-tokens.md#author-spacing)).

## Responsive and paragraph controls

The panel edits optional `paragraphSeparation` and `responsive` settings using
the engine's public recipe types. Forward both unchanged into `TypographyConfig`
when compiling. Enabling responsiveness starts with the current body size and
ratio, so it does not silently change typography. Choose browser width or a
named outer container, then edit minimum pixel widths, body sizes and heading
scale ratios. Add/remove breakpoint actions preserve the other authored patches.
Base controls describe the smallest layout. The panel follows the app's actual
viewport/container; it does not simulate a separate device width.

Paragraph mode chooses gap or first-line indent. Indent controls express amounts
in reference body sizes and replace only the default gap between consecutive
paragraphs. Theme selection retains recipe edits; Reset restores the host's
`defaultValue`. See [the recipe guide](responsive-recipes.md) for SSR examples,
container wrappers and composition limits.

Prepared ordinary fonts are constructor measurement metadata, not another theme
setting. Keep authored names in controls and pass portable `preparedSources`
with original outline anchors when constructing the theme. The demo's separate
CSS/prepared comparison changes this metadata while retaining settings; the
fixed sidebar keeps its own styles.
