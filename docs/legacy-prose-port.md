# typography.js prose behavior

The new compiler now includes the content defaults from typography.js's
`packages/typography/src/utils/createStyles.js`, scoped beneath `.typography` at any depth.
Source: [typography.js v0.16.24, commit 497b7128](https://github.com/KyleAMathews/typography.js/blob/497b7128fa4d00b2a9db3a473b8096d11f3fa85f/packages/typography/src/utils/createStyles.js).

Headings follow typography.js's sizes in the default theme: h1–h6 at
`scale(5/5)`, `scale(3/5)`, `scale(2/5)`, `scale(0)`, `scale(-1/5)` and
`scale(-1.5/5)`, each with `headerLineHeight`. The Radix adapter keeps Radix's
token steps. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the
default scale is typography.js's; Radix's token steps apply only with the
Radix adapter; each adapter follows its host's scale. One difference stays on
purpose: `scale()`'s returned line height is the size times the leading, while
typography.js rounded it up to whole or half rhythm lines. Decision by Kyle
Mathews (GitHub KyleAMathews), 2026-12-12: "we're not trying to do vertical
rhythm here so the snapping isn't useful".

The spacing unit is the normalized body font size, independent of measured
Inter `normal` or numeric line height. `blockMarginBottom` multiplies that unit. Indentation and table
padding use the rhythm itself, independently of the block margin setting.

| Relationship                                              | Generated behavior                                                                                                                 |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Content blocks, including headings and lists              | Reset browser margin/padding; one chosen block gap below                                                                           |
| List indentation                                          | 1.5 body rhythms, with markers outside                                                                                             |
| Adjacent list items                                       | Half the chosen block gap                                                                                                          |
| Nested lists, and paragraphs inside list items            | Half the chosen block gap                                                                                                          |
| Final children of lists, quotes, descriptions and figures | No trailing child margin                                                                                                           |
| Quote indentation                                         | 1.5 body rhythms on either side                                                                                                    |
| Tables                                                    | Body font/line-height reset, collapsed borders, full width, tabular numerals, 1-rhythm inline and .75-rhythm vertical cell padding |
| Table cell border                                         | Subtract the 1px border from lower padding                                                                                         |
| Table edge cells                                          | Remove outside horizontal padding                                                                                                  |
| Horizontal rules                                          | Subtract their 1px height from the lower gap                                                                                       |
| Images                                                    | Fit their container and preserve aspect ratio                                                                                      |
| Inline emphasis and definition/table headings             | Use the theme's bold weight                                                                                                        |
| Abbreviations                                             | Dotted underline and help cursor                                                                                                   |
| Subscript/superscript                                     | Smaller, raised/lowered, without increasing line height                                                                            |
| Code                                                      | Theme code family; 92% of normalized surrounding lowercase height; independent pre sizing                                          |

The port adapts these details to the new geometry. Lists and blockquotes
receive the same outer text-box normalization as paragraphs. Their child
paragraphs and nested lists do not receive another exterior reserve. The last
list item has no extra trailing margin, making a list's external gap agree
with an adjacent paragraph. These rules work for native CSS and Radix output.

Inline code uses 92% of the source role's actual shaped lowercase x height,
using exact font-resource anchors. This supersedes the provisional .8em rule.
Preformatted code has separate reference-size and line-height controls; its
initial size remains .85 times body size. Inline code and sub/sup do not enlarge
the requested line height.
List markers have zero line height so Firefox cannot enlarge normalized
list lines with an extra marker strut; their font size still inherits.
Modern logical properties replace physical directions. List markers have zero line height so Firefox cannot add an extra strut to
a normalized line. Their font size and normalized glyph scale still inherit.
Native font kerning,
ligature and tabular-number properties replace legacy prefixed feature flags.

The current scale steps, explicit line-height rules and Inter normalization
remain the new engine's contract. This does not add the rest of
normalize.css, forced page scrollbars, old rhythm snapping or the old integer
font-size parsing. The plain-CSS stylesheet does carry typography.js's base
reset (`html` box-sizing border-box, everything else inheriting it, and
normalize's `body { margin: 0 }`), with `baseReset: false` to leave it out
and `includeNormalize: false` to drop the body margin, as in typography.js;
the adapters keep their host's reset (decision by Kyle Mathews, GitHub
KyleAMathews, 2026-12-12). The prose rules weigh only their element part, as
typography.js's bare element rules did, so a site's class rule sets a prose
heading's or paragraph's margins and size. typography.js's `plugins`,
`overrideStyles` and `overrideThemeStyles` are supported (decision by Kyle
Mathews, 2026-12-12; see `src/typography/theme-overrides.ts` and
docs/gatsby-migration.md), with the theme's own `rhythm` and `scale`. Demo-specific quote colors, inline-code
backgrounds and article metadata spacing stay in the demo stylesheet.

## Oracle design and verification

The preservation relation is reconstruction of the sourced prose spacing
relationships at `Typography.toJSON()`, plus browser observations of actual
flow. The user request to copy typography.js's tested content details supplies
the authority for this port. The previous half-rhythm heading-bottom rule and
quarter-rhythm list-start rule are replaced by the sourced uniform block gap
and half-gap list-item spacing.

The model-change trigger required design grammar. Its parts are: authored
rhythm/block multiplier (spacing), adapter/scope (receiving boundary), complete
normal reference inputs (reference readiness), a source-derived declaration
table (numeric/keyword predictions), and public stylesheet/error observations.
Zero block spacing distinguishes indentation from spacing. Fractional normal
spacing distinguishes actual reference resolution from default numeric
leading. CSS/Radix and custom scopes distinguish the receiving paths.

One reset table supplies block margins and zero padding. Separate normalized
body styles supply geometry. More explicit paragraph/list margin rules would
repeat the reset, while per-item profile padding would enlarge every list gap.
The chosen representation keeps one outer reserve for each list or quote.
Mutation checks exposed duplicated paragraph/list-group margin declarations;
those declarations were removed because the reset already supplies exactly
their visible margins. This simplifies emitted CSS without changing those
flow relationships. The schema oracle observes the new canonical reset;
browser checks independently observe the resulting gaps.

The new prose oracle failed on unchanged production before implementation.
Neighboring oracles remained green. The final run includes authored lost-rule
mutants and mutants restoring the original heading/list geometry mistakes.
The original real-browser checks covered six themes, two sizes, two viewport widths and three
block multipliers, including wrapped items, nested lists, Markdown paragraphs,
quotes, code, sub/sup, tables and rules. These are finite flow observations;
they do not establish safety for every glyph, fallback font or writing mode.

## Demo adoption audit, November 24

The demo now consumes the generated spacing tokens in its themed layouts and
uses the prose defaults directly in Journal and the semantic specimen. Table
resetting includes the complete body source/code packet without exterior
profile padding. Definition/table headings select the bold source and code
packet; plain abbreviations receive the same treatment as titled ones.
Terminal cleanup reaches descendants through wrappers inside quotes, lists,
descriptions and figures. This scoped container policy does not add the old
global `p *:last-child` selector. See [demo ownership and checks](demo-typography-audit.md).
