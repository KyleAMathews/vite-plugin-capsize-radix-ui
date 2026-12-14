# Typography spacing tokens

Every resolved `/typography` stylesheet emits a shared spacing scale and prose
composition values. Core CSS, Radix, MUI, Base UI and shadcn share this contract.
Numeric and default Inter-reference `"normal"` compile synchronously for SSR.
Only an explicitly supplied incomplete custom reference snapshot remains
`unverified` and emits no resolved tokens.

The app supplies layout structure. Use the generated tokens in its CSS; they do
not automatically set every component's gap or padding. Regenerate the adapter
CSS after changing theme or DevTools settings, and apply its root/portal props.

## Layout scale

`--type-space-1` through `--type-space-9` are length values in CSS pixels. They
preserve the familiar Radix nonlinear scale, with step four equal to one normalized
body size times `density`. Density defaults to1 in `toJSON`, `toString` and
adapter factories. It changes layout spacing independently of prose spacing.

| Token            | Multiple of rhythm × density | At16px size /20px line height, density1 |
| ---------------- | ---------------------------: | --------------------------------------: |
| `--type-space-1` |                            ¼ |                                     4px |
| `--type-space-2` |                            ½ |                                     8px |
| `--type-space-3` |                            ¾ |                                    12px |
| `--type-space-4` |                            1 |                                    16px |
| `--type-space-5` |                           1½ |                                    24px |
| `--type-space-6` |                            2 |                                    32px |
| `--type-space-7` |                           2½ |                                    40px |
| `--type-space-8` |                            3 |                                    48px |
| `--type-space-9` |                            4 |                                    64px |

```css
.app-stack {
  display: flex;
  flex-direction: column;
  gap: var(--type-space-4);
  padding: var(--type-space-5);
}
```

Radix and Base UI also emit `--space-1` through `--space-9` with these same
values. Shadcn inherits those aliases from its shared Base UI output. Native
component spacing retains its host conventions: Radix's nine steps, MUI's8px
unit, and Tailwind's4px unit are all scaled so native16px becomes one rhythm
at density1. Native MUI step4 is therefore two rhythms; canonical
`--type-space-4` is one. Use the host API for native spacing steps and
`--type-space-*` for framework-independent app CSS.

## Prose composition

Let R be the selected context's normalized body font size and B its
`blockMarginBottom` setting (default1). These tokens are independent of density:

| Token                     | Relationship              | At16/20, B0.8 |
| ------------------------- | ------------------------- | ------------: |
| `--type-rhythm`           | R                         |          16px |
| `--type-block-gap`        | R × B                     |        12.8px |
| `--type-list-item-gap`    | Half the block gap        |         6.4px |
| `--type-list-indent`      | 1.5 R                     |          24px |
| `--type-blockquote-inset` | 1.5 R on each inline side |          24px |

Block gap is the default separation after paragraphs, headings and other prose
blocks. It excludes the profile corrections around protected text boxes.
List-item gap also supplies the engine's default nested-list separation.
These values describe the authored reference geometry: a deeper profile or a
different normalized font does not increase them.

Prose at any depth inside `.typography` gets the complete paragraph, heading,
nested-list and terminal block defaults in normal block flow. Those margins
already include the prose gap and profile compensation, so adding a stack `gap`
to a parent would add extra spacing. Ordinary unnormalized content can use the
block-gap value directly in its own margin rules.

### Author spacing

Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-13: author space is
end-only.

- Set `--type-margin-end` on an element to change the space after it. The
  engine adds its profile offsets for that pair, so the gap from one text box
  to the next is exactly the value you set.
- A raw `margin-bottom` from your CSS also applies, because the flow rules have
  zero specificity. It replaces the positive offsets for that pair: the
  previous element's after-offset and the next element's before-offset. The
  space then comes out smaller than the same value as `--type-margin-end` by
  those two offsets, which for the built-in profiles is less than half of each
  element's line height plus half the next element's cap height.
- Top margins are your own and follow plain CSS: they collapse with the
  previous margin in block flow and add to it in flex or grid.
- `.type-flow` is the opt-in flex column for a `gap` you set yourself.

The same rules hold in a block parent, a flex column without gap, or a grid,
because each pair's offsets have opposite signs on its two sides.

Changing line height alone preserves these spacing values. With body size16px,
`theme.rhythm()` returns `"16px"` and `theme.rhythm(.5)` returns `"8px"`, even
without any browser measurements. `theme.resolve(rhythm(n))`
uses the same unit as `bodySize(n)`. Only an explicitly supplied custom snapshot needs its exact requested
line heights; ordinary compilation uses the bundled Inter reference. For an intentional baseline grid, use `--type-line-height-3` or
`theme.resolveLineHeight(size, leading)` explicitly.

Prose tables use 1 R inline and .75 R vertically; the bottom padding subtracts
the 1px border. List/quote insets and table padding are independent of block gap.

## Reference sizes and line heights

`--type-size-1` through `--type-size-9` expose reference font sizes. The matching
`--type-line-height-N` and `--type-heading-line-height-N` expose absolute body
and heading line heights. Index3 is the base size; these indices are role-scale
indices, not HTML heading levels. Normalized physical CSS font-size can differ
from the reference size, so use library size APIs for normalized text.

For the16/20 example, `--type-size-3` and `--type-rhythm` are16px;
`--type-line-height-3` is20px. With `headerLineHeight:1.1`,
`--type-heading-line-height-3` is17.6px. The heading role scale and explicit
heading leading determine larger headings independently of body rhythm.

Select recipes before emitting CSS, for example
`createBaseUIThemeOptions(theme.context("article"), {density: 0.9})`. All tokens
describe that selected context, including its overrides. For responsive recipes
implemented in app code, emit the chosen context in the appropriate scope and
replace its CSS when settings change. This API does not yet provide automatic
responsive recipe selection.

The engine owns font normalization, role hierarchy and these composition
relationships. Palette, borders, shadows, radii, arbitrary frame sizes and font
features remain app CSS. Existing `--type-profile-*` values describe protection
geometry; they are not a second layout-spacing scale.

## Paragraph recipes

`--type-paragraph-gap` emits the selected context's default continuing-paragraph
gap, or0px in indent mode. `--type-paragraph-indent` emits0px in gap mode and the
resolved reference indent in indent mode. `--type-block-gap` remains structural
spacing in both modes. All adapters update these tokens with responsive recipes;
see [the recipe guide](responsive-recipes.md).
