# Base UI spacing

Base UI is unstyled. The adapter emits scoped typography and spacing tokens;
your app CSS chooses which component gaps and padding consume them.

```tsx
import { Typography } from "vite-plugin-capsize-radix/typography"
import { createBaseUIThemeOptions } from "vite-plugin-capsize-radix/typography/base-ui"

const theme = new Typography({
  baseFontSize: "16px",
  baseLineHeight: 1.25,
  headerLineHeight: 1.1,
  blockMarginBottom: 0.8,
})
const ui = createBaseUIThemeOptions(theme, {
  className: "app-typography",
  density: 1, // optional, layout spacing only
})

// After checking ui.status === "ready":
// <div {...ui.rootProps}><style>{ui.css}</style>…</div>
// Apply ui.portalProps to each portalled popup too.
```

```css
.app-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-4); /* 16px */
  padding: var(--space-5); /* 24px */
}
```

`--space-1` through `--space-9` match Radix's nonlinear scale. They are also
available as `--type-space-1` through `--type-space-9`, which every engine adapter
emits. Density scales both names identically. The selected context also exposes
`--type-rhythm`, `--type-block-gap`, list/quote spacing, reference sizes and body/
heading line heights. These prose values are independent of density.

For Select, apply `controlProps` and `labelProps` to its trigger and label, and
`portalProps` to `Select.Popup`. Options inherit body typography without prose
list indentation or margins; your app owns the trigger and popup frames and
option spacing. See the [Select example and certificate](component-integrations.md#base-ui-initial-headless-adapter).

See [the shared token contract](spacing-tokens.md) for the complete tables,
context/DevTools handoff, native framework scale differences and the profile
corrections required by custom prose composition. Prose at any depth inside
`.typography` gets the engine's complete defaults; adding a stack gap would
double its spacing. An author's margin on an element is the space between its
line box and the next one, as in typography.js.
