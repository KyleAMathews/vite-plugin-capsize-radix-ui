// The head elements a Gatsby page receives, and their order.
//
// A page gets, in <head>:
//   1. the preload links for the first paint's web font files (fontPreloadLinks),
//      first, read from the CSS Gatsby inlines into the page;
//   2. the theme's stylesheet (typography.toString()), before other styles, as
//      typography.js's plugin placed its reset;
//   3. the font-loading snippet (fontLoadingScript), right after the last
//      stylesheet: the theme's fallback faces are defined there, and an inline
//      script after a pending stylesheet waits for it.
// The same order typographyHead writes in a Vite build (docs/typography-engine.md,
// "Font loading stability").
const React = require(`react`)
const { fontLoadingScript, fontPreloadLinks } = require(
  `vite-plugin-capsize-radix/typography`
)

const keys = {
  style: `TypographyNextStyle`,
  script: `TypographyNextFontLoading`,
  preload: `TypographyNextPreload`,
}

/** The theme from a config module: the module itself, or its default export. */
function themeOf(mod) {
  const theme = mod && mod.default ? mod.default : mod
  if (!theme || typeof theme.toString !== `function` || !theme.renderedFamilies)
    throw new Error(
      `gatsby-plugin-typography-next: the config module must export a Typography instance (new Typography(options))`
    )
  return theme
}

/** toString() options from the plugin options. */
function stylesheetOptions(options = {}) {
  const out = {}
  if (options.adapter) out.adapter = options.adapter
  if (options.scope) out.scope = options.scope
  if (options.density !== undefined) out.density = options.density
  return out
}

/** The root attributes the theme's scope needs, for setHtmlAttributes. */
function rootAttributes(options = {}) {
  const scope = options.scope || `.typography`
  const className = /^\.([A-Za-z_][\w-]*)$/.exec(scope)
  if (!className) return {}
  return { className: className[1], "data-typography-scope": `` }
}

/** The theme's style and the font-loading script, for setHeadComponents. */
function themeElements(theme, options = {}) {
  const elements = [
    React.createElement(`style`, {
      key: keys.style,
      id: `typography.js`,
      "data-typography-next": ``,
      dangerouslySetInnerHTML: {
        __html: theme.toString(stylesheetOptions(options)),
      },
    }),
  ]
  const script = fontLoadingScript(theme)
  if (script)
    elements.push(
      React.createElement(`script`, {
        key: keys.script,
        "data-typography-font-loading": ``,
        ...(options.nonce ? { nonce: options.nonce } : {}),
        dangerouslySetInnerHTML: { __html: script },
      })
    )
  return elements
}

const isStylesheet = (el) =>
  !!el &&
  (el.type === `style` ||
    (el.type === `link` &&
      /\bstylesheet\b/.test(String(el.props && el.props.rel))))

/** CSS text a head element carries inline, with the href it came from. */
function inlineCss(el) {
  if (!el || el.type !== `style` || !el.props) return null
  const html =
    el.props.dangerouslySetInnerHTML && el.props.dangerouslySetInnerHTML.__html
  const text =
    typeof html === `string`
      ? html
      : typeof el.props.children === `string`
        ? el.props.children
        : null
  return text === null ? null : { css: text, href: el.props[`data-href`] }
}

/** Resolves a CSS url relative to the stylesheet it came from. */
function resolveFrom(href) {
  return (url) => {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(url) || !href) return url
    const base = href.replace(/[^/]*$/, ``)
    const parts = (base + url).split(`/`)
    const out = []
    for (const p of parts) {
      if (p === `..`) out.pop()
      else if (p !== `.`) out.push(p)
    }
    return out.join(`/`)
  }
}

/** Preload <link> elements for the first paint's faces, from the page's inline CSS. */
function preloadElements(theme, components, options = {}) {
  if (options.preload === false) return []
  const weights =
    typeof options.preload === `object` ? options.preload.weights : undefined
  const seen = new Set()
  const out = []
  for (const el of components) {
    const sheet = inlineCss(el)
    if (!sheet || /data-typography-next/.test(Object.keys(el.props).join(` `)))
      continue
    const links = fontPreloadLinks(theme, {
      css: sheet.css,
      weights,
      resolveUrl: resolveFrom(sheet.href),
    })
    for (const tag of links.match(/<link [^>]*>/g) || []) {
      const href = /href="([^"]+)"/.exec(tag)
      if (!href || seen.has(href[1])) continue
      seen.add(href[1])
      const type = /type="([^"]+)"/.exec(tag)
      out.push(
        React.createElement(`link`, {
          key: `${keys.preload}-${href[1]}`,
          rel: `preload`,
          as: `font`,
          href: href[1],
          ...(type ? { type: type[1] } : {}),
          crossOrigin: `anonymous`,
          "data-typography-preload": ``,
        })
      )
    }
  }
  return out
}

/**
 * The head components in the plugin's order: preloads first, the theme's
 * style before other styles, the snippet right after the last stylesheet.
 */
function orderHead(components, theme, options = {}) {
  const list = components.filter(Boolean)
  const style = list.find((el) => el.key === keys.style)
  const script = list.find((el) => el.key === keys.script)
  const rest = list.filter(
    (el) =>
      el !== style &&
      el !== script &&
      !(el.key && String(el.key).startsWith(keys.preload))
  )
  const preloads = preloadElements(theme, rest, options)
  // The theme's style goes before the first other stylesheet, as a reset does.
  const firstSheet = rest.findIndex(isStylesheet)
  const withStyle = style
    ? firstSheet < 0
      ? [style, ...rest]
      : [...rest.slice(0, firstSheet), style, ...rest.slice(firstSheet)]
    : rest
  if (!script) return [...preloads, ...withStyle]
  let last = -1
  withStyle.forEach((el, i) => {
    if (isStylesheet(el)) last = i
  })
  return [
    ...preloads,
    ...withStyle.slice(0, last + 1),
    script,
    ...withStyle.slice(last + 1),
  ]
}

module.exports = {
  keys,
  themeOf,
  stylesheetOptions,
  rootAttributes,
  themeElements,
  preloadElements,
  orderHead,
}
