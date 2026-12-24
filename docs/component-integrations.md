# Component integrations

The core retains the typography.js-style settings. `baseFontSize: "16px"`
means Inter at 16px as the visual reference. Fonts normalize to that reference;
body and heading line height stay explicit, and exterior profiles reserve room
without changing either size or line height.

## Theme boundaries

Every adapter returns `rootProps`, `portalProps` and `css`. Mount the CSS once,
spread the root props on its wrapper, and spread the portal props on each native
popup root. MUI additionally returns `options` for `createTheme`. Use a distinct
single CSS class identifier for each distinct theme. Recompute the packet when
settings change.

Generated styles use CSS `@scope` and stop before any nested element marked
`data-typography-scope`. This shared marker works across adapters, including a
raw CSS theme inside a component theme. Keep the marker when merging props.
Current CSS `@scope` support is required; older browsers are unverified.

Raw `typography.toString({ scope: ".article-type" })` uses the same boundary.
Mark its wrapper and any portalled copies explicitly:

```html
<article class="article-type" data-typography-scope>...</article>
```

`toJSON()` retains its selector/declaration map, with one level of nesting for
engine-conditional at-rule keys such as `@supports (-moz-appearance: none)`
(see [Scoped styles](typography-engine.md#scoped-styles)). A consumer that
emits that map itself must preserve these boundaries and write each nested key
as its at-rule; the map alone is not isolated.

## Native spacing

A native 16px spacing request becomes one body rhythm. Density scales layout
spacing independently; it does not change type size, line height or rhythm().

| Request      | Native pixels | At a 16px body rhythm |
| ------------ | ------------: | --------------------: |
| Radix space1 |             4 |                   4px |
| Radix space4 |            16 |                  16px |
| Radix space5 |            24 |                  24px |
| Radix space9 |            64 |                  64px |
| MUI spacing1 |             8 |                   8px |
| MUI spacing2 |            16 |                  16px |
| MUI spacing3 |            24 |                  24px |

Each framework retains its native relationships and token numbers. Use matching
physical requests when comparing hosts. `theme.rhythm(.5)` still means half a
normalized body size. Negative margins, zero and fractional MUI spacing work through
the native APIs. Gaps and padding use nonnegative requests. Heading leading,
font choice and exterior profiles do not change the spacing scale.

Explicit vertical margins on native text replace the prose default on that
edge. Zero is an explicit request. Removing the prop restores the default;
terminal cleanup removes only an omitted trailing gap. Profile corrections
remain separate, so changing the protective profile does not add paragraph
space. In native stacks, an authored margin still combines with the stack's
own gap in the normal way.

For example, with a16px body size, a20px body line and a16px prose gap, two single-line body
paragraphs normally have baselines36px apart. Radix `mb="0"` or MUI
`sx={{ mb: 0 }}` on the first paragraph makes that20px. Radix `mb="2"` and
MUI `sx={{ mb: 1 }}` each request8px with this rhythm and density1, making
it28px. An explicit end margin also remains on a terminal paragraph.

MUI Typography uses `sx` for spacing, including numeric values, aliases,
ordered arrays, theme callbacks, responsive requests and finite CSS length
shorthands. `gutterBottom` requests its native gutter; `sx={{ mb: 0 }}` can
remove it. `gutterBottom={false}` means no native gutter request and therefore
retains any applicable prose default. Radix retains its own margin props,
tokens and breakpoint semantics. The adapter supports finite reference-space
lengths here; automatic margins, CSS-wide inheritance values and arbitrary
nested sx selectors are outside this composition contract.

MUI's returned theme options now include a native style callback that uses
the receiving theme's `unstable_sx` resolver. Pass the options directly to
`createTheme`, as below; JSON serialization would discard that callback.
The optional adapter still imports neither React nor a MUI runtime.

## Radix Themes

```tsx
import { Typography } from "vite-plugin-capsize-radix/typography"
import { createRadixThemeOptions } from "vite-plugin-capsize-radix/typography/radix"

const typography = new Typography({ baseLineHeight: 1.25 })
const radix = createRadixThemeOptions(typography, {
  className: "app-type",
  density: 1,
})

if (radix.status === "ready") {
  // Mount the stylesheet once. Replace its text when the theme changes.
  return (
    <>
      <style>{radix.css}</style>
      <Theme {...radix.rootProps}>
        <Flex gap="4" p="2">
          ...
        </Flex>
        <Dialog.Root>
          <Dialog.Trigger>
            <Button>Open</Button>
          </Dialog.Trigger>
          <Dialog.Content {...radix.portalProps}>...</Dialog.Content>
        </Dialog.Root>
      </Theme>
    </>
  )
}
```

Radix recreates its Theme in portals without copying custom classes. Spread
`portalProps` on each portalled Content (Dialog, Select, DropdownMenu, Popover,
etc.). Recompute the adapter after changing settings; open content keeps its
scope while the stylesheet changes. Use distinct CSS class identifiers for
neighboring/nested typography themes. Merge extra classes after spreading these
props. Scope names are single CSS class identifiers.

The lower-level `typography.toString({ adapter: "radix", scope, density })`
continues to work. It now maps `--space-1` through `--space-9` as well as native
type tokens. Import Radix's stylesheet before the generated CSS.

## MUI Material UI

```tsx
import {
  createTheme,
  ThemeProvider,
  Stack,
  Typography as Text,
} from "@mui/material"
import { createMuiThemeOptions } from "vite-plugin-capsize-radix/typography/mui"

const mui = createMuiThemeOptions(typography, {
  className: "app-type",
  density: 1,
})
if (mui.status === "ready") {
  const theme = createTheme(mui.options)
  return (
    <ThemeProvider theme={theme}>
      <style>{mui.css}</style>
      <div {...mui.rootProps}>
        <Stack spacing={2} sx={{ p: 1 }}>
          <Text variant="h1">A different voice.</Text>
          <Text variant="body1">The same foundation.</Text>
        </Stack>
      </div>
    </ThemeProvider>
  )
}
```

The returned CSS covers ordinary HTML and prose at any depth in the scope; native MUI
components receive their geometry through ThemeProvider. Spread `mui.portalProps`
on Dialog and Menu (their root slot), and on other portalled wrappers that
contain typography. Dialog and Menu retain the active body color and label
profile without reaching into nested marked themes. React's theme context
follows portals. Replace both the MUI theme and stylesheet on settings changes,
including while a dialog/menu is open.

Native controls retain their palette colors and label line height as typography
changes at breakpoints. Authored body and heading colors still apply to text
roles; native `color` props and same-element `sx` requests keep priority. Pass
the complete returned options to `createTheme`: responsive role packets contain
the CSS declarations needed to preserve this ownership.

| Semantic role           | Radix                      | MUI                                               |
| ----------------------- | -------------------------- | ------------------------------------------------- |
| Body                    | Text size3                 | body1                                             |
| Smaller body            | Text size2                 | body2                                             |
| Largest default heading | Heading size7              | h1                                                |
| Heading sequence        | sizes7,6,5,4,3,2           | h1 through h6                                     |
| Inline code             | Code / semantic prose code | Typography component="code" / semantic prose code |

MUI caption and overline map to scale step−.5; subtitle1 to step.25;
subtitle2 and button to step0. Native component decoration and padding can
remain different, including native casing and letter spacing. A control label can use `.type-control-label` to reserve its
exterior profile. Equal total control heights are the separate boxHeight TODO.

The optional integration modules import neither React nor component-library
runtimes. Install the host in the consuming app. The demo uses Radix Themes3
and MUI9.5.0 with React18; broader version compatibility is not certified yet.

## Mantine (initial adapter)

Mantine (v8, the React 18 and 19 line) themes through CSS variables. The
adapter imports neither React nor Mantine. Inside its scope it binds Mantine's
variables (font sizes and line heights `xs`–`xl`, the `h1`–`h6` sizes, line
heights and weights, the families and the spacing scale) to the theme's
tokens, and binds Text, Title, List, Code, Button and TextInput to the face
normalization. Mantine's `size` and `order` props keep selecting their sizes:
they resolve to Mantine's variables, which point at the theme here.

```tsx
import { MantineProvider, Text, TextInput, Title } from "@mantine/core"
import "@mantine/core/styles.css"
import { createMantineThemeOptions } from "vite-plugin-capsize-radix/typography/mantine"

const mantine = createMantineThemeOptions(typography, { className: "app-type" })
if (mantine.status === "ready") {
  return (
    <MantineProvider theme={mantine.theme}>
      <style>{mantine.css}</style>
      <div {...mantine.rootProps}>
        <Title order={2}>Settings</Title>
        <Text size="sm">Your app keeps its own character.</Text>
        <TextInput label="Project name" />
      </div>
    </MantineProvider>
  )
}
```

- **Roles.** Text is the body role, Text sizes `xs`–`xl` are the theme's steps
  1–5, and Title order N is the library's `hN`. List is the body role, and
  Code is the library's inline code.
- **Controls keep Mantine's frames.** Button and TextInput keep Mantine's
  heights (30, 36, 42, 50 and 60px for `xs`–`xl`). TextInput's editor is the
  input line box, centered in Mantine's editor; a taller line box spills past
  the editor's content box, which does not clip (decisions by Kyle Mathews,
  2026-12-11 and 2026-12-12).
- **Buttons keep Mantine's 600 weight.** The label is sized from the face the
  browser renders at 600: that face, or the nearest one by CSS font matching
  (decision by Kyle Mathews, 2026-12-12).
- **Emphasis** inside Text keeps the Text's size, as everywhere else.
- **Load order.** The adapter's rules carry the scope class, so they win over
  Mantine's single-class rules whether its CSS loads before or after Mantine's,
  or Mantine's loads in `@layer mantine`.
- **Portals.** Pass `mantine.portalProps` to each portal (`portalProps` on
  Modal, Popover, Menu and Combobox), as with the other adapters.
- **`mantine.theme`** sets Mantine's own families, for components rendered
  outside the scope.

Verification: `oracles/mantine-integration.oracle.test.ts` (roles, frames,
button labels and emphasis) and the Mantine host of `oracles/input-line-box.oracle.test.ts`, in
Chromium, Firefox and WebKit. Not yet covered: Badge, Anchor and other
components, custom (non-token) sizes, responsive breakpoints in Mantine's
variables beyond the shared tokens, portals and color schemes.

## Ant Design (antd v5)

antd v5 themes through its design tokens and CSS variables. The adapter
imports neither React nor antd. It returns a `ConfigProvider` theme, which
switches antd to CSS-variable mode with a key class on each of its elements,
plus scoped CSS that binds antd's variables to the theme's tokens inside the
scope. Text, Title, Paragraph, code, Button, Input, Select and Table take the
face normalization, and antd's size and `level` props keep selecting their sizes.

```tsx
import { ConfigProvider, Button, Input, Modal, Select, Typography } from "antd"
import { createAntdThemeOptions } from "vite-plugin-capsize-radix/typography/antd"

const antd = createAntdThemeOptions(typography, { className: "app-type" })
if (antd.status === "ready") {
  return (
    <ConfigProvider theme={antd.theme}>
      <style>{antd.css}</style>
      <div {...antd.rootProps}>
        <Typography.Title level={2}>Settings</Typography.Title>
        <Typography.Paragraph>
          Your app keeps its own character.
        </Typography.Paragraph>
        <Input placeholder="Project name" />
        <Select
          rootClassName={antd.portalProps.rootClassName}
          options={[{ value: "first", label: "First option" }]}
        />
      </div>
      <Modal open rootClassName={antd.portalProps.rootClassName}>
        <Typography.Text>Saved.</Typography.Text>
      </Modal>
    </ConfigProvider>
  )
}
```

- **Tokens and variables.** `antd.theme` is the ConfigProvider theme: its
  `cssVar.key` is the class antd puts on every element, and its `token` holds
  the theme's reference sizes and line-height ratios, so antd's own derivations
  agree with the theme. Inside the scope the CSS binds antd's variables (font
  family and size, `sm`, `lg` and `xl` sizes, headings 1–5, line heights,
  the strong weight and margins) to `var(--type-*)`, so responsive breakpoints
  carry through.
- **Roles.** Text and Paragraph are the body role, Title levels 1–5 are the
  library's `hN` (in the heading family and weight), and `Typography.Text code`
  is the library's inline code. Title margins are the heading block gap.
- **Controls keep antd's frames.** Button and Input heights are antd's (24, 32,
  40px for small, middle, large). A Button label keeps antd's 400 weight, sized
  from the face the browser renders at 400. An Input's vertical padding is
  pinned to antd's own default for each size (1, 4 and 7px), because antd
  derives it in JS from its line-height token; the editor's line box is the
  input line box, and a taller one spills past the content box.
- **Select and Table.** A single Select uses the body size for small and middle
  and the large size for large, as antd does. Its options take body text without
  prose list layout; antd keeps the trigger frame and option padding. Table
  header and body cells and pagination text take body text; paragraphs inside
  cells do not take prose flow margins. Pagination keeps its frames.
- **Portals.** Pass `antd.portalProps.rootClassName` as `rootClassName` on Modal,
  Popover, Dropdown and Select. Select applies it to both trigger and portalled
  popup. Their text takes the same roles.
- **Load order.** The adapter's rules are scoped and carry the key class, so
  they win over antd's rules whether antd's styles load before or after them.

- **Spacing.** antd's margin tokens (xxs to xxl) are bound to the theme's
  rhythm unit, so a Divider's margin is antd's large margin, 24 units at
  density 1. Its padding tokens size the control frames and stay antd's.

Verification: `oracles/antd-integration.oracle.test.ts` (roles, frames, button
labels, emphasis, portals, spacing, single Select, default Table with standard
pagination, Text and Paragraph ellipsis and copyable, alone and together, and
Title level 2 with both), the antd column of
`oracles/adapter-parity.oracle.test.ts`, and the antd host of
`oracles/input-line-box.oracle.test.ts`. Not yet covered: other Select modes,
Table configurations, other ellipsis options, editable, other antd
components, custom (non-token) sizes, responsive breakpoints in antd's own
tokens beyond the shared ones, and colour schemes.

## Chakra UI (initial adapter)

Chakra UI (v3) compiles its theme tokens to CSS variables
(`--chakra-font-sizes-md` and so on). The adapter imports neither React nor
Chakra. Inside its scope it binds those variables to the theme's tokens: font
sizes (`2xs`–`9xl`), the families (`body`, `heading`, `mono`), the named line
heights and the spacing tokens. Chakra's font weight tokens stay Chakra's. It binds Heading, Code,
Button and Input to the face normalization. Chakra keeps two places where it
writes a literal instead of a token: a text style's line height, and its
Input and Heading size recipes. The adapter returns a system config for those,
so Text, Heading, Button and Input sizes and line heights follow the theme.
Link inherits the surrounding text color inside the scope; its typography
inherits from the surrounding text. Content lists use the core prose list roles.

```tsx
import {
  ChakraProvider,
  Heading,
  Input,
  Text,
  createSystem,
  defaultConfig,
} from "@chakra-ui/react"
import { createChakraThemeOptions } from "vite-plugin-capsize-radix/typography/chakra"

const chakra = createChakraThemeOptions(typography, { className: "app-type" })
if (chakra.status === "ready") {
  const system = createSystem(defaultConfig, chakra.system)
  return (
    <ChakraProvider value={system}>
      <style>{chakra.css}</style>
      <div {...chakra.rootProps}>
        <Heading size="xl">Settings</Heading>
        <Text textStyle="sm">Your app keeps its own character.</Text>
        <Input placeholder="Project name" />
      </div>
    </ChakraProvider>
  )
}
```

- **Roles.** Text is the body role. Its `textStyle` sizes `xs`–`5xl` are the
  theme's steps 1–9. `2xs` is one scale step below step 1, and `6xl`–`9xl`
  continue beyond step 9 at that step's spacing, from the theme's own
  `scale()`; no size is clamped (decision by Kyle Mathews, 2026-12-18). A
  Heading `size` is the same step at the heading face and the step's heading
  line height (the default size, `xl`, is step 5). Code is the library's
  inline code.
- **Links and lists.** Link inherits the surrounding text and its color inside
  the scope, including when nested in a sized Text. `List.Root` and `List.Item`
  use the core prose list indent, item spacing and outer trim, including nested,
  ordered and plain content lists. In the plain variant, items use the prose
  list-item display instead of Chakra's inline-flex, so Chakra's flex-based
  item alignment does not apply. Chakra's list widgets are not prose lists.
- **Responsive.** Chakra's responsive `textStyle`, Heading `size` and spacing
  props select their own breakpoints while the core's viewport or named-container
  breakpoints update the Chakra tokens, line heights and flow-block reserves.
  A portalled scope using a named container needs that container as an ancestor
  in its portalled location too.
- **Weights.** Chakra's `fontWeights` tokens keep Chakra's values. Its Heading
  recipe takes the theme's heading weight on any element (decision by Kyle
  Mathews, 2026-12-18).
- **Spacing.** Chakra's spacing tokens (`0.5`–`96`) are native px (token N is
  4N px), scaled by the theme's rhythm and the density, as the Mantine and
  Radix adapters scale theirs (decision by Kyle Mathews, 2026-12-18). Chakra's
  size tokens, which hold the control frames, stay Chakra's.
- **Sizes go through text styles.** Chakra couples a size to a line height only
  through `textStyle` and its component recipes (Heading, Button, Input). A
  bare `fontSize` prop resolves to a bound size token but does not apply the
  face normalization or select the step's line height. Use `textStyle` (also
  for responsive values) when both are needed. A bare `lineHeight` prop uses
  Chakra's named line-height tokens; an explicitly supplied line height is not
  automatically coupled to `fontSize`. Chakra compiles these props into generated
  classes; by default Text has no stable class of its own. A custom Text recipe
  could add a class, but CSS still cannot tell which token was supplied. A Chakra
  `fontSize` utility transform could generate the paired CSS, but adds a JS
  transform to the system and must preserve explicit line heights and other
  components' behavior. The adapter does not guess selectors or pin fixed values.
- **Controls keep Chakra's frames.** Button and Input keep Chakra's heights
  (its `h` 8–12 for `xs`–`xl`). The Input's editor is the input line box, per
  size, centered in Chakra's editor; a taller line box spills past the
  editor's content box, which does not clip (decisions by Kyle Mathews,
  2026-12-11 and 2026-12-12). Buttons keep Chakra's medium (500) weight, sized
  from the face the browser renders at 500, as Mantine's buttons are at 600.
- **Emphasis** inside Text keeps the Text's size, as everywhere else.
- **Text styles on other components.** A text style carries the block role's
  exterior reserve only on a flow block in the scope (Text as `p` or `div`,
  Heading as `h1`–`h6` or `div`). Badge, Tag, Field label, Button, Input and
  inline Code keep Chakra's own box; their text follows the theme.
- **Selectors.** The rules use Chakra's stable class names (`chakra-heading`,
  `chakra-code`, `chakra-button`, `chakra-input`), each with the scope class,
  never its hashed `css-*` classes. Chakra's recipes sit in `@layer recipes`,
  which any unlayered rule outranks. The core's `p` and `h1`–`h6` role rules
  are unlayered too, so the Heading rule keeps Chakra's own size and line
  height with `revert-layer`.
- **Chakra's baseline.** Chakra's CSS reset is global by default. To keep it
  inside the scope, pass `preflight: { scope: ".app-type" }` to `createSystem`,
  and neutralize `globalCss` entries that touch `html` or `*` if the page has
  other content.
- **Portals.** Spread `chakra.portalProps` on each popup's `Positioner`
  (Dialog, Popover and Menu), as with the other adapters.

Verification: `oracles/chakra-integration.oracle.test.ts` (roles, Link, List,
responsive text styles and theme breakpoints, frames, button labels, emphasis and portals) and the Chakra host of
`oracles/input-line-box.oracle.test.ts`, in Chromium, Firefox and WebKit. Not
yet covered, and documented gaps: other components, bare `fontSize` and
`lineHeight` props, responsive props beyond the tested cases, and color modes.

## Base UI (initial headless adapter)

Base UI supplies native behavior without a visual typography or spacing scale.
The optional adapter imports neither React nor Base UI. It emits scoped CSS and
props for app wrappers, popups, controls, labels and editable-input frames.

```tsx
import { Button } from "@base-ui/react/button"
import { Input } from "@base-ui/react/input"
import { createBaseUIThemeOptions } from "vite-plugin-capsize-radix/typography/base-ui"

const base = createBaseUIThemeOptions(typography, {
  className: "settings-type",
})
if (base.status === "ready") {
  return (
    <>
      <style>{base.css}</style>
      <div {...base.rootProps}>
        <div className="type-flow" style={{ gap: "var(--type-rhythm)" }}>
          <h1>Settings</h1>
          <p>Your app keeps its own character.</p>
        </div>
        <Button
          {...base.controlProps}
          className={`${base.controlProps.className} settings-button`}
        >
          <span {...base.labelProps}>Save settings</span>
        </Button>
        <div
          {...base.frameProps}
          className={`${base.frameProps.className} settings-field`}
        >
          <Input {...base.inputProps} aria-label="Project name" />
        </div>
      </div>
    </>
  )
}
```

The app supplies button flex layout, dimensions, decoration and icon placement.
The input wrapper supplies its authored dimensions and decoration; frameProps
supplies editor centering. Merge the adapter classes with your own classes.
Base UI callback classNames work too: include `base.controlProps.className` in
the callback's returned string. Input props currently support omitted/text input
types. Attach `observeControlInputs` to each mounted root and popup, as described
below, to synchronize native-editor baselines. The paint limitations below still
apply; a centered editor is not an all-glyph clipping guarantee.

For a Select, use the same control and label props on the trigger and put
`portalProps` on the popup (not just the positioner):

```tsx
import { Select } from "@base-ui/react/select"

// Inside the ready root, with base from above:
<Select.Root defaultValue="one">
  <Select.Trigger
    {...base.controlProps}
    aria-label="Choice"
    className={`${base.controlProps.className} settings-select-trigger`}
  >
    <span {...base.labelProps}><Select.Value /></span>
  </Select.Trigger>
  <Select.Portal>
    <Select.Positioner>
      <Select.Popup
        {...base.portalProps}
        className={`${base.portalProps.className} settings-select-popup`}
      >
        <Select.List>
          <Select.Item value="one"><Select.ItemText>First</Select.ItemText></Select.Item>
          <Select.Item value="two"><Select.ItemText>Second</Select.ItemText></Select.Item>
        </Select.List>
      </Select.Popup>
    </Select.Positioner>
  </Select.Portal>
</Select.Root>
```

The app supplies trigger flex alignment, dimensions, popup frame, option spacing,
decoration and icons. Options inherit the theme's body text; listbox and option
roles do not acquire prose list indentation, markers or item margins.

Spread `base.portalProps` on each portalled `Dialog.Popup` or supported
receiving popup. Native CSS `@scope` and the returned `data-typography-scope`
markers prevent outer rules from crossing marked nested roots, including a
popup mounted inside another theme's prose. Keep the markers when merging props.
Distinct themes need distinct single CSS class identifiers. Current installed
Chrome, Firefox and WebKit pass the scope-feature probe; older browsers without
CSS `@scope` are not supported by this initial adapter.

Layouts may consume `--type-rhythm` directly. There is no invented Base UI native
spacing ladder. The adapter keeps authored frame dimensions and chosen font
scale/leading; it does not silently enlarge a tight frame or hide overflow.
Reference-space label protection can extend outside a frame that is too small.

The initial receiving certificate covers Base UI 1.8 Button/Input/Dialog and
ordinary semantic HTML against the same four-law oracle. The separate
`oracles/base-ui-select.oracle.test.ts` covers the Select trigger and portalled
popup with two options, including the default div slots and ul/li render slots,
three fonts and profiles, and a portal inside a marked neighboring scope. It
tests typography and authored frames, not Select interaction or native paint.
The demo includes Base UI and shadcn beside Radix/MUI. Other custom render
elements, every mobile component layout, other host versions, mixed nesting with
unmarked Radix/MUI, and raw CSS output remain uncertified. The initial adapter
evidence is `docs/evidence/base-ui-20261122/README.md`.

## Shadcn (initial Tailwind 4 adapter)

The optional `typography/shadcn` entry maps typography relationships into
Tailwind 4's native text and spacing tokens. The receiving fixture uses the
pinned Radix-backed `new-york-v4` Button, Input and Dialog registry components.
Other registry styles and Base UI-backed shadcn variants need their own
receiving evidence.

```tsx
import { createShadcnThemeOptions } from "vite-plugin-capsize-radix/typography/shadcn"

const type = createShadcnThemeOptions(typography, {
  className: "settings-type",
  density: 1,
})
if (type.status === "ready") {
  // Mount type.css once and replace it when settings change.
  return (
    <section {...type.rootProps}>
      <Button>
        <span {...type.labelProps}>Save changes</span>
      </Button>
      <Input aria-label="Project name" />
      <Dialog>
        <DialogContent {...type.portalProps}>
          <DialogTitle>Project settings</DialogTitle>
        </DialogContent>
      </Dialog>
    </section>
  )
}
// type.missingSizes identifies exact reference sizes still needing measurement.
```

Native `text-sm` remains14/16of the authored base; `text-lg` remains18/16.
Semantic headings retain the configured heading scale. DialogTitle uses the
heading source, weight, color and leading at its native `text-lg` size. Input
inherits body weight; Button retains its native medium weight. Missing exact
face measurements stay unverified in inspection evidence.

`--spacing` becomes one quarter of body rhythm times density. This preserves
Tailwind's native utility coefficients. It affects padding, widths, heights and
icons as well as gaps: `gap-4` consumes one rhythm and `h-9` consumes9/4rhythms.
Choose density with those native relationships in mind. Ordinary explicit
leading utilities and inline size/leading/frame overrides retain CSS priority.

Spread root and portal props on every marked theme boundary and use distinct
single-class names for distinct themes. The stylesheet requires CSS `@scope`.
Wrap protected button text with label props for reference alignment. Native
Input decorates the editable element itself; its border/editor cannot be
translated independently. The adapter preserves native editing and exposes
`nativeInputGeometry: {status:"unverified",reason:"decorated-editor"}`.
Before mounting, this is not a paint attestation. Attach `observeControlInputs`
from `/typography/browser` to the theme scope. It binds the prepared input face
when supplied and aligns reference text by redistributing existing top/bottom
padding, preserving their sum, the border box, horizontal padding and font size.
The mounted input exposes `data-type-input-alignment="aligned"`; an insufficient
budget stays authored and reports `unverified` with
`data-type-input-alignment-reason="insufficient-padding"`. It never enlarges the
frame or shrinks text to force a fit. Final observer cleanup restores authored
padding, including logical/shorthand declarations and priorities. A remaining
overlapping observer retains ownership.

### Native input line box

The input line box is described in
[typography-engine.md](./typography-engine.md). A prepared (self-hosted) input
face changes it: its line gap makes its normal line height at least 2em. Give
the prepared input sources to the theme (`inputSources`), so the line box is
computed for the face the input renders. An input set by author CSS to a font
the theme doesn't know is raw CSS and owes no normalized geometry (decision by
Kyle Mathews, 2026-11-23): Chrome keeps the line box written for the theme's
face, so the other font's ink can clip, and Firefox raises it to that font's
normal.

The adapter imports no React or component-library runtime. The demo/test
registry snapshot retains its MIT notice and source provenance in
`demo/shadcn/`. Opening/closing animation lifecycles, other registry components,
complete `normal` rendering, cross-OS and native-input paint remain unverified
by this initial receiving oracle.

The initial shadcn audit passes604checks and rejects66/66tested faults.
The separate actual demo-wrapper/compiler oracle passes74checks and rejects
three original handoff faults. Both are bounded Chromium/macOS evidence;
full records and source snapshots are in
[shadcn-20261123](./evidence/shadcn-20261123/README.md).

The demo selector offers all four hosts on workspace, journal and specimen.
Its Tailwind reset/utilities stay inside the shadcn preview; the fixed Radix
sidebar retains its own styles. Semantic palette names are registered at build
time; runtime palette values remain local to the preview. Wider demo components
have behavior/palette smoke coverage rather than all-variant geometry coverage.

## Unstyled libraries (React Aria, Headless UI, Ark UI)

Unstyled component libraries need no adapter of their own. Use the Base UI
packet (`createBaseUIThemeOptions`) for plain CSS, or the shadcn adapter for
Tailwind, and spread its props on the library's own elements, as with Base UI.
Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: prove the unstyled
libraries through the existing adapters.

With the Base UI packet:

- `rootProps` on your wrapper; `portalProps` on the popup element the library
  portals: React Aria's `Dialog` (inside `Modal`), Headless UI's `DialogPanel`,
  Ark's `Dialog.Content`.
- `controlProps` on every element that renders a native `<button>`, because a
  button does not inherit the page font: `Button`, select triggers (React
  Aria's `Select` button, Headless UI's `ListboxButton`, Ark's
  `Select.Trigger`), button tabs (Headless UI `Tab`, Ark `Tabs.Trigger`) and
  button menu items. Wrap button text in `labelProps` where it must be centered.
  Elements that are not buttons (React Aria `Tab`, `MenuItem`, checkbox labels)
  inherit the body role with no props.
- `frameProps` on the field that wraps the input (React Aria `TextField`,
  Headless UI `Field`, Ark `Field.Root`) and `inputProps` on the input.
- Headings take the heading role anywhere inside the scope, as everywhere
  else. A dialog that portals out of the scope needs `portalProps` on its
  root, or its `<h2>` keeps the browser's own heading styles.

With the shadcn adapter, build your Tailwind components on the library with
shadcn's classes and its `data-slot` hooks: `data-slot="button"` on buttons,
`data-slot="input"` on inputs, `data-slot="dialog-title"` on dialog titles.
The adapter styles those hooks; the rest is ordinary Tailwind.

Library notes, measured with the oracles below:

- **Headless UI**'s `Dialog` always portals to its own root under `<body>`; it
  cannot portal into a chosen container, so the "portal inside another scope"
  case does not apply to it. Its `Dialog` is always modal; a non-modal popup is
  a `PopoverPanel` with `portal`.
- **React Aria**'s `Popover` positions itself and does not forward `id`; style
  the element inside it. With a React Aria `Dialog` mounted inside a non-modal
  `Popover`, the page's other inputs could not take focus in the receiving
  fixture, so the Tailwind oracle's non-modal popup is a plain element inside
  the `Popover`.
- Some libraries (Headless UI's `Dialog`, React Aria's `Popover`) mount their
  portal a frame or more after the first render. The fixtures wait, a bounded
  number of frames, for the popup before measuring.

Verification: `oracles/headless-integration.oracle.test.ts` receives the Base UI
packet through each library (Button, TextField or Input, Dialog, plus a select
trigger, a tab, a checkbox label and a menu item, each owing its role) under the
same four laws as Base UI: role fidelity, reference composition, control
placement and scope readiness. `oracles/utility-integration.oracle.test.ts`
receives the shadcn adapter through each library's Button, Input and popup under
its four laws. Versions: React Aria Components 1.23.0, Headless UI 2.2.10, Ark UI
5.40.1.

## Font runtime in the document head

The local fallback faces keep text in place while web fonts download. Firefox
needs a small script for them, and it has to run before the first layout, so
it goes inline in the head rather than in the app bundle (see "Font loading
stability" in [typography-engine.md](typography-engine.md)).

- **Vite:** add `typographyHead({ theme })` from
  `vite-plugin-capsize-radix/typography/vite` to `plugins`. It inserts the
  snippet once, right after the last stylesheet in `<head>`.
- **SSR, static HTML or any framework:** render
  `fontLoadingSnippet(theme, { nonce })` (from
  `vite-plugin-capsize-radix/typography`) into the head, right after the
  theme's stylesheet:

  ```ts
  const head = `<style>${theme.toString()}</style>${fontLoadingSnippet(theme, { nonce })}`
  ```

  React and other frameworks that render the script element themselves can
  use `fontLoadingScript(theme)`, the script's text alone.

- **Preload the first paint's fonts:** `typographyHead` adds the preload
  links in a Vite build (`preload: false` to opt out). Elsewhere, put
  `fontPreloadLinks(theme, { css: fontFaceCss })` first in the head, where
  `fontFaceCss` is the stylesheet with the web fonts' `@font-face` rules (or
  pass `href: (face) => url`). On a page with little system-font text,
  WebKit shows nothing until the web font arrives, so getting the font
  sooner shortens that wait; with `@font-face` in an external stylesheet a
  preload brings it about 110 ms sooner, and Chromium then holds its first
  paint about 100 ms (see "WebKit: no first paint until the page is visually
  non-empty" and "Preloading web fonts" in
  [browser-support.md](browser-support.md)).
- **Content Security Policy:** an inline script needs a nonce (`nonce` above)
  or a hash of `fontLoadingScript(theme)` in `script-src`.
- **Later `loadFonts(theme)`:** safe to call as well; it repeats the snippet's
  loads harmlessly and reports status.

Without the snippet, Chromium and WebKit still use the fallback faces;
Firefox shows the generic family until the web font arrives.

## Gatsby

`packages/gatsby-plugin` (working name `gatsby-plugin-typography-next`)
writes the theme into every page Gatsby builds. It takes the same
`pathToConfigModule` as gatsby-plugin-typography: a module that exports a
`Typography` instance.

```js
// gatsby-config.js
plugins: [
  {
    resolve: `gatsby-plugin-typography-next`,
    options: { pathToConfigModule: `src/utils/typography` },
  },
]
```

```js
// src/utils/typography.js
const { Typography } = require(`vite-plugin-capsize-radix/typography`)
const fonts = require(`./font-metrics.json`) // see below
module.exports = new Typography(
  {
    baseFontSize: `18px`,
    baseLineHeight: 1.45,
    bodyFontFamily: [`Literata`, `serif`],
  },
  { fonts }
)
```

At build time each page gets, in `<head>`:

- the preload links for the body and heading faces first, read from the
  `@font-face` CSS Gatsby inlines (the Basic Latin file when the CSS has
  `unicode-range` subsets);
- `theme.toString()` as `<style id="typography.js">`, before Gatsby's own
  CSS;
- the font-loading snippet right after the last stylesheet.

`<html>` gets the scope's class and `data-typography-scope`. All of it is
static HTML and CSS; in `gatsby develop` the browser re-injects the CSS when
the theme changes. Options: `adapter`, `scope`, `density` (passed to
`toString()`), `nonce` (for the snippet), `preload` (`false`, or
`{ weights }`) and `htmlAttributes` (`false` to leave `<html>` alone).

**Measure the fonts once.** Without measurements of its faces a theme can't
size them or write their local fallback faces, and the page gets no snippet.
Run the plugin's helper on the font files the site loads and commit the
JSON; the theme module then behaves the same at build time and in the
browser:

```sh
typography-next-measure-fonts src/utils/font-metrics.json \
  "Cooper Hewitt" 400 normal node_modules/typeface-cooper-hewitt/files/cooper-hewitt-400.woff2 \
  "Cooper Hewitt" 700 normal node_modules/typeface-cooper-hewitt/files/cooper-hewitt-700.woff2
```

**Packaging.** Gatsby resolves a plugin by name to a directory with
`gatsby-node.js` and `gatsby-ssr.js` at its root, so the plugin is its own
package rather than a subpath of this one; it peer-depends on
`vite-plugin-capsize-radix`, `gatsby` and `react`. (A `resolve:` path into
this package would also work, but every site would need
`path.dirname(require.resolve(...))`.) Its name and publishing are
undecided. `oracles/gatsby-plugin` builds `oracles/fixtures/gatsby-site`
with Gatsby 5.16.1 and judges the head, the page against the theme's own
CSS route, and destructured `rhythm` and `scale`.

Moving a site from gatsby-plugin-typography: see
[gatsby-migration.md](gatsby-migration.md).

## Readiness and verification

Numeric and default Inter-reference `normal` leading compile synchronously,
including during SSR. The output contains explicit pixel line heights; there is
no DOM-measurement or client-runtime prerequisite. An explicitly supplied custom
InterReference is an optional override. Only incomplete custom snapshots return
`{ status: "unverified", missingSizes }`; missing custom evidence remains visible.

Integration laws and reference models are shared across hosts. A new adapter
needs its native role/spacing/property mappings and real-component receiving
fixtures to run those same laws. Compiler factories and browser fixtures now have separate typed registrations,
sharing host identities and the main/neighbor/nested context matrix. Factories
run in the instrumented Node graph; the browser receives plain packets and
mounts real native components. Native spacing ladders and API semantics remain
framework-specific. Expected host identities and role/spacing facts stay in
the independent oracle, so removing a registration cannot remove its obligations.

To add a receiving integration:

1. Add its identity in `oracles/integration-hosts.ts` and its adapter factory plus
   package aliases in `integration-compiler-registry.ts`.
2. Register its real native renderer alongside `integration-native-fixtures.tsx`,
   accepting the common context props and rendering the supplied nested child
   inside its provider/scope. The coordinator owns context mounting.
3. Add independent native role, weight and spacing facts to the shared model and
   expected-host checks. Extend the observer for any distinct native control
   frame/portal selectors; current host-specific selectors are not universal.
4. Run the shared laws through its native APIs, including ready/unverified
   evidence, neighbors, nested scopes, portals and repeated updates. Preserve
   native scales and explicit overrides. Registration alone is not receiving
   certification.

Native control weight determines exact-face measurement matching: Radix inputs
use400, buttons500 and selects the regular/body token; MUI uses the authored
body role. Missing exact native-weight outlines remain unverified for lowercase
measurement; a body400 anchor cannot certify a button500. Other size, family,
line-height and geometry checks stay active. The shared oracle independently
predicts the native weight, so wrong output cannot switch its own check off.

The refactor record is `docs/evidence/integration-registration-20261122/README.md`.
Its focused before/after campaign passes253checks and rejects the same three
adapter faults;747other checks were skipped by the explicit selection. This
record does not certify Base UI, shadcn or a complete font/native-paint matrix.

The shared oracle checks public native settings and real host components against
independent models. Its browser fixture covers explicit samples, nine native
spacing steps, responsive settings, neighboring/nested scopes, open portals,
updates and repeated application. The demo harness runs both libraries across
39 font families in Chrome, Firefox and WebKit. This is finite evidence, not a
certificate for every glyph, arbitrary CSS override or host customization.

Run:

```sh
pnpm demo:build
pnpm demo:test:integrations
pnpm exec tsc --project oracles/integration.tsconfig.json
pnpm exec oracle-gaps --package "$PWD" \
  --config oracles/integration.vitest.config.ts \
  --source src/typography/integration-spacing.ts,src/typography/mui.ts,src/typography/radix.ts \
  --mutants oracles/mutants/integrations --seed 20261121 --out /tmp/integration-gaps
```

The clipping harness also accepts `DEMO_INTEGRATION=mui` (default: radix).
`CONTRAST_INTEGRATION=mui pnpm demo:test:contrast` audits MUI's rendered colors.
The shared demo harness checks all nine specimen boxes as well as interactions,
accessible tab selection and theme overrides.

Design reductions and their witnesses are recorded in
[component-integration-grammar.md](./component-integration-grammar.md).

The completed [integration evidence](./component-integration-evidence.md) records
mutation results, reach, browser checks and exact input hashes.

## Native control labels

Both integrations use one internal reference-layout packet for protected
single-line labels. Apply the marker directly to the label receiver:

```tsx
<Button size="2">
  <span className="type-control-label">Save</span>
</Button>
```

For a select with a custom value, return that span directly from `renderValue`
(MUI), or use it as the trigger's label (Radix). The helper inherits the native
control's size and line height, retains the profile's padding, and offsets that
padding so the reference line box determines placement. Small and large native
sizes retain their respective role mappings. MUI's select-slot centering only
applies to the direct protected label receiver; ordinary native values retain
their normal layout and truncation CSS. Arbitrarily nested custom value markup
is not covered by this receiving contract.

Scoped CSS reads the active profile variables, including nested themes with
outer stylesheets inserted later. Standalone MUI label receivers bind their
profile from the active ThemeProvider. Radix's existing profile minimum uses
Inter-reference dimensions rather than the selected font's cap unit.

The helper is internal. It does not add a public fixed-height control API or
make the native sizes of different libraries identical. Native sizes retain their host relationships. Correct reference placement does
not certify that a tight control contains every glyph in the selected profile.

## Native text inputs

This input collaborator is experimental. The full-font oracle currently exposes
native accent clipping in Josefin Sans/Epilogue and a separate fractional-raster
comparison defect. The native-input slice is not fully verified or ready for
release; passing baseline/editing checks do not certify its paint. Scratch font
metric protection restores the tested ink across engines, but asset processing
and native intrinsic width need their own design before integration.

Attach the browser collaborator after the component tree mounts:

```tsx
import { observeControlInputs } from "vite-plugin-capsize-radix/typography/browser"

useLayoutEffect(() => {
  return observeControlInputs(appElement)
}, [appElement])
```

The returned cleanup stops observation and removes the correction. Use a scope
that includes the inputs and call cleanup on unmount. The demo attaches this to
its app preview; its editing sidebar uses fixed typography. For imperative
renderers, `normalizeControlInputs(scope)` performs one synchronous update.

The collaborator handles native Radix TextField, MUI text inputs and the opt-in
Base UI `type-control-input` class. It measures
the browser's native editor baseline and places the Inter-reference cap at the
frame's center. The frame keeps the requested role line height; the editor uses
its native internal line height so tight requested leading does not clip its
value. For Base UI, the editor uses the available content height of its nearest
same-scope frame; input padding/borders are accounted for under its box model.
This prevents an inner native viewport from clipping text that fits the frame.
The entire editor moves together, preserving placeholder, selection and
caret behavior. Font size and font metrics are retained. Selects, textareas and
other input types keep their own existing layout.

Mutations, viewport/root resize and font loading invalidate the correction.
The observer now refreshes after an individual face completes while unrelated
font requests are still pending. Bounded Chrome receiving covers selected-first,
unrelated-first, unrelated-failed-first, attachment during loading and additions
during an existing loading cycle, plus disposal before completion. It compares
automatic alignment before any reference intervention with a separately
synchronized control at the unchanged0.01px tolerance.

Idle programmatic font-set membership changes remain an open boundary: adding
an already-loaded face can produce no loading event, DOM mutation or resize.
The recorded Playfair case retains a1.5px stale correction until an explicit
synchronization. The notification contract is tracked in
[the decision log](decisions-needed.md#help-003--notification-after-idle-programmatic-font-registration).
Native-input evidence covers reference placement, painted H/Ågypqj samples,
placeholder, native text editing, all three size choices in both hosts,
responsive changes, late fonts and observer cleanup. Caret rasterization,
IME/autofill, mobile keyboards, arbitrary fallback and exhaustive glyph safety
remain outside that evidence. The runtime is exercised in real browsers; the
mutation runner currently instruments the pure geometry helper, not the bundled
DOM collaborator.

```sh
pnpm exec vitest run --config oracles/native-input.vitest.config.ts
ORACLE_BROWSER=firefox pnpm exec vitest run --config oracles/native-input.vitest.config.ts
ORACLE_BROWSER=webkit pnpm exec vitest run --config oracles/native-input.vitest.config.ts
```

### Base UI editor paint follow-up

The November24 follow-up checks original-source editor and placeholder ink in
all39demo400normal families across Chromium, Firefox and WebKit, with fractional
size cases and unchanged authored frames. Frame fitting also covers intrinsic
frames, padded content-box inputs, overlapping observers, nested theme boundaries
and cleanup. Native keyboard editing passes all three engines; caret screenshot
visibility is established in Chromium/WebKit and remains unverified in Firefox
because its plain native-input capture control also fails. These are bounded
sample results, not an all-glyph or cross-OS guarantee. See
[the receiving evidence](evidence/headless-input-20261124/README.md).

### Focus belongs to the control frame

Each integration keeps its visible focus indicator on the control frame. For
Base UI, frameProps supplies the default native outline, including wrapped
editors and icon slots. Customize its color/thickness on that wrapper's focus
state. The inner editor receives no separate focus outline when a same-scope
frame owns it; an unframed editor retains its own native focus indicator.

Radix and MUI retain their native frame decoration. A shadcn input is itself its
decorated frame. Keep application-wide input focus rules scoped to ordinary
inputs so they do not add a second ring around framework inner editors. Check
focus separately from text/placeholder paint when adding a new integration.
The shared receiving oracle is oracles/integration-focus.oracle.test.ts.

## Responsive and paragraph recipes

All four factories compile the same cumulative viewport/named-container recipe
schedule. Native role sizes, leading and spacing follow the selected branch.
See [responsive and paragraph recipes](responsive-recipes.md) for SSR, container
wrappers, paragraph mode selection and native overrides. Focus decoration stays
on the control frame in each branch; source, native-editor paint and caret
evidence remain separate.
