/**
 * `<link rel="preload">` elements for the web font files a theme's first
 * paint needs.
 *
 * ```ts
 * fontPreloadLinks(theme, { css: fontFaceCss })
 * // → `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/inter-400.woff2">…`
 * ```
 *
 * A web font is requested only when layout first needs it, after the HTML
 * and stylesheets have arrived. A preload starts it while the head is still
 * being parsed, so it arrives sooner. That matters most in WebKit, which
 * paints nothing until the page is visually non-empty (more than 200
 * characters in fonts that are not loading, or 32 × 32 image pixels): a page
 * whose text is in a downloading web font shows nothing until the font
 * arrives (LocalFrameView::checkAndDispatchDidReachVisuallyNonEmptyState;
 * the first-paint premise). In Firefox an earlier download also ends the
 * fallback phase earlier.
 *
 * By default it preloads the body family at the body weight and the heading
 * family at the heading weight, upright: those set the first screen's
 * layout. Italic, other weights and code faces are rarer above the fold, and
 * preloading them would compete with the faces that matter for bandwidth
 * (each preload is a high-priority request); they load when used.
 *
 * The theme knows its families and weights but not where the files are
 * served: give `css` (the stylesheet with the web fonts' `@font-face` rules,
 * whose `src` URLs it reads) or `href` (a resolver). typographyHead passes a
 * Vite build's CSS.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: model WebKit's
 * first-paint rule in the premise, and make preloading easy.
 */

/** The theme's shape preloading reads (a `Typography`). */
export interface FontPreloadTheme {
  renderedFamilies(
    role?: `body` | `heading` | `code`
  ): readonly { family: string; rendered?: readonly string[] }[]
  readonly options: {
    bodyWeight?: number | string
    headerWeight?: number | string
  }
}

/** One face to preload: the authored family, every name it renders under, its weight. */
export interface PreloadFace {
  family: string
  names: readonly string[]
  weight: number
  style: `normal`
}

export interface FontPreloadOptions {
  /** Weights to preload for the body and heading families (default: the body and heading weights). */
  weights?: readonly number[]
  /** CSS whose `@font-face` rules give the files' URLs. */
  css?: string
  /** Resolves a CSS `src` URL that is relative to the stylesheet (default: as written). */
  resolveUrl?: (url: string) => string
  /** Or: the URL of each face, or undefined to skip it. */
  href?: (face: PreloadFace) => string | undefined
}

const weightOf = (w: number | string | undefined, fallback: number) =>
  w === undefined
    ? fallback
    : w === `normal`
      ? 400
      : w === `bold`
        ? 700
        : Number(w)

/** The faces the first paint needs (see fontPreloadLinks). */
export function firstPaintFaces(
  theme: FontPreloadTheme,
  weights?: readonly number[]
): PreloadFace[] {
  const faces = new Map<string, PreloadFace>()
  const roles = [
    [`body`, weightOf(theme.options.bodyWeight, 400)],
    [`heading`, weightOf(theme.options.headerWeight, 700)],
  ] as const
  for (const [role, roleWeight] of roles) {
    // The first web family of the stack renders the text.
    const first = theme.renderedFamilies(role)[0]
    if (!first) continue
    for (const weight of weights ?? [roleWeight]) {
      const key = `${first.family.toLowerCase()} ${weight}`
      if (!faces.has(key))
        faces.set(key, {
          family: first.family,
          names: [first.family, ...(first.rendered ?? [])],
          weight,
          style: `normal`,
        })
    }
  }
  return [...faces.values()]
}

interface FaceRule {
  family: string
  weights: [number, number]
  style: string
  url: string
  format?: string
  /** The rule's unicode-range as [start, end] code points; absent covers everything. */
  ranges?: [number, number][]
}

/** `U+0000-00FF, U+0131, U+04??` as code point ranges. */
const unicodeRanges = (value: string): [number, number][] =>
  value
    .split(`,`)
    .map((part) => /u\+([0-9a-f?]+)(?:-([0-9a-f]+))?/i.exec(part.trim()))
    .filter((m): m is RegExpExecArray => !!m)
    .map((m) => {
      const start = m[1].replace(/\?/g, `0`),
        end = m[2] ?? m[1].replace(/\?/g, `f`)
      return [parseInt(start, 16), parseInt(end, 16)]
    })

/** Whether a rule's file has the Basic Latin letters A and a, which most first screens set. */
const coversBasicLatin = (rule: FaceRule) =>
  !rule.ranges ||
  [0x41, 0x61].every((c) => rule.ranges!.some(([a, b]) => a <= c && c <= b))

const unquote = (s: string) => s.trim().replace(/^["']|["']$/g, ``)

/** The `@font-face` rules of a stylesheet, with their first URL source. */
function faceRules(css: string): FaceRule[] {
  const rules: FaceRule[] = []
  for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const body = m[1]
    const get = (name: string) =>
      new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]*)`).exec(body)?.[1]?.trim()
    const family = get(`font-family`)
    const src = get(`src`)
    if (!family || !src) continue
    const source =
      /url\(\s*(["']?)([^"')]+)\1\s*\)(?:\s*format\(\s*["']?([^"')]+)["']?\s*\))?/.exec(
        src
      )
    if (!source) continue
    const w = (get(`font-weight`) ?? `400`)
      .split(/\s+/)
      .map((x) => weightOf(x, 400))
    const range = get(`unicode-range`)
    rules.push({
      family: unquote(family),
      weights: [w[0], w[1] ?? w[0]],
      style: (get(`font-style`) ?? `normal`).split(/\s+/)[0],
      url: source[2],
      format: source[3],
      ...(range ? { ranges: unicodeRanges(range) } : {}),
    })
  }
  return rules
}

/** MIME type for a font URL or its CSS format() hint. */
const fontType = (url: string, format?: string) => {
  const kind = (
    format ??
    /\.(woff2|woff|ttf|otf)(?:[?#]|$)/i.exec(url)?.[1] ??
    ``
  ).toLowerCase()
  return kind === `woff2`
    ? `font/woff2`
    : kind === `woff`
      ? `font/woff`
      : kind === `truetype` || kind === `ttf`
        ? `font/ttf`
        : kind === `opentype` || kind === `otf`
          ? `font/otf`
          : undefined
}

const attribute = (value: string) =>
  value
    .replace(/&/g, `&amp;`)
    .replace(/"/g, `&quot;`)
    .replace(/</g, `&lt;`)
    .replace(/>/g, `&gt;`)

/**
 * The `<link rel="preload" as="font" crossorigin>` elements for the faces the
 * theme's first paint needs, once per file; empty when no URL is known.
 */
export function fontPreloadLinks(
  theme: FontPreloadTheme,
  options: FontPreloadOptions = {}
): string {
  const rules = options.css ? faceRules(options.css) : []
  const links = new Map<string, string | undefined>()
  for (const face of firstPaintFaces(theme, options.weights)) {
    if (options.href) {
      const url = options.href(face)
      if (url && !links.has(url)) links.set(url, fontType(url))
      continue
    }
    const names = new Set(face.names.map((n) => n.toLowerCase()))
    const matching = rules.filter(
      (r) =>
        names.has(r.family.toLowerCase()) &&
        r.style === face.style &&
        r.weights[0] <= face.weight &&
        face.weight <= r.weights[1]
    )
    // Font services publish one file per script (unicode-range subsets), in
    // any order: the first screen needs the one with the Basic Latin letters.
    const rule = matching.find(coversBasicLatin) ?? matching[0]
    if (!rule) continue
    const url = options.resolveUrl ? options.resolveUrl(rule.url) : rule.url
    if (!links.has(url)) links.set(url, fontType(rule.url, rule.format))
  }
  return [...links]
    .map(
      ([url, type]) =>
        `<link rel="preload" as="font"${type ? ` type="${type}"` : ``} crossorigin href="${attribute(url)}">`
    )
    .join(``)
}
