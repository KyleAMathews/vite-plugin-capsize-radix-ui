# Experimental typography preview

**0.3.0-preview.20261126.1** is an opt-in working snapshot for real-app testing. APIs and output will change. The package root remains the original Vite plugin; import the new engine from `/typography`.

Install the engine with your package manager:

```sh
pnpm add https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261126-01/vite-plugin-capsize-radix-0.3.0-preview.20261126.1.tgz
```

## Radix quick start

Load your font-face stylesheet and Radix CSS first. Numeric leading needs no browser measurement pass:

```tsx
import { Typography, type CodeFontAnchor } from "vite-plugin-capsize-radix/typography"
import { createRadixThemeOptions } from "vite-plugin-capsize-radix/typography/radix"
import { Theme, Button } from "@radix-ui/themes"
import "@radix-ui/themes/styles.css"
import fonts from "./font-evidence.json"

const typography = new Typography(
  {
    baseFontSize: "16px",
    baseLineHeight: 1.45,
    headerLineHeight: 1.1,
    scaleRatio: 2,
    bodyFontFamily: ["Work Sans", "sans-serif"],
    headerFontFamily: ["Work Sans", "sans-serif"],
  },
  { fonts: fonts as CodeFontAnchor[] }
)
const integration = createRadixThemeOptions(typography)
if (integration.status !== "ready")
  throw new Error("Missing line-height evidence")

export function App() {
  return (
    <Theme {...integration.rootProps}>
      <style>{integration.css}</style>
      <article className="type-prose">
        <h1>A theme in your app</h1>
        <p>Text follows the same relationships.</p>
      </article>
      <Button>
        <span className="type-control-label">Continue</span>
      </Button>
    </Theme>
  )
}
```

Apply `integration.portalProps` to each portalled popup. Adapters return CSS/configuration; they do not load fonts or mount themselves. Numeric and Inter-reference `normal` leading compile synchronously for SSR, with no browser measurement or client runtime. An explicit `InterReference` snapshot is optional for browser-specific calibration. Heading leading defaults to1.1.

## Measure your font sources

This release adopts the provisional apparent-size model: actual lowercase height contributes5/8 and frequency-weighted visible glyph width contributes3/8 to a geometric score referenced to Inter. Width is measured from outlines, not advances or ink mass. This does not make wrapping equal. The third human study remains frozen; its results may revise the model. See [the sizing law](docs/apparent-size-law.md).

**Remeasure existing font evidence.** Old x-height-only records remain accepted but cannot verify the new score; they retain ordinary physical CSS sizing. Use this asynchronous Node-only helper on every exact static weight/style you load:

```js
// measure-fonts.mjs — run at build time
import { readFile, writeFile } from "node:fs/promises"
import { createHash } from "node:crypto"
import { measureFontSource } from "vite-plugin-capsize-radix/typography/build"

const fonts = []
for (const weight of [400, 700]) {
  const bytes = await readFile(`public/fonts/work-sans-${weight}.woff2`)
  const result = await measureFontSource({
    family: "Work Sans", weight, style: "normal", instance: "static", bytes,
    resource: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
  })
  if (result.status !== "ready") throw new Error(result.reason)
  fonts.push(result.measurement)
}
await writeFile("font-evidence.json", JSON.stringify(fonts, null, 2))
```

Bundle that JSON with your app and load the matching font files separately. The TypeScript assertion in the quick start restores the literal types widened by JSON imports; use it only for data produced by the build helper, not untrusted input. The helper does not fetch or register fonts. Missing corpus glyphs, unsupported instances and incomplete evidence stay unverified. Font assets are not shipped with this package. Inline code keeps its existing0.92 relationship to the surrounding actual lowercase height; code blocks use the general apparent-size model and their own size/leading controls.

## Spacing and integrations

`rhythm(1)` and `--type-rhythm` equal normalized `baseFontSize`; paragraph gaps default to one body size. Every output emits `--type-space-1` through `--type-space-9`, plus reference size, line height and prose relationship tokens. Base UI also emits `--space-1` through `--space-9`. Native framework step relationships and density are preserved. Line-height changes do not change gaps. Lists and quotes use1.5rhythms of inset; prose tables use1rhythm inline and0.75vertically. See [spacing tokens](docs/spacing-tokens.md) and [Base UI spacing](docs/base-ui-spacing.md).

Radix, MUI, Base UI and shadcn adapters compile the same typography model. They do not load fonts or mount styles themselves. Raw CSS font-size remains physical; library theme settings, component size props and `typography.scale()` provide normalized reference sizes. Arbitrary CSS overrides do not promise normalized placement/protection.

## Responsive and paragraph recipes

The same authored theme now compiles cumulative viewport or named-container
minimum-width patches during SSR. Native roles, leading and spacing follow the
same query in all four adapters. `theme.atWidth(width)` returns an explicit
scalar diagnostic snapshot with the same evidence. Paragraph mode chooses gap
or first-line indent; continuing paragraphs replace their implicit gap, while
structural spacing and explicit native margins remain. The DevTools panel
edits both recipes and preserves unrelated settings. See
[responsive recipes](docs/responsive-recipes.md) for API, container wrappers,
SSR and nested composition limits.

## DevTools and inspection

The optional standalone package bundles Radix and its runtime dependencies. Only React/React DOM18or19 are peers:

```sh
pnpm add https://github.com/KyleAMathews/vite-plugin-capsize-radix-ui/releases/download/typography-next-preview-20261126-01/typography-next-devtools-0.3.0-preview.20261126.1.tgz
```

Import `typography-next-devtools/styles.css` for the complete scoped panel/menu styles. Existing engine `/typography/devtools` imports also bundle Radix. DevTools edits host-owned theme data; regenerate your adapter output when it changes. See [DevTools](docs/devtools.md).

The read-only MCP server remains a separate local workspace. It now accepts current appearance records and optional prepared-input metadata, preserves supplied provenance, and exposes `inputSourceStatus` at root/context/proposal boundaries. A ready binding describes supplied artifacts; it does not certify live browser paint. See [MCP](docs/mcp.md). The included [theme skill](skills/typography-theme/SKILL.md) uses the same model and diagnostics.

## Prepared native inputs

Optional build helpers prepare static input fonts and complete-family bindings while preserving outlines, advances, shaping and source provenance. Supply serialized family results as `inputSources` alongside `fonts`. Only supported native text-input paths select these aliases; ordinary prose/code retain their original families. See [font sources](docs/font-sources.md).

The demo prepares76normal faces. All four integrations can use prepared native
input sources. Shadcn's observer preserves its decorated border and redistributes
existing vertical padding; insufficient padding remains explicitly unverified.
Prepared status is separate from finite loaded paint/editing evidence.

## Entry points

- `/typography`: engine, profiles, diagnostics and typography.js-style helpers.
- `/typography/radix`, `/typography/mui`, `/typography/base-ui`, `/typography/shadcn`: optional adapters.
- `/typography/browser`: optional Inter-reference measurement and native-input collaborator.
- `/typography/devtools`, `/typography/devtools.css`: controlled React editor with bundled Radix.
- `/typography/inspection`: read-only project inspection.
- `/typography/build`: Node-only measurement/source helpers.

React and Radix remain optional peers for core usage. Numeric and default Inter-normal leading compile synchronously during SSR without browser measurements or client JavaScript. Default heading leading is1.1. An explicit custom InterReference snapshot remains optional and retains exact-size validation.

## Updated in preview .2

The adopted typography.js prose defaults now restore body sizing/leading on tables,
normalize bold definition/table headings and their inline code, decorate plain
abbreviations and remove terminal child gaps through wrappers. Shadcn native
medium-weight utilities select the matching source/code packet instead of
inheriting a regular-weight correction.

The local demo uses generated spacing tokens throughout its themed layouts and
complete source roles across all four integrations. Its comparison consumes the
apparent-size adjustment once; retired cap-height and mobile raw-size overrides
are removed. The expanded semantic specimen exercises generated prose defaults.
These demo changes do not introduce a new perceptual sizing model.

Current evidence includes174fresh real-App checks,73common-wrapper checks,
114decoration checks,98explicit-weight client/server checks and1225body-rhythm/
prose neighbors. The broad Journal/prose sweep passed576rows per Chromium,
Firefox and WebKit across12themes and4integrations. Seventeen saved-source
regressions fail their intended registered laws. Automatic mutation transport
into external Vite bundles still has3recorded gaps; direct source replay is
separate evidence. See [demo adoption and limits](docs/demo-typography-audit.md).

## Validation and limits

The new appearance slice passes1822core checks and rejects17targeted faults. MCP source handoff passes198inspection and321schema/SDK checks and rejects7targeted faults; actual built stdio receives all39demo families,152anchors and39prepared groups. The demo capability oracle passes7checks and rejects a rebuilt replay of its original cap-height-adjust gate.

The refreshed Radix smoke passes in Chromium158, Firefox157 and WebKit26.5:39fonts×2sizes×2leading modes,312control-paint pairs per engine, interactions and mobile layouts. MUI passes that sweep in Chromium and Firefox. WebKit/MUI retains a strict forced-overflow clipping counterexample: Josefin Sans18.5, normal leading, button Å ring loses three dark pixels. The live MUI button uses visible overflow: the ring survives outside its colored frame, where background contrast can be poor. The stress fixture forces clipping on its clone; this is not universal native-frame paint certification. The counterexample remains recorded, with no loosened pixel threshold or enlarged component frame.

This is experimental, **not a stable compatibility release**. Critical layout still needs modern `text-box`, `@scope`, cap/lh units and typed custom properties. The stable browser-floor lint remains RED. The obsolete demo requirement for cap-height `font-size-adjust` has been removed; that does not make the other CSS broadly portable. Windows, actual Safari, arbitrary scripts, variable/real-italic/CFF sources, caret appearance, fallback transitions and exhaustive control paint remain unverified. Mixed bare-list composition is also unfinished.

The tag identifies the repository base commit. Each tarball's `SNAPSHOT.json` identifies its actual uncommitted source/build snapshot. No source changes were committed or pushed for this release. The frozen human studies are neither changed nor included.


Preview20261124.3 adds the Base UI inner-editor clipping repair, corrects padded
content-box frame fitting, scopes frame lookup to theme boundaries, and protects
overlapping observer lifetimes. The actual demo paint matrix passes92checks in
each engine; keyboard/restoration checks pass all three. Caret capture is verified
in Chrome/WebKit and remains unverified in Firefox because the plain native-input
control also fails. Shadcn decorated-input protection remains pending.

## Preview20261124.4

Includes the shared frame-focus repair, shadcn protected decorated editors,
responsive SSR recipes, exclusive paragraph modes, DevTools controls and MCP
query/evidence forwarding. All three installed browser engines receive the
responsive/paragraph relationships; coverage remains bounded to the recorded
fixtures. Current fonts, weights, native control variants and environment limits
are described in the release audit. Firefox caret screenshot capture remains
unverified; the ordinary native-input positive control also fails that sensor.
Stable browser compatibility and cross-OS certification remain open.

## November 26 update

Native controls now preserve their size and inherited font requests, including Heading/Text sizes, Em/Strong/Quote overlaps, and responsive ancestor changes. Inline code tracks the correct source context. Responsive Heading and block Text also update configured line height and exterior protection; inline Text keeps its inline box. Raw CSS sizes, explicit leading, and code-block settings retain their existing priority.

The final source passes 296 native sizing/layout checks, 271 rendered lifecycle checks, and 35 package-entry checks. Types, targeted lint, and engine, standalone DevTools, and demo builds pass. Independent reviewers checked each slice and the final lifecycle evidence. All 63 frozen study files are unchanged. These are bounded checks, not complete browser or glyph certification.

The original 50× raw CSS target remains unmet. The fixed three-snapshot fixture emits:

| Adapter | Raw CSS bytes | Gzip bytes |
| --- | ---: | ---: |
| Radix | 1,039,374 | 69,854 |
| Base UI | 117,066 | 9,506 |
| shadcn | 313,260 | 20,792 |
| MUI core + native SSR | 2,131,186 | 90,372 |

Some correctness repairs add CSS compared with the earlier incomplete implementation. Minifiers do not close the remaining size gap. Stable browser compatibility is still blocked: the unchanged support floors produce 1,566 findings across 23 fixtures. The increase from the earlier 1,206 counts repeated declarations for the same unsupported features, not new feature requirements.

The Em/Quote native `1.25` leading policy remains open: preserving the literal and preserving its Inter-equivalent period differ after normalization. No new leading policy was silently chosen. Broader platform/fallback/native-input coverage and marker-free mixed-font period verification remain open. See the separate audit for exact source, finite histories, preserved failures, exclusions, and review evidence.
