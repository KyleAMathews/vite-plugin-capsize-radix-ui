> Experimental exception2026-11-23: Kyle authorized publishing the current snapshot with modern-browser requirements and known limits. [PREVIEW.md](../PREVIEW.md) describes0.3.0-preview.20261123.1. The preview does not certify broader compatibility; the current routine test policy and remaining portability work are described below.

# CSS compatibility policy

The development gate is `pnpm run lint:css`. It builds the package and lints
emitted CSS with Stylelint16 and stylelint-no-unsupported-browser-features8.1.2.
`prepublishOnly` invokes that gate. The current implementation **fails** it;
these are repair targets, not a claim of supported releases.

The routine test window is the project's [`.browserslistrc`](../.browserslistrc):

```text
baseline widely available
```

Kyle selected this query on November 29, 2026. It defines routine test targets,
not a minimum browser version for core typography. Basic typography should use
long-lived CSS; newer features need a working portable fallback. A browser
falling outside the routine matrix does not make a core rendering bug acceptable.

Adapters use the intersection of this resolved project list and their component
library's supported browsers. `browser-support.mjs` records the library minimums
and their sources. Core and Radix add no independently invented numeric floor;
Base UI, MUI and shadcn/Tailwind apply their published constraints. A project's
query may select more browsers than a host supports, but the host does not expand
or replace the project's selection.

Run `node scripts/browser-targets.mjs` to print the exact resolved lists, project
query, and host constraints. CSS lint consumes those same lists. Browserslist and
its lockfile data determine the result; dependency updates can move the window.
Include this manifest with browser-test results. Browserslist chooses targets; it
does not install or execute browsers. Rendering reports must still identify the
actual engine, version and OS. Playwright WebKit is not actual Safari, and a test
on a current browser does not certify every listed older version.

Earlier fixed core/Radix floors and older-version research choices were agent
assumptions, not agreed support policy. Historical evidence retains the exact
versions it exercised. The Firefox 153 experiment is useful fallback research,
not a declaration of the oldest browser we support.

Sources:

- https://github.com/mui/base-ui/blob/v1.8.0/.browserslistrc
- https://base-ui.com/react/overview/about
- https://mui.com/material-ui/getting-started/supported-platforms/
- https://tailwindcss.com/docs/compatibility
- https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/font-face.json

## What is checked

The script receives CSS from the built public core, Radix, Base UI and shadcn
entries. It also materializes MUI9's actual Emotion SSR output for native
Typography variants, Button, InputBase, Select, Dialog and Menu, with markers
requiring the three lazy Select/Dialog/Menu overrides to appear. Default,
fractional compact, extended and exact measured/normal-reference themes exercise
different emission branches. The measured reference snapshot is a controlled
emission input, not a claim about browser-provided normal line-height values.
The public font-source build entry produces unchanged real-font assets with and
without metric overrides. Devtools CSS is checked at the Radix/core target.

This is bounded fixture coverage. It does not enumerate every MUI ownerState,
user-supplied override, native component or generated configuration. It checks
CSS compatibility, not glyph sizing, baseline position, clipping, native editor
paint, nested scope isolation or font loading. Rendering oracles still own those
promises.

Can I Use/doiuse currently misses several features relevant to this library.
Separate conservative portability guardrails reject critical `@scope`,
`@property`, cap/lh units, active font-size-adjust/text-box forms, and unsupported font-face descriptors.
Harmless reset values remain allowed through value-aware rules. These guardrails
can reject a feature even when it is supported throughout the routine test window: core portability extends beyond that window. Descriptor
coverage is separate from the similarly named font-size-adjust property:
size-adjust requires Safari17; ascent/descent/line-gap overrides do not have
stable Safari support in the checked BCD snapshot. Real source-compiler output
therefore fails at the core target today.

The checker calibrates the plugin with subgrid in a fixed historical browser
fixture and with portable ordinary CSS. This control remains independent of the
rolling project targets, where subgrid may already be supported. It separately
requires specific rules to reject each supplemental feature, checks whitespace/case variants, and rejects parse/configuration errors instead
of counting them as feature detections. Escaped CSS property identifiers are
outside current producer output and are not a sanitizer guarantee.

## Known engine bugs

- **Safari: `text-box-trim` stops at left/right padding.** The spec stops the
  trim only at padding or borders between a trimmed container and its first
  (or last) line, which means top (or bottom). Safari (confirmed in 27.0) stops
  it at left/right padding or borders instead, and trims straight through top
  padding and borders. The library's own CSS is unaffected: it indents lists
  with margins and zeroes nested block padding. Author content inside a
  trimmed text block that indents with padding (a padded callout, a list with
  the browser's default indent) loses the trim in Safari. Indent with
  `margin-inline-start` instead. Already fixed in Safari Technology Preview
  (checked 2026-12-09), so it should disappear in a later Safari release.
  Repro page:
  [webkit-text-box-trim-padding.html](webkit-text-box-trim-padding.html); the
  `trim-premise` oracle records Safari's behaviour, so it fails once Safari
  fixes it.

- **Firefox: the size-matched fallback isn't used while a web font
  downloads.** The library declares a fallback face (`src: local(...)` with
  `size-adjust` and metric overrides) so text keeps its size and wraps when
  the web font swaps in. While an earlier font in the stack is still
  downloading, Firefox skips a `local()` face that hasn't loaded yet and shows
  a more distant font, so lines can re-wrap when the web font arrives
  ([bug 1887575](https://bugzilla.mozilla.org/show_bug.cgi?id=1887575), open).
  fontaine and `next/font` emit the same pattern and are affected the same
  way. No CSS-only arrangement avoids it (same-family-name fallbacks and
  preload primers were tested). With the library's font runtime running
  before the first layout (the inline head snippet, below), Firefox loads the
  fallback first and uses it. Without JS (SSR output or a compiled stylesheet
  only), Firefox shows the jump on a first, uncached visit. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: a
  recorded Firefox limit.

- **Firefox: a loaded fallback applies only at the web font's swap timer.**
  When a `local()` fallback face finishes loading while the web font it
  stands in for is still downloading, Firefox keeps the text it already laid
  out in the generic family until that web font's `font-display` timer fires
  (for `swap`, 100 ms after its download starts; measured in Firefox 159 on
  Linux and macOS). Then the text moves twice: generic to fallback, fallback
  to web font. It shows most when the stack's most preferred fallback is
  installed (Liberation on Linux), because a failed earlier `local()` face
  otherwise triggers a reflow that applies the fallback sooner.
  `loadFonts(theme)` works around it: once the fallbacks load it adds and
  deletes a placeholder FontFace, which makes Firefox re-match at once
  (Linux: 27 of 200 runs showed the generic without it, 0 of 200 with it).
  The placeholder fires no loading events. Decision by Kyle Mathews,
  2026-12-10.

  Both Firefox entries mean the runtime has to run before the first layout:
  an app bundle that calls `loadFonts(theme)` runs too late (a 160 ms
  bundle: the generic family for the first 8–10 frames in every run, the
  sized fallback at about 236 ms on Linux and 294 ms on macOS). Put
  `fontLoadingSnippet(theme)` inline in the head, right after the theme's
  stylesheet (or use `typographyHead` in Vite): then Firefox shows the sized
  fallback from the first frame (0 of 200 runs on Linux, 0 of 60 on macOS
  showed anything else). On macOS, Firefox's first paint comes about 85 ms
  later with the snippet: first contentful paint 55 ms without it and 143 ms
  with it (median of 20). The cause is the snippet's `document.fonts.load()`
  calls (an empty inline script costs nothing, and loading the local faces
  without the re-match costs the same); on Linux first paint didn't move
  (98 ms against 94 ms). Decision by Kyle Mathews (GitHub KyleAMathews),
  2026-12-10: bundled-only delivery in Firefox is a recorded limit; the head
  snippet is the supported delivery. The font-loading oracle checks that
  bundled Firefox histories still show the shift, so it notices if Firefox
  changes.

- **WebKit: no first paint until the page is visually non-empty.** WebKit
  paints nothing until more than 200 visible non-whitespace characters
  (`visualCharacterThreshold`), or more than 32 × 32 pixels of images
  (`visualPixelThreshold`), are on the page in fonts that are not loading,
  or until parsing has finished with the load complete or no stylesheet or
  font still loading (`LocalFrameView::checkAndDispatchDidReachVisuallyNonEmptyState`,
  `Source/WebCore/page/LocalFrameView.cpp`). Text attached while its web
  font is loading never counts, even though it is drawn in the fallback:
  "FIXME: Find out how to increment the visually non empty character count
  when the font becomes available" (`RenderTreeBuilder::reportVisuallyNonEmptyContent`).
  There's no timeout, so a page whose text is in a downloading web font
  can show nothing until the font arrives; Chromium and Firefox paint the
  fallback at once. Confirmed in Safari (2026-12-11): 180 characters in
  a system font waited for an 8 s font; 250 characters, or an image alone,
  painted at once. Whether a page holds depends on when its text is
  attached relative to the font's request (the first-paint premise has
  both cases). The library's fallback faces can't help a held page: nothing
  is painted to keep in place. What helps is content in system fonts (site
  chrome often is), an image, or getting the font sooner: preload it.
  Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: model the
  rule in the premise, and make preloading easy.

- **Preloading web fonts.** `fontPreloadLinks(theme, { css })` (and
  `typographyHead`, by default in a build) preloads the body and heading
  faces. Measured with a local server (stylesheet after 100 ms, font 300 ms
  after its request, median of 15–20 loads): when the `@font-face` rules
  are in an external stylesheet, a preload brings the font about 105–110 ms
  sooner in WebKit, Firefox and Chromium (WebKit 425 → 313 ms, Firefox 425
  → 320 ms, Chromium 417 → 309 ms), so a page WebKit holds paints that much
  sooner and Firefox's fallback phase ends sooner. With the `@font-face`
  rules inline the font is requested during parsing anyway, and a preload
  gains nothing. The cost is in Chromium, which holds its first paint for a
  preloaded font for about 100 ms (112 → 210 ms with a stylesheet, 6 →
  110 ms inline); WebKit and Firefox paint as before.

- **Firefox: loaded fallbacks reset once, about 8 s after the browser
  starts.** Firefox's deferred font-info loader runs
  `gfx.font_loader.delay` after launch (8 s on macOS and Linux, 60 s on
  Windows). When it finishes it rebuilds the font list, which resets
  loaded `local()` faces; if a web font is still downloading at that
  moment, Firefox doesn't load them again and the text falls back to the
  generic family until the web font arrives. Seen on macOS in 1 of 60 and
  1 of 150 loads (MOZ_LOG: the loader's last pass, then the page's font
  rules update, then the drop, within 4 ms). Only a page loading in that
  window after launch is affected. Decision by Kyle Mathews, 2026-12-10: a
  recorded Firefox limit; the oracle warms each launched Firefox past it.

## Enhancements and release

New CSS may be used for a cosmetic enhancement when the baseline remains useful
and the fallback has receiving evidence. The initial gate is deliberately strict:
it has no enhancement exemptions and rejects unsupported declarations even inside
@supports. Add a narrowly identified, documented exception with fallback evidence
when needed; do not turn off partial-support checking globally. Partial-support
warnings, such as dotted abbreviation underlines or native autofill decoration,
need contextual review and are not automatically independent production bugs.

The ordinary script-enabled npm/pnpm publish path is blocked while the gate is
RED. Other release tools must run it explicitly; skipping lifecycle scripts or
using an external snapshot publisher is not covered by that hook. Passing this
lint is necessary, not sufficient, for publication: the approved rendering and
integration oracles, clean consumer installation, types and packaged exports must
also pass.

The initial independent review and RED evidence are in
`docs/evidence/css-compat-20261123/`.
