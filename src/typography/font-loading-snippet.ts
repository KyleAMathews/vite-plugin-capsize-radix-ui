/**
 * The font runtime as an inline head snippet, for pages to put right after
 * the theme's stylesheet.
 *
 * ```ts
 * fontLoadingSnippet(theme, { nonce })
 * // → `<script nonce="…">(function(){…document.fonts.load(…"Inter fallback")…})()</script>`
 * ```
 *
 * The snippet starts the theme's local fallback faces, then adds and deletes
 * a placeholder FontFace so the browser matches fonts again (see
 * loadFallbackFonts in typography/browser). Firefox loads no local()
 * fallback on its own while a web face is downloading, and applies one that
 * loads then only at the web face's font-display swap timer, 100 ms into its
 * download; an app bundle usually runs later than that. Inline in the head,
 * the fallbacks load before the first layout requests the web faces.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-10: the Firefox
 * fallback nudge only helps when it runs before the web face's swap timer,
 * so it ships inlined in the document head; and the head snippet ships as
 * fontLoadingSnippet(theme) plus a separate small Vite plugin.
 *
 * The family names and weights are baked in, so the snippet needs no theme
 * at run time. It does nothing where `document.fonts` or `FontFace` is
 * missing, and a later `loadFonts(theme)` repeats its loads harmlessly. An
 * inline script needs a nonce or a hash under a Content Security Policy: pass
 * `nonce`, or hash `fontLoadingScript(theme)`.
 */

/** The theme's shape the snippet reads (a `Typography`). */
export interface FontLoadingTheme {
  renderedFamilies(
    role?: `body` | `heading` | `code`
  ): readonly { fallbacks?: readonly string[] }[]
  readonly options: {
    bodyWeight?: number | string
    headerWeight?: number | string
    boldWeight?: number | string
  }
  readonly responsiveVariants?: readonly { theme: FontLoadingTheme }[]
}

const weight = (w: number | string | undefined) =>
  w === `normal` ? 400 : w === `bold` ? 700 : Number(w)

/** The local fallback family names a theme (and its breakpoints) render with. */
function fallbackNames(theme: FontLoadingTheme): string[] {
  const names = new Set<string>()
  for (const t of [
    theme,
    ...(theme.responsiveVariants ?? []).map((v) => v.theme),
  ])
    for (const role of [`body`, `heading`, `code`] as const)
      for (const { fallbacks = [] } of t.renderedFamilies(role))
        for (const name of fallbacks) names.add(name)
  return [...names]
}

/** The weights to load: regular, bold and the theme's own. */
function fallbackWeights(theme: FontLoadingTheme): number[] {
  const o = theme.options
  return [
    ...new Set(
      [400, 700, o.bodyWeight, o.headerWeight, o.boldWeight]
        .map(weight)
        .filter((w) => Number.isFinite(w) && w > 0)
    ),
  ].sort((a, b) => a - b)
}

/** JSON that is safe inside a <script> element. */
const scriptJson = (value: unknown) =>
  JSON.stringify(value).replace(/</g, `\\u003c`)

/**
 * The snippet's JavaScript alone (for a CSP hash, or a framework's own
 * script element); empty when the theme has no local fallback faces. If the
 * theme's faces are not in the document yet (the snippet came before the
 * stylesheet), it waits for the first frames, when stylesheets have loaded.
 */
export function fontLoadingScript(theme: FontLoadingTheme): string {
  const names = fallbackNames(theme)
  if (!names.length) return ``
  return `(function(){var d=document.fonts;if(!d||!d.load||!d.forEach||typeof FontFace!="function")return;var n=${scriptJson(names)},w=${scriptJson(fallbackWeights(theme))},t=0;function k(){var f=false;d.forEach(function(e){if(n.indexOf(e.family.replace(/^["']|["']$/g,""))>=0)f=true});return f}function r(){if(!k()&&t++<10&&window.requestAnimationFrame)return requestAnimationFrame(r);var p=[];n.forEach(function(f){w.forEach(function(x){["normal","italic"].forEach(function(s){p.push(d.load(s+" "+x+" 16px "+JSON.stringify(f)).catch(function(){}))})})});Promise.all(p).then(function(){try{var e=new FontFace("typography rematch",'local("typography rematch")');d.add(e);d.delete(e)}catch(x){}})}r()})()`
}

/** The attribute that marks the snippet's element, so it is inserted once. */
export const fontLoadingMarker = `data-typography-font-loading`

const attribute = (value: string) =>
  value
    .replace(/&/g, `&amp;`)
    .replace(/"/g, `&quot;`)
    .replace(/</g, `&lt;`)
    .replace(/>/g, `&gt;`)

/**
 * The `<script>` element to put in the document head, right after the
 * theme's stylesheet; empty when the theme has no local fallback faces.
 */
export function fontLoadingSnippet(
  theme: FontLoadingTheme,
  options: { nonce?: string } = {}
): string {
  const script = fontLoadingScript(theme)
  if (!script) return ``
  const nonce =
    options.nonce === undefined ? `` : ` nonce="${attribute(options.nonce)}"`
  return `<script ${fontLoadingMarker}${nonce}>${script}</script>`
}
