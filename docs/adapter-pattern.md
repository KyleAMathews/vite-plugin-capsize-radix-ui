# Adding a component-library adapter

This is how the Mantine adapter (`src/typography/mantine.ts`) was built. Follow
the same pattern for the next library, such as Chakra UI or Ant Design.

## Files to add

- **`src/typography/<library>.ts`** exports `create<Library>ThemeOptions(typography, { className, density })`.
  - For an unready theme, it returns `{ status: "unverified", missingSizes }`.
  - Otherwise it returns `{ status: "ready", rootProps, portalProps, css, stylesheets }`, plus whatever the library itself takes, such as a theme object.
  - It imports neither the library nor React. Its output is CSS, so it works without JavaScript, including SSR and a compiled CSS file.
- **`package.json`** gets an `exports` entry `./typography/<library>` and a `tsup` entry.
- **`example/package.json`** gets the library, pinned exactly. The oracle fixtures bundle it from there.

## How the CSS is built

1. **Start from the core.** Use `typography.toString({ scope, density })`, the core's scoped CSS with the `css` adapter. It supplies the root tokens (`--type-size-N`, `--type-line-height-N`, `--type-heading-line-height-N`, `--type-space-N`, `--type-rhythm`), the prose roles and the emphasis normalization.
2. **Bind the library's own theme variables to those tokens inside the scope.** For example, `--mantine-font-size-sm: var(--type-size-2)`. The variables resolve at the scope, so the core's responsive breakpoints carry through, and the library's size props keep working.
3. **Give each text component the face normalization.**
   - Spread `typography.fontStyle(heading, px)` for the face context.
   - Set `--type-reference-size` to the component's own size variable.
   - Set `font-size: calc(var(--type-reference-size) * var(--type-font-scale))`, which is `activeFontSize`.
   - Headings use `fontStyle(true, …)` and the heading family.
4. **Controls take the control faces, as every adapter's do.**
   - Use `nativeFontSizeTokens()`, `sourceWeightContext("button" | "input")` and the `--type-font-<owner>-ratio` variables.
   - The library's frames (heights, paddings) stay its own.
5. **Text inputs.**
   - The editor's line-height is `typography.inputLineBoxCSS(step)` at the step its size maps to, or `normal` when that's unverified.
   - Hold a fixed-height editor with `height: auto` and `min-height`/`max-height`, so Chromium keeps the authored line-height.
   - The frame stays the library's: a taller line box spills past the content box, which does not clip.
   - Add `position: relative; top: var(--type-input-offset, 0px)`, the runtime cap offset, and `font-family: var(--type-input-family, inherit)` when `typography.inputSourceStatus` has a ready binding.
6. **Selectors** use the library's stable class names (Mantine's `mantine-*-root`, not its hashed `m_*` classes), plus its `data-size` and `data-order` attributes. Each carries the scope class, so it beats the library's single-class rules in either load order, or when the library's CSS is in a cascade layer.

## Oracles to extend

- **`oracles/input-line-box.oracle.test.ts`:** add the library's text input as a host in the fixture, in `framed`, and in `hostEditorHeight` with its editor height.
  - Apply the library's global baseline (for example `box-sizing`) to its own section only, so it doesn't change the other hosts on the page.
  - Every host must produce a sample.
- **A new `oracles/<library>-integration.oracle.test.ts`**, modeled on the Mantine one.
  - It renders real components beside the library's own prose roles (`p`, `h1`–`h6` and inline `code` inside the `.typography` scope), which are the references.
  - Its laws:
    - **roles:** body, sizes and headings;
    - **control frames:** the library's own heights, whatever the input line box;
    - **emphasis:** `strong` and `em` keep the surrounding size.
  - Every element is required, and each law has a calibration that fails.

Work RED first. Run each oracle without the adapter's library layer, show that it fails, then add the layer.

## Laws every adapter keeps

| Law                                                                                                                                                                   | Decision      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| The reference scale, fonts, leading and rhythm                                                                                                                        | 2026-11-21/23 |
| Native controls keep their frames                                                                                                                                     | 2026-11-22    |
| Bold and italic keep the font designer's sizing                                                                                                                       | 2026-12-08    |
| The input line box is max(theme line height, the face's normal line box in every engine, the smallest box covering the face's ascent line in each engine's placement) | 2026-12-07    |
| A fixed-height host keeps its content box, with the line box centered in it                                                                                           | 2026-12-11    |
| A taller line box spills into the padding (no padding trade)                                                                                                          | 2026-12-12    |
