I'd start with Source Serif 4 at an Inter-reference16px for the SaaS UI and18px for the article, keep Inter headings, and use tighter1.08heading leading. I'd separate the article and app recipes so the blog can have a calmer1.45body line height while the UI uses1.3.

This is a proposal. No running app or current exported configuration was supplied for this forward test, and nothing has been applied. The accompanying JSON was generated from an explicitly representative fixture; use your real inspected configuration as the starting point.

Copy the complete `report.input.config` from `typography_inspect`, then change only these relationships:

```ts
const proposed = structuredClone(report.input.config)
Object.assign(proposed, {
  title: "Quiet editorial",
  baseFontSize: "16px",
  bodyFontFamily: ["Source Serif 4", "serif"],
  headerFontFamily: ["Inter", "sans-serif"],
  baseLineHeight: 1.3,
  headerLineHeight: 1.08,
  scaleRatio: 1.65,
})
proposed.contexts = {
  ...proposed.contexts,
  ui: { ...proposed.contexts?.ui },
  article: {
    ...proposed.contexts?.article,
    baseFontSize: "18px",
    baseLineHeight: 1.45,
    headerLineHeight: 1.08,
    scaleRatio: 1.85,
    blockMarginBottom: 1 / 1.45,
  },
}
// Send the complete proposed object to typography_preview({ config: proposed }).
```

These are trial values for visual review. Existing explicit `ui` family/leading/size overrides still take precedence; inspect that resolved context and deliberately change an override if it contradicts the requested Source Serif/Inter pairing. Paragraph separation in the article is18px because `blockMarginBottom` multiplies its26.1px body rhythm. Profile selection remains a separate glyph-protection decision. Numeric leading resolves without an Inter normal-reference table; it does not verify font normalization or glyph coverage.

Compile the two contexts with the existing shadcn adapter:

```ts
import { Typography } from "vite-plugin-capsize-radix/typography"
import { createShadcnThemeOptions } from "vite-plugin-capsize-radix/typography/shadcn"

const theme = new Typography(proposed, suppliedMeasurements)
const ui = createShadcnThemeOptions(theme.context("ui"), {
  className: "ui-type",
  density: 0.75,
})
const article = createShadcnThemeOptions(theme.context("article"), {
  className: "blog-type",
})
```

Treat an `unverified` adapter result as missing required line-height reference data, not a usable stylesheet. A `ready` adapter result also does not certify exact faces or native input paint. Mount each ready adapter's generated CSS once, spread `rootProps` onto its root and `portalProps` onto its portalled content, and protect button text with a single `labelProps` span beside its icon. Preserve the native component's size/variant APIs. The trial UI density gives a3.9px Tailwind spacing unit at16/20.8; density affects spacing utilities including frames and icons, so review those together rather than treating density as gaps alone. Current support targets the pinned Radix-backed new-york-v4/Tailwind4 combination; other shadcn registries and Base UI-backed variants need separate verification.

Mobile paragraph indents are currently host CSS, not an engine mode. For a dedicated `<article {...article.rootProps}><div className="type-prose blog-prose">…</div></article>` structure with no extra row gap, the accompanying `mobile-indent.css` removes the semantic gap only between consecutive direct paragraphs and indents the continuing paragraph below40rem. It retains the engine's profile margin corrections, leaves opening paragraphs unindented, and retains separation around lists and headings. A blanket `margin:0` would discard those corrections. This workaround depends on internal offset variables and the stated DOM shape; recheck it after engine updates. Responsive context switching itself remains app-owned.

Zero movement while fonts load cannot be promised by the current engine. Preload the actual early-use font files/weights, avoid unnecessary face requests, and test the real fallback stack. Explicit line heights and reference sizing reduce some movement, but they cannot equalize every glyph advance or line wrap. If the product accepts retaining a fallback for a visit, `font-display: optional` is a separate loading-policy tradeoff to evaluate. There is no working `preventFontShift` setting or generated fallback-normalization recipe to enable here.

The representative MCP preview preserved the current snapshot and contexts and returned explicit missing-normalization, code and glyph-envelope warnings. Those measurements were deliberately absent. The snapshot format cannot verify glyph envelopes; supply exact face/resource/instance anchors and perform repertoire checks separately. Current font sizing still uses lowercase matching, so visually compare Source Serif4 against Inter instead of treating the result as settled perceptual equality. The inspector reads supplied data, not the currently displayed app, and preview never applies a change.

Before adopting the theme, verify:

- Real wrapped article paragraphs and headings at mobile/desktop widths, plus widths just around line-break boundaries. Check the1.08headings for ascent/descent collisions using actual text, accents and languages; change authored leading deliberately if needed.
- Mobile opening paragraphs stay unindented; consecutive paragraphs get an indent without an added gap; a paragraph after a list/heading starts a new group. Check terminal blocks, nested lists/quotes and explicit margins as well as the simple article case.
- Actual shadcn Button/Input/Dialog in normal, focused, empty/filled and icon states, both in-page and in a portal. Check text insets, caret room and frame sizes at the proposed density; an envelope fit is not native editor paint proof. Include the400/500/700weights really used by those components.
- Inline code inside real sentences, independently sized scrolling code blocks, and the smallest secondary text.
- Cold, cached, delayed and failed font requests with the target font genuinely unavailable during fallback observation. Record wrapping, block heights, heading positions and control frames before/after load; hold/release requests rather than merely waiting for `document.fonts.ready`.
- Exact font bytes/weights/styles/variation instances, browser/OS, DPR and zoom for every reported result. Local Chrome/macOS evidence is not Windows/Linux/Safari certification.

The small independent Chrome157/macOS host-CSS fixture passed at390px and900px across compact/regular/extended profiles: continuing paragraph baseline spacing was approximately26.1px on mobile and44.1px on desktop, opening/after-list paragraphs stayed unindented, and only continuing mobile paragraphs got22.5px indentation. That validates this narrow CSS bridge, not the full receiving app, font-loading stability or native control paint.
