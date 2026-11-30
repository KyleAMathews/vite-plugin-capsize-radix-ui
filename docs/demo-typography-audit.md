# Demo typography and spacing

The preview uses the current Typography compiler and the Radix, MUI, Base UI and
shadcn adapters. Layout spacing consumes `--type-space-1` through
`--type-space-9`; prose consumes the generated body-size rhythm and block gap.
The small host bridges translate the demo's common props into each host's
components. They resolve complete font, reference-layout and inline-code packets;
assigning a raw reference-size token to `font-size` is not equivalent.

## Ownership

| Area                                                     | Source of sizing and spacing                                                                         |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Workspace cards, headings, tables, actions, footer       | Generated spacing tokens and normalized component text roles                                         |
| Project name and description                             | `.type-flow` with a token gap; both lines retain profile compensation                                |
| Journal paragraphs, headings, lists and quotes           | Generated `.type-prose` defaults                                                                     |
| Quote rule                                               | Decoration positioned in the existing prose inset; no additional text padding                        |
| Inline code                                              | Automatic 92% actual lowercase matching from the surrounding source face                             |
| Preformatted code                                        | Independent code-block size/leading; horizontal scrolling                                            |
| Context examples                                         | Independently compiled named contexts; body-spacing or explicitly selected line-height-spacing token |
| Reference comparison                                     | `scale()` once; ordinary unnormalized Inter alongside it                                             |
| Editor and outer lab                                     | Intentionally fixed Inter typography and layout, isolated from preview changes                       |
| Measurement labels                                       | Fixed Inter, to keep the instrument readable while changing fonts                                    |
| Borders, radii, artwork, icons and native control frames | App/component decoration and geometry, separate from layout gaps                                     |

The specimen includes plain semantic paragraphs, emphasis, nested lists with
paragraphs, a wrapped quote, a definition list, a table, code/kbd/samp, a code
block, abbreviations, subscripts, superscripts and a rule. These use generated
prose rules rather than a separate specimen typography stylesheet.

Native controls retain their host's size relationships. For example, the demo's
common medium action maps to a medium MUI control, a Radix size2 control and the
pinned shadcn default control; these need not have equal nominal font sizes.
Base UI has no prescribed typography scale; its decorated control inherits the
selected body role. An explicit native weight must select the matching source
packet. Missing exact-face evidence remains unverified and uses ordinary physical
sizing rather than borrowing another weight's correction.

## Compatibility and adoption

This is the current typography.js-shaped engine, with the adopted prose defaults
from the original library. It is not full legacy API compatibility. The intentional
differences and source are in [the prose port](legacy-prose-port.md).

The GUI exercises font/size/leading/scale/profile changes, themes, component hosts,
coverage and context examples. APIs also support custom weights/colors,
`blockMarginBottom`, independent code-block settings and adapter density; those
are not all GUI controls. The Journal uses the root theme; the separately compiled
article context is demonstrated in the context specimen. `adjustFontSizeTo`,
legacy string-valued `blockMarginBottom`, plugin/override hooks, Google Fonts
loading and global normalize.css are not implemented compatibility promises.

## Regression checks

- `oracles/demo-support.oracle.test.ts` runs the actual built App. It checks
  comparison source identity and once-only sizing, spacing-token updates, complete
  app roles, profile-independent composition and vanilla prose receiving.
- `oracles/demo-mui-reference.oracle.test.ts` checks the real common wrappers,
  including explicit regular/bold weights and normal/italic inline code through
  font/size updates in managed, standalone and nested roles.
- `demo/test-prose.cjs` checks mounted Journal flow and core prose receiving in
  Chromium, Firefox and WebKit, all twelve themes, all four integrations,
  16/20px sizes, 390/1440px viewports and three block-gap multipliers.

Settled measurements wait for fonts and native CSS transitions. Native Inter
`line-height: normal` is compared with an independent ordinary Inter control;
its platform-rounded line spacing need not equal the compiler's explicit
font-file-derived numeric line height. Each App law runs a fresh receiving lifecycle for every driver invocation,
including repeatability checks, and retains errors and cleanup diagnostics.

These finite checks do not establish every component/prop combination, universal
glyph paint, older browser support or cross-OS behavior. Automatic mutation
transport into external Vite bundles remains a known tooling limitation; saved
source faults must be replayed in fresh processes and restored afterward.
