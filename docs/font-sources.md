# Optional build-time font sources

`vite-plugin-capsize-radix/typography/build` is a Node-only entry. It compiles
one exact, measured static WOFF2 face into an isolated CSS `@font-face` alias.
It neither fetches a font nor installs it in a browser. The ordinary CSS-only
Typography API remains available.

```ts
import { createHash } from "node:crypto"
import { readFile, writeFile } from "node:fs/promises"
import { compileFontSource } from "vite-plugin-capsize-radix/typography/build"
import type { CodeFontAnchor } from "vite-plugin-capsize-radix/typography"

// These measurements must describe these exact bytes, weight and style.
// xHeight is the actual lowercase x outline height, not a guessed font-table value.
async function emitSource(file: string, measured: CodeFontAnchor) {
  const bytes = await readFile(file)
  const resource = `sha256:${createHash("sha256").update(bytes).digest("hex")}`
  const result = compileFontSource({
    family: measured.family, weight: measured.weight, style: measured.style,
    instance: "static", resource, bytes,
    descriptors: { display: "swap" },
  }, [measured])
  if (result.status === "unverified") return result
  await writeFile("generated-font.css", result.css)
  return result
}
```

A ready artifact contains `family`, `css`, `scale`, `fontSizeAdjust: "none"`
and the original requested face in `provenance`. The CSS embeds the original
bytes unchanged and applies the current Inter-referenced normalization once
with the `size-adjust` descriptor. Consumers must apply the returned family
and `font-size-adjust: none` together. Keep the authored CSS font size and
line height; do not multiply them by `scale`. Source normalization does not
replace the existing separate inline-code balance or reference-layout helpers.

The source compiler does not yet wire aliases into Typography themes, component
adapters or code-role mappings. Applying the alias alone is not a complete
integration. Keep source provenance associated with the original face when
composing those consumers. A ready artifact describes generated CSS, not a
certificate of successful browser loading, repertoire coverage or unclipped paint.

Exact matching requires one measurement with matching resource SHA256, family
(case insensitive), numeric weight and normal/italic style, without synthesis.
The helper checks supplied measurements and byte identity; it does not parse the
font to independently authenticate those measurements. Use actual outline
measurements from the exact font instance. The oracle fixtures use the fontkit
parser supplied with Capsize's unpack tooling and the shaped lowercase x bounds.

Supported structured source descriptors are `display`, nonempty `unicodeRanges`
(inclusive numeric start/end), and independent nonnegative percentage
`ascentOverride`, `descentOverride`, `lineGapOverride`. These percentages retain
their original pre-scale meaning. A pre-existing `sizeAdjust` other than unity
needs separate measurement composition and returns unverified. Font subsets
must retain their source ranges; a Unicode range is not evidence of ink bounds.

Missing bytes, hash mismatch, missing/ambiguous/wrong measurements, synthetic
faces, invalid metrics, variable/collection instances and unsupported prior
adjustments return `{ status: "unverified", css: "", reason, requested }`.
The initial helper accepts supplied static WOFF2 assets; it does not convert
other formats, select variation coordinates, aggregate families, create a
runtime registry, rewrite vertical metrics or prevent fallback reflow.

The current provisional sizing algorithm is described below; the human studies remain frozen. Evidence lives in
`docs/evidence/font-source-compiler-20261123/`; browser receiving is bounded to
the exact listed fonts, sizes and engines, independently of native-input paint.

## Native text input protection

For a new asset-backed integration, use `prepareStaticFontFamily` below. It
incorporates protective vertical metrics into the **same final file** used for
ordinary text and controls. Its `binding.input` is selected automatically by
Typography and adds no font registration or companion resource. Original source
bytes are build inputs; do not also register them under the active family name.

`prepareNativeInputSource` and `prepareNativeInputFamily` remain low-level,
input-only preparation APIs for existing integrations. They do not normalize a
whole theme or provide the shared ordinary/block/input handoff. In particular,
registering their output alongside an original face creates two resources; that
is not the single-resource setup documented here. `compileFontSource` remains a
separate byte-preserving CSS compiler.

Use `observeControlInputs(scope)` after mounting adapter controls, and dispose it
with the scope. It aligns loaded editable text within the existing frame and
reports insufficient padding or missing evidence. Keep authored sizes, line
heights and control dimensions. `inputSourceStatus` describes exact binding
metadata, not observed browser paint. Missing/conflicting faces stay unverified;
a nearby weight or style cannot supply their evidence. See the
[component integration guide](component-integrations.md) for mounting and cleanup.

Preparation does not certify every glyph, script, italic/variable source,
placeholder, caret, loading transition or operating system. Keep exact source
provenance and the font's redistribution license with deployed assets.

## Provisional apparent-size normalization

`baseFontSize: "16px"` means a familiar Inter-reference apparent size. The
current experimental candidate combines actual lowercase x outline height
(62.5%) and frequency-weighted mean visible glyph width (37.5%) as a geometric
score. A uniform em scale matches that score against Inter regular. It does
not match advances, stretch glyphs, equalize stroke darkness, or change authored
line height, spacing, profile reserves or control frames. Different fonts may
still wrap differently. Actual lowercase heights now vary across fonts.

The versioned measurement is `appearance: { metric: "latin-prose-ui-v1",
meanGlyphWidth }`, with width in the same design units as x-height and
units-per-em. It measures glyph bounding boxes, excluding sidebearings, spaces
and punctuation, frequency-weighted by the fixed 238 ASCII letters/digits in
the corpus defined in `src/typography/font-normalization.ts`. The reference is
Inter regular resource `sha256:8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc`:
x-height1118, mean width214949/238, units-per-em2048. Do not substitute average
advance width, an unweighted alphabet, or font-table x-height.

Existing saved anchors without `appearance` remain accepted as input data but
normalization is **unverified** and retains ordinary physical CSS sizing. Remeasure
the exact supplied static assets at build time; the theme settings stay the same:

```ts
import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { measureFontSource } from "vite-plugin-capsize-radix/typography/build"
import { Typography } from "vite-plugin-capsize-radix/typography"

const bytes = await readFile("./fonts/body-regular.woff2")
const measured = await measureFontSource({
  family: "Body", weight: 400, style: "normal", instance: "static", bytes,
  resource: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
})
if (measured.status === "unverified") throw new Error(measured.reason)
const theme = new Typography({ bodyFontFamily: ["Body"] }, {
  fonts: [measured.measurement],
})
```

Supply each requested weight/style independently. `measureFontSource` is an
asynchronous Node-only helper; it does not fetch, register, modify or synthesize
font files. A source missing any required corpus glyph stays unverified.
Compilation and SSR need no browser measurement or runtime JavaScript.

Inline code follows the surrounding normalized font's actual lowercase height,
then retains the existing0.92 visual subordination. Independently sized code
blocks use the general blended score. A compiled `size-adjust` alias already
contains normalization: use its returned family at authored nominal size; do
not apply the physical-size correction a second time. Shared input faces use the same final measurements and physical-size correction
as the ordinary prepared face.

This candidate is provisional, informed by two observers and the first two
studies. Applying it to other weights/styles is extrapolation. The third study's
protocol, assets, coefficients and exports remain frozen for independent
validation. See [the law delta](apparent-size-law.md).


## Experimental asset normalization

`prepareStaticFontAsset` and `prepareStaticFontFamily` are optional Node build
helpers. They prepare supplied font bytes and measure the final files. CSS-only
normalization remains available with hosted fonts or when you do not control the
assets. Neither helper changes the theme API or selects a new default backend.

Use the family helper for regular, bold and italic faces. It returns one CSS
family alias for the supplied set, while each file keeps a distinct private
embedded identity. Missing faces remain missing evidence; duplicate weight/style
slots, including separate subsets for one slot, return `unverified`.

```ts
import { Typography } from "vite-plugin-capsize-radix/typography"
import { prepareStaticFontFamily } from "vite-plugin-capsize-radix/typography/build"

// assets contains local bytes plus their SHA-256 resource identities,
// one authored family label, weight, style and instance: "static".
// originalMeasurements contains exact source-file outline measurements.
const prepared = await prepareStaticFontFamily(assets, {
  strategy: "experimental-upm-v1",
})

if (prepared.status === "ready") {
  // Serve each face.asset.bytes and register it under prepared.family,
  // preserving its weight, style and any supplied Unicode ranges.
  // When prepared.block is ready, register that metrics view under
  // prepared.block.family using the SAME face URL and the returned
  // ascentOverride/descentOverride/lineGapOverride descriptors.
  // No second block or native-input file is emitted or served.
  const typography = new Typography(
    {
      // Theme and DevTools labels remain the authored names.
      bodyFontFamily: [assets[0].family],
      headerFontFamily: [assets[0].family],
      baseFontSize: "16px",
      baseLineHeight: 1.45,
    },
    { fonts: originalMeasurements, preparedSources: [prepared.binding] }
  )
  // Install the registration rules and typography.toString().
}
```

The helper does not fetch, write or register files. Serve the exact returned
bytes and use the returned final measurements. The ordinary registration has no
`size-adjust` or vertical metric overrides. The block registration uses the same
URL with the returned metric descriptors; do not apply its overrides to the
ordinary registration. Typography applies the remaining physical-size correction
from final measurements. Code fonts need their own exact measurements.

Choose one build strategy per deployed face. `experimental-upm-v1` changes the
integer units-per-em and needs only a small residual CSS correction.
`css-normalization-v1` preserves units-per-em/outlines and uses ordinary CSS
`font-size` normalization. Both integrate protection into one final file and
preserve authored size, line height, spacing and control frames. Hosted fonts
without supplied bytes can still use CSS-only normalization; this does not
prepare or verify their native-input paint.

For a single face, `prepareStaticFontAsset` returns `asset`, `measurement`,
`residualCorrection`, original `provenance` and original/prepared byte counts.
The family result returns `family`, `faces`, `measurements` and a portable
`binding`. Pass it in constructor metadata as `preparedSources` alongside original
`fonts`; themes keep authored names while all roles, named contexts and responsive
snapshots resolve the registered final face and its final measurements internally.
Missing real faces remain unverified. Explicit synthetic oblique evidence follows
only its exact original source. Conflicting or invalid metadata retains the CSS
route with visible provenance; it cannot borrow an unsupplied face.

The family helper returns a `block` CSS metrics view in `binding.block`, plus a
shared `input` binding in `binding.input`. Every view of a weight/style identifies
**the same final bytes and resource hash**. Serve that file once at one stable URL;
ordinary and block `@font-face` registrations must reuse it. The block alias has
explicit symmetric ascent/descent and zero CSS line gap. Returned asset
`descriptors` use percentage numbers (for example `96.875` emits `96.875%`);
`binding.block.faces[].metrics` uses em ratios (the same value is `0.96875`). The physical file keeps
protective internal metrics for native input paint. No extra block binary, input
binary or runtime parser is needed. Automatic input binding emits no additional
`@font-face` rule. Old separate-block metadata without its matching CSS metrics
context is unverified.

The compiler uses ordinary faces with native `text-box` trimming where supported.
For supplied complete body, heading and code stacks, its conditional CSS uses the
block metrics view and a portable exterior-trimming representation in the tested
Chromium/Gecko fallback. Ordinary control frames/editors use that same primary
resource; separately
wrapped labels can use the block channel. Context and responsive source selection
remain CSS/SSR operations, without browser measurement or a new theme flag.
`blockSourceStatus` exposes exact binding/provenance or an unverified reason.
Absent, inconsistent or incomplete role variants preserve ordinary output; they
do not establish portable block geometry. Generic fallback stacks are still
fallbacks, and a ready artifact does not certify that its file loaded.

This path has bounded macOS receiving in real Chrome125, Firefox153 and modern
WebKit. It does not remove other CSS requirements, including `@scope`, or settle
independently requested larger inline leading. Routine older-browser/platform
receiving and fallback loading remain separate work.

`preparedSourceStatus` reports binding facts, not live download or paint status.
`fontFamily(role)` returns the concrete rendering stack for `body`, `heading` or
`code`. `fontFace(role, { weight, style })` returns exact active evidence or
undefined; its family is logical and its resource is final. Canvas consumers
should use the resolved rendering stack for CSS font selection.

The explicit-private-family/`fonts: prepared.measurements` approach remains
available to low-level consumers. An explicit prepared-family `inputSources`
override must still name the exact primary family/resources and add no registration
CSS; a companion file/alias becomes unverified. Original-source input metadata
does not verify a transformed source.

The demo's **Font normalization** control compares CSS and prepared routes with
identical settings, defaulting to CSS sizing. Both comparison modes use compiled,
protected assets: one preserves UPM and scales through CSS; the other adjusts UPM.
Each active mode shares one URL per face across text, block views, controls,
sidebar and public font names. The demo build contains both alternative banks for
this experiment; changing modes can download the alternative. A production app
chooses one strategy and deploys only its bank. The demo's CSS sizing mode should
not be confused with unmodified remotely hosted CSS-only fonts.
 Unsupported or
missing input returns a reason and the original requested identities. Calls
capture their inputs before awaiting, and library codec operations share output
ownership across simultaneous preparations and ESM/CommonJS entry points.

The explicit strategy changes integer units-per-em and selected vertical metrics,
renames embedded font identities and removes an invalidated digital signature.
It retains glyph, advance, shaping and hint table payloads, plus copyright and
license metadata. Rasterization can still differ after changing UPM; this is not
a promise of identical pixels or permission to redistribute a font.

This experiment supports selected standalone static TrueType outlines with the
complete Latin measurement corpus. Variable fonts, collections, CFF outlines,
pre-adjusted metrics and ambiguous family slots remain unverified. `ready`
describes a checked artifact and its measurements. Protection and layout have
bounded browser receiving; it does not establish universal font validity, paint,
font-loading stability or older-browser compatibility. Other generated CSS requirements still apply.

`compileFontSource` remains the separate byte-preserving CSS compiler. It does
not transform the font file and is not an additional normalization step for the
prepared-family usage above.
