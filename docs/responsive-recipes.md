# Responsive typography and paragraph separation

A theme can compile a mobile-first schedule entirely during SSR. Minimum widths
are CSS pixels; each eligible patch builds on the previous one. Fonts, roles,
line heights and spacing resolve together. No client font measurement or window
size is required to generate the CSS.

```ts
import Typography, { bodySize } from "vite-plugin-capsize-radix/typography"

const theme = new Typography({
  baseFontSize: "16px",
  baseLineHeight: 1.45,
  headerLineHeight: 1.1,
  scaleRatio: 2,
  paragraphSeparation: { mode: "indent", indent: bodySize(1.5) },
  responsive: {
    breakpoints: [
      { minWidth: 640, options: { baseFontSize: "18px" } },
      { minWidth: 960, options: { scaleRatio: 2.25 } },
    ],
  },
})

const css = theme.toString()
const desktop = theme.atWidth(1024) // body18px, ratio2.25
```

The base theme applies below640px;640px is included in the first patch. At960px,
body size remains18px. Patches are sorted by minimum width. Equal thresholds
retain author order, so the last authored value for a field wins. Omitted or
undefined values preserve earlier authored values. Dependent defaults are
resolved after merging: an omitted code-block size remains85%of the selected
body size; an explicit code-block size stays explicit. `atWidth()` returns a new
scalar theme with the same supplied font/source evidence. Helpers on the
original instance, including `rhythm()` and `scale()`, describe the base state.

`toJSON()` also describes the base scalar stylesheet. Its only nested at-rule
keys are engine-conditional rules such as `@supports (-moz-appearance: none)`;
it holds no width queries. Use `toString()`, `createStyles()` or an adapter
factory for the complete query schedule. Native
MUI and shadcn output participates in the same schedule, including MUI Stack
spacing and native control roles, and Tailwind utilities consuming `--spacing`.
MUI's scalar theme metadata still describes the base theme; responsive CSS
controls the rendered result. Use native spacing APIs inside a marked scope.

Named contexts inherit the shared authored recipe. A context can replace its
`responsive` schedule explicitly, including an empty schedule, before its own
dependent defaults resolve. A patch contains scalar `TypographyOptions`; it
cannot recursively define contexts or another responsive schedule.

## Named containers

Add `container` to query a named outer container instead of the viewport:

```ts
responsive: {
  container: "article",
  breakpoints: [
    { minWidth: 640, options: { baseFontSize: "18px" } },
  ],
}
```

```html
<div style="container-type: inline-size; container-name: article">
  <section class="typography" data-typography-scope>…</section>
</div>
```

The container wraps the theme root. A container cannot query its own dimensions
to restyle itself. The library accepts simple CSS identifiers and rejects
reserved names. Portals need their own appropriately sized named-container
ancestor; a portal outside the source container does not inherit its width.
Viewport schedules follow the browser width, including portalled content.

All query branches retain scope boundaries. Supplied custom Inter-reference
measurements must cover every requested size in every branch; adapter output
remains unverified when any branch is missing measurements. The ordinary
bundled Inter reference is deterministic and needs no browser measurements.

## Paragraphs

Omitting `paragraphSeparation` preserves gap mode. `blockMarginBottom` remains
the structural block gap, in normalized body-size units.

```ts
paragraphSeparation: { mode: "gap" }
paragraphSeparation: { mode: "indent" } // one reference body size
paragraphSeparation: { mode: "indent", indent: bodySize(1.5) }
```

Indent mode indents the first line only when a paragraph immediately follows
another paragraph in the same flow parent inside `.typography`. It removes that boundary's implicit gap.
Opening paragraphs and paragraphs after headings, lists or quotes remain flush;
structural block gaps remain. Explicit native Radix/MUI margins, including zero,
still take priority on their authored edge. Profile compensation remains intact.
The mode is exclusive: gap mode has no indent amount. A responsive patch can
switch either way between the modes.

Nested list paragraphs retain their existing half-block gap in gap mode and
lose it in indent mode. Interior quote/definition paragraphs retain each host's
existing gap defaults. Nested native composition still has separate legacy
coverage limits; this feature does not certify arbitrary mixed bare-list trees.
For MUI SSR, extract critical Emotion styles into the document head, as in the
normal Emotion SSR setup; embedded style elements between paragraphs interrupt
literal CSS sibling adjacency and can affect existing terminal-child rules too.

`bodySize`, `rhythm` and `roleSize` amounts resolve from the selected context's
reference body size for this body-paragraph recipe; `px` stays fixed. Physical
font ems and vertical-profile bounds do not change the authored indent.

Every core/adapter stylesheet emits:

| Token                     | Meaning                                                 |
| ------------------------- | ------------------------------------------------------- |
| `--type-paragraph-gap`    | Default continuing-paragraph gap; zero in indent mode   |
| `--type-paragraph-indent` | Reference indent; zero in gap mode                      |
| `--type-block-gap`        | Structural block spacing, independent of paragraph mode |

Prose inside `.typography` already applies these relationships. Do not add a
stack gap to its parents. App CSS can use the public tokens for its own composition.

The DevTools panel exposes paragraph mode, indent amount, query target,
container name and breakpoint body size/scale ratio. Hosts forward the optional
`paragraphSeparation` and `responsive` fields from `TypographySettings` into
`TypographyConfig`. Other authored breakpoint options survive these edits.
