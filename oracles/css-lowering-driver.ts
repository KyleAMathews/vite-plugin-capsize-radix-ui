// Browser driver for the CSS lowering oracle. One page holds the document,
// the host and author CSS and one typography stylesheet at a time. Swapping
// only that stylesheet keeps every other input identical between the two
// compilers, so any computed difference belongs to the lowering.
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import type { Browser, BrowserContext, Page } from "playwright"
import {
  launchReceivingBrowser,
  receivingBrowserChoice,
} from "./browser-launch"
import type { ElementPlan, FixturePlan } from "./css-lowering-fixture"
import type { LoweringModule } from "./css-lowering-baseline"
import type { MediaStylesheet } from "../src/typography/css-optimizer"

const origin = `http://lowering.test`
const demo = path.resolve(`prototype/dist/demo`)
const radixCss = fs.readFileSync(
  createRequire(path.resolve(`example/package.json`)).resolve(
    `@radix-ui/themes/styles.css`
  ),
  `utf8`
)
const prepared = JSON.parse(
  fs.readFileSync(path.join(demo, `prepared-font-sources.json`), `utf8`)
) as { sources: unknown[]; cssSources: unknown[] }

/**
 * Documented public custom properties (docs/spacing-tokens.md,
 * docs/responsive-recipes.md). They are read even where the reference does not
 * declare them; every declared name is read too (observedTokens).
 */
export const publicTokens = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((n) => [
    `--type-space-${n}`,
    `--space-${n}`,
  ]),
  `--type-rhythm`,
  `--type-block-gap`,
  `--type-list-item-gap`,
  `--type-list-indent`,
  `--type-blockquote-inset`,
  `--type-paragraph-gap`,
  `--type-paragraph-indent`,
]

/**
 * Every custom property the reference declares, plus the public tokens. A
 * custom property's computed value is observable: consumers (and the library,
 * and other oracles) read names such as `--type-reference-size` through
 * getComputedStyle, and an unregistered property computes to its token text,
 * so `calc(var(--k) * 14px)` is not `14px` to them.
 */
export const observedTokens = (reference: string) => [
  ...new Set([
    ...publicTokens,
    ...(reference.match(/--[A-Za-z0-9_-]+(?=\s*:)/g) ?? []).sort(),
  ]),
]

const factories = {
  radix: `createRadixThemeOptions`,
  "base-ui": `createBaseUIThemeOptions`,
  shadcn: `createShadcnThemeOptions`,
  mui: `createMuiThemeOptions`,
} as const

/** One compiler's stylesheet for the plan, or its refusal. */
export function compile(
  lowering: LoweringModule,
  plan: FixturePlan,
  anchors: unknown
): { css: string; stylesheets?: MediaStylesheet[] } {
  const h = plan.history
  const theme = new lowering.Typography(plan.options, {
    fonts: structuredClone(anchors),
    ...(h.normalization === `none`
      ? {}
      : {
          preparedSources: structuredClone(
            h.normalization === `asset` ? prepared.sources : prepared.cssSources
          ),
        }),
  })
  const packet = lowering[factories[h.adapter]](theme, {
    className: h.className,
    density: h.density,
  })
  if (packet.status !== `ready` || typeof packet.css !== `string`)
    throw Error(`${h.adapter} packet is ${packet.status}`)
  return { css: packet.css, stylesheets: packet.stylesheets }
}

/** Hashes of every key's standard properties and public tokens. */
export interface Reading {
  standard: Record<string, string>
  tokens: Record<string, string>
}
export interface Difference {
  key: string
  property: string
  reference: string
  production: string
}
export interface WidthObservation {
  width: number
  reference: Reading
  production: Reading
  /** Property-level differences for keys whose hashes differ. */
  detail: Difference[]
  /** Keys whose every difference is within tolerance (see `tolerates`). */
  tolerated: string[]
}

// Decision by Kyle Mathews, 2026-11-30: sub-pixel float noise is not a
// difference. Two values match when their text outside numbers is identical
// and each number is within 0.1 of a px or 0.002 otherwise: Firefox snaps
// font sizes to 1/60px app units, so equal formulas can shift text by ~0.03px.
const numberToken = /(?<![A-Za-z0-9_])-?\d*\.?\d+(?:e[+-]?\d+)?(px)?/gi
export function tolerates(a: string, b: string) {
  if (a === b) return true
  if (a.replace(numberToken, `#`) !== b.replace(numberToken, `#`)) return false
  const x = [...a.matchAll(numberToken)],
    y = [...b.matchAll(numberToken)]
  return x.every(
    (m, i) =>
      Math.abs(
        Number(m[0].replace(/px$/i, ``)) - Number(y[i][0].replace(/px$/i, ``))
      ) <= (m[1] ? 0.1 : 0.002)
  )
}

/** The page program's surface, installed by `pageProgram`. */
interface LoweringWindow {
  __lowering: {
    build(roots: ElementPlan[], focus: string | undefined): void
    apply(css: string): Promise<void>
    links(parts: { media?: string }[], css: string): Promise<void>
    read(name: string, tokens: readonly string[]): Promise<Reading>
    stored(
      name: string,
      keys: string[]
    ): {
      properties: string[]
      entries: ({ values: string[]; publicValues: string[] } | null)[]
    }
    coverage(className: string): unknown
  }
}

let browser: Promise<Browser> | undefined
export async function closeLoweringBrowser() {
  const opened = browser
  browser = undefined
  await (await opened)?.close()
}

function page(plan: FixturePlan) {
  const h = plan.history
  const fonts = [
    `prepared-fonts.css`,
    h.normalization === `asset` ? `prepared-font-names.css` : `fonts.css`,
  ]
  return `<!doctype html><html><head>
${fonts.map((f) => `<link rel="stylesheet" href="/demo/${f}">`).join(`\n`)}
<style id="host">${h.adapter === `radix` ? radixCss : ``}</style>
<style>html,body{margin:0}main{container:typography-page/inline-size}</style>
<style id="author-before">${plan.authorBefore}</style>
<style id="typography"></style>
<style id="author-after">${plan.authorAfter}</style>
</head><body class="${h.adapter === `radix` ? `radix-themes` : ``}"><main id="page"></main></body></html>`
}

async function route(page: Page, html: string, sheets: string[] = []) {
  await page.route(`${origin}/**`, async (request) => {
    const url = new URL(request.request().url())
    if (url.pathname === `/fixture.html`)
      return request.fulfill({ contentType: `text/html`, body: html })
    const sheet = /^\/typography\/(\d+)\.css$/.exec(url.pathname)
    if (sheet && sheets[Number(sheet[1])] !== undefined)
      return request.fulfill({
        contentType: `text/css`,
        body: sheets[Number(sheet[1])],
      })
    const file = path.join(demo, decodeURIComponent(url.pathname.slice(6)))
    if (
      url.pathname.startsWith(`/demo/`) &&
      file.startsWith(demo) &&
      fs.existsSync(file)
    )
      return request.fulfill({ path: file })
    return request.fulfill({ status: 404, body: `` })
  })
}

/** The fixture page and its page program, for standalone engine repros. */
export const diagnosticSource = (plan: FixturePlan) => ({
  html: page(plan),
  program: pageProgram,
})

// Runs in the page. Kept as one source string so no bundler rewrites it.
const pageProgram = `
(() => {
  const hash = (text) => {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i)
      h1 = Math.imul(h1 ^ c, 2654435761)
      h2 = Math.imul(h2 ^ c, 1597334677)
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
    return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16)
  }
  const build = (plan, parent) => {
    const e = document.createElement(plan.tag)
    for (const c of plan.classes) e.classList.add(c)
    for (const [k, v] of Object.entries(plan.attributes)) e.setAttribute(k, v)
    e.dataset.k = plan.key
    if (plan.tag === 'select') e.append(new Option('Option'))
    else if (!['hr', 'img', 'input'].includes(plan.tag)) e.append('Ag ' + plan.key + ' ')
    for (const child of plan.children) build(child, e)
    parent.append(e)
  }
  const reads = {}
  // Decision by Kyle Mathews, 2026-11-30: values match after rounding. Each
  // number standing alone in a value (not inside an identifier) is rounded to
  // three decimals, on both sides alike; keywords and strings stay exact.
  const round = (value) => value.replace(/(?<![A-Za-z0-9_])-?\\d*\\.?\\d+(?:e[+-]?\\d+)?/gi, (m) => {
    const n = Number(m)
    return Number.isFinite(n) ? String(Math.round(n * 1000) / 1000 + 0) : m
  })
  const snapshot = (tokens) => {
    const standard = {}, tokenHashes = {}, stored = {}
    for (const e of document.querySelectorAll('[data-k]')) {
      const pseudos = ['', '::before', '::after']
      if (e.tagName === 'LI') pseudos.push('::marker')
      if (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA') pseudos.push('::placeholder')
      for (const pseudo of pseudos) {
        const style = getComputedStyle(e, pseudo || null)
        const key = e.dataset.k + pseudo
        // A ::before/::after that generates no box is observed only through
        // its content value: whether the box exists is what can differ.
        const content = (pseudo === '::before' || pseudo === '::after') && style.getPropertyValue('content')
        const values = content === 'none' || content === 'normal'
          ? ['content: ' + content]
          : properties.map((p) => round(style.getPropertyValue(p)))
        const publicValues = pseudo ? [] : tokens.map((t) => round(style.getPropertyValue(t).trim()))
        stored[key] = { values, publicValues }
        standard[key] = hash(values.join('\\u0001'))
        if (!pseudo) tokenHashes[key] = hash(publicValues.join('\\u0001'))
      }
    }
    return { stored, result: { standard, tokens: tokenHashes } }
  }

  let properties
  window.__lowering = {
    build(roots, focus) {
      const style = getComputedStyle(document.documentElement)
      properties = []
      for (let i = 0; i < style.length; i++)
        if (!style[i].startsWith('--')) properties.push(style[i])
      properties.sort()
      build(roots[0], document.getElementById('page'))
      build(roots[1], document.body)
      if (focus) document.getElementById(focus)?.focus()
    },
    async apply(css) {
      // Load every face the CSS names before the CSS exists: some engines
      // keep font-relative values (1ex, 1cap) computed against a fallback
      // face in generated boxes after the real face arrives.
      await Promise.all([...document.fonts].filter((f) =>
        css.includes(f.family.replace(/^["']|["']$/g, ''))
      ).map((f) => f.load().catch(() => undefined)))
      document.getElementById('typography').textContent = css
      document.body.offsetHeight
      await document.fonts.ready
      document.body.offsetHeight
      await new Promise((r) => requestAnimationFrame(() => r()))
      await document.fonts.ready
    },
    // Split output: one <link media> per part, in order, where the single
    // stylesheet would be. Faces load first, as for a single stylesheet.
    async links(parts, css) {
      await Promise.all([...document.fonts].filter((f) =>
        css.includes(f.family.replace(/^["']|["']$/g, ''))
      ).map((f) => f.load().catch(() => undefined)))
      const anchor = document.getElementById('typography')
      await Promise.all(parts.map((part, i) => new Promise((resolve, reject) => {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = '/typography/' + i + '.css'
        if (part.media) link.media = part.media
        link.onload = resolve
        link.onerror = () => reject(Error('stylesheet ' + i + ' failed'))
        anchor.before(link)
      })))
      document.body.offsetHeight
      await new Promise((r) => requestAnimationFrame(() => r()))
      await document.fonts.ready
    },
    // One settled snapshot. The reference page's second read, compared with
    // its first, is the stability check.
    async read(name, tokens) {
      await new Promise((r) => requestAnimationFrame(() => r()))
      await document.fonts.ready
      const previous = snapshot(tokens)
      reads[name] = previous.stored
      return previous.result
    },
    stored(name, keys) {
      return { properties, entries: keys.map((k) => reads[name][k] ?? null) }
    },
    coverage(className) {
      let total = 0, matched = 0
      const unmatched = []
      const elements = [...document.querySelectorAll('[data-k]')]
      const visit = (rules) => {
        for (const rule of rules) {
          if (rule.selectorText !== undefined) {
            total++
            const selector = rule.selectorText
              .replaceAll(':scope', ':is(.' + className + ')')
              .replace(/::(before|after|marker|placeholder)/g, '')
            let hit = false
            try { hit = elements.some((e) => e.matches(selector)) } catch {}
            if (hit) matched++
            else unmatched.push(rule.selectorText)
          }
          if (rule.cssRules) visit(rule.cssRules)
        }
      }
      visit(document.getElementById('typography').sheet.cssRules)
      return { total, matched, unmatched }
    },
  }
})()
`

/** A page step that does not settle is a setup failure that names the step. */
function bounded<T>(step: string, work: Promise<T>, ms = 60000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  return Promise.race([
    work,
    new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(Error(`setup: ${step} did not settle in ${ms}ms`)),
        ms
      )
    }),
  ]).finally(() => clearTimeout(timer))
}

const differing = (a: Record<string, string>, b: Record<string, string>) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(
    (k) => a[k] !== b[k]
  )

/** Discard a browser that stopped answering; the next history relaunches. */
async function discardBrowser() {
  const wedged = browser
  browser = undefined
  if (!wedged) return
  await bounded(`browser close`, (await wedged)!.close(), 30000).catch(
    () => undefined
  )
}

/** One page per side and width: its stylesheet and viewport never change. */
interface FixturePage {
  /** The underlying page (diagnostics only). */
  raw: Page
  /** Custom properties read on every element, in this order. */
  tokens: readonly string[]
  read(name: string): Promise<Reading>
  /** Replace the single stylesheet's text in place (diagnostics only). */
  swap(css: string): Promise<void>
  resize(width: number): Promise<void>
  stored: LoweringWindow[`__lowering`][`stored`] extends (
    ...args: infer A
  ) => infer R
    ? (...args: A) => Promise<R>
    : never
  coverage(): Promise<unknown>
}

/**
 * WebKit occasionally never finishes loading the routed fixture, and it does
 * not fully invalidate inherited custom properties when a style element's
 * text is replaced. So nothing is swapped or resized in place: each side and
 * width loads its own page with its stylesheet present from the start.
 */
/**
 * Rebuilds each fixture root's boxes (display none, then back) and restores
 * every inline style and the focus the fixture set with `focus()`.
 */
const relayout = () => {
  const focused = document.activeElement as HTMLElement | null
  for (const root of document.querySelectorAll<HTMLElement>(
    `[data-typography-scope]`
  )) {
    if (root.parentElement?.closest(`[data-typography-scope]`)) continue
    const before = root.style.display
    root.style.display = `none`
    void root.offsetHeight
    root.style.display = before
    void root.offsetHeight
  }
  if (focused && focused !== document.body) focused.focus()
}

/** A fixture page for diagnostics outside the oracle (stylesheet swaps). */
export async function openDiagnosticPage(
  plan: FixturePlan,
  width: number,
  css: string | MediaStylesheet[],
  tokens: readonly string[] = publicTokens
) {
  browser ??= launchReceivingBrowser()
  const context = await (await browser).newContext()
  const page = await openPage(context, plan, width, css, tokens)
  return { page, close: () => context.close() }
}

async function openPage(
  context: BrowserContext,
  plan: FixturePlan,
  width: number,
  css: string | MediaStylesheet[],
  tokens: readonly string[] = publicTokens
): Promise<FixturePage> {
  const p = await context.newPage()
  p.setDefaultTimeout(60000)
  await p.setViewportSize({ width, height: 900 })
  await route(
    p,
    page(plan),
    typeof css === `string` ? [] : css.map((s) => s.css)
  )
  await bounded(
    `load`,
    p.goto(`${origin}/fixture.html`, { waitUntil: `domcontentloaded` })
  )
  await p.addScriptTag({ content: pageProgram })
  await p.evaluate(
    ([roots, focus]) =>
      (window as unknown as LoweringWindow).__lowering.build(roots, focus),
    [plan.roots, plan.focus] as [ElementPlan[], string | undefined]
  )
  await bounded(
    `apply`,
    typeof css === `string`
      ? p.evaluate(
          (t) => (window as unknown as LoweringWindow).__lowering.apply(t),
          css
        )
      : p.evaluate(
          ([parts, text]) =>
            (window as unknown as LoweringWindow).__lowering.links(parts, text),
          [
            css.map(({ media }) => ({ media })),
            css.map((s) => s.css).join(`\n`),
          ] as const
        )
  )
  return {
    raw: p,
    tokens,
    swap: (text) =>
      bounded(
        `swap`,
        p.evaluate(
          (t) => (window as unknown as LoweringWindow).__lowering.apply(t),
          text
        )
      ),
    resize: (width) =>
      bounded(`resize`, p.setViewportSize({ width, height: 900 })),
    read: (name) =>
      bounded(
        `read ${name}`,
        p.evaluate(
          ([n, t]) =>
            (window as unknown as LoweringWindow).__lowering.read(n, t),
          [name, tokens] as const
        )
      ),
    stored: (name, keys) =>
      p.evaluate(
        ([n, k]) =>
          (window as unknown as LoweringWindow).__lowering.stored(n, k),
        [name, keys] as const
      ),
    coverage: () =>
      p.evaluate(
        (c) => (window as unknown as LoweringWindow).__lowering.coverage(c),
        plan.history.className
      ),
  }
}

/** Property-level differences for keys whose hashes differ. */
async function details(
  keys: string[],
  a: { page: FixturePage; name: string },
  b: { page: FixturePage; name: string }
): Promise<Difference[]> {
  if (!keys.length) return []
  const [x, y] = await Promise.all([
    a.page.stored(a.name, keys),
    b.page.stored(b.name, keys),
  ])
  const out: Difference[] = []
  keys.forEach((key, i) => {
    const p = x.entries[i],
      q = y.entries[i]
    if (!p || !q) {
      out.push({
        key,
        property: `(element)`,
        reference: String(!!p),
        production: String(!!q),
      })
      return
    }
    if (p.values.length !== q.values.length) {
      out.push({
        key,
        property: `(generated box)`,
        reference: p.values.length === 1 ? p.values[0] : `generated`,
        production: q.values.length === 1 ? q.values[0] : `generated`,
      })
      return
    }
    let n = 0
    x.properties.forEach((property, j) => {
      if (p.values[j] !== q.values[j] && n++ < 6)
        out.push({
          key,
          property,
          reference: p.values[j],
          production: q.values[j],
        })
    })
    a.page.tokens.forEach((property, j) => {
      if (p.publicValues[j] !== q.publicValues[j] && n++ < 12)
        out.push({
          key,
          property,
          reference: p.publicValues[j],
          production: q.publicValues[j],
        })
    })
  })
  return out.slice(0, 60)
}

/** Split differing keys into tolerated ones and reported differences. */
async function compare(
  keys: string[],
  a: { page: FixturePage; name: string },
  b: { page: FixturePage; name: string }
): Promise<{ detail: Difference[]; tolerated: string[] }> {
  if (!keys.length) return { detail: [], tolerated: [] }
  const [x, y] = await Promise.all([
    a.page.stored(a.name, keys),
    b.page.stored(b.name, keys),
  ])
  const tolerated = keys.filter((_, i) => {
    const p = x.entries[i],
      q = y.entries[i]
    return (
      !!p &&
      !!q &&
      p.values.length === q.values.length &&
      p.values.every((v, j) => tolerates(v, q.values[j])) &&
      p.publicValues.every((v, j) => tolerates(v, q.publicValues[j]))
    )
  })
  const remaining = keys.filter((k) => !tolerated.includes(k))
  return { detail: await details(remaining, a, b), tolerated }
}

/**
 * At each width, read a reference page and a current page, then the
 * reference page again. A reference that changes between its own reads is a
 * setup failure, never a lowering verdict. Observations are made only after
 * every page has loaded, so a retried load leaves no partial trace.
 */
export async function observeLowering(
  plan: FixturePlan,
  css: { reference: string; production: string | MediaStylesheet[] },
  observe: (checkpoint: string, value: unknown) => void
) {
  const tokens = observedTokens(css.reference)
  for (let attempt = 1; ; attempt++) {
    browser ??= launchReceivingBrowser()
    const context = await (await browser).newContext()
    const observations: [string, unknown][] = []
    try {
      // Both pages load once, in parallel, and resize together. Viewport
      // changes only re-evaluate media; no stylesheet text is replaced.
      const [reference, production] = await Promise.all([
        openPage(context, plan, plan.widths[0], css.reference, tokens),
        openPage(context, plan, plan.widths[0], css.production, tokens),
      ])
      observations.push([`coverage`, await reference.coverage()])
      for (const [index, width] of plan.widths.entries()) {
        if (index > 0)
          await Promise.all([reference.resize(width), production.resize(width)])
        // Playwright WebKit can keep stale block layout on this page sequence:
        // identical DOM, computed styles and loaded faces, a different root
        // height until the next layout. Real Safari 27 and every standalone
        // replay lay out correctly (December 2). Rebuilding each root's boxes
        // clears it; the fixture's focus is restored the way it was set.
        if (receivingBrowserChoice().engine === `webkit`)
          await Promise.all(
            [reference, production].map((page) => page.raw.evaluate(relayout))
          )
        const first = await reference.read(`first`)
        const current = await production.read(`current`)
        const repeat = await reference.read(`repeat`)
        const unstable = [
          ...differing(first.standard, repeat.standard),
          ...differing(first.tokens, repeat.tokens),
        ]
        if (unstable.length) {
          const changed = await details(
            unstable.slice(0, 5),
            { page: reference, name: `first` },
            { page: reference, name: `repeat` }
          )
          throw Error(
            `setup: reference computed styles changed between reads at ${width}px: ${changed
              .slice(0, 8)
              .map(
                (d) =>
                  `${d.key} ${d.property}: ${d.reference} → ${d.production}`
              )
              .join(`; `)}`
          )
        }
        const keys = [
          ...new Set([
            ...differing(first.standard, current.standard),
            ...differing(first.tokens, current.tokens),
          ]),
        ]
        observations.push([
          `width`,
          {
            width,
            reference: first,
            production: current,
            ...(await compare(
              keys,
              { page: reference, name: `first` },
              { page: production, name: `current` }
            )),
          },
        ])
      }
      for (const [checkpoint, value] of observations) observe(checkpoint, value)
      return
    } catch (error) {
      const loading = /setup: load did not settle|page\.goto: Timeout/.test(
        String(error)
      )
      if (!loading || attempt === 3) throw error
      await discardBrowser()
    } finally {
      // A context that will not close takes its browser with it; the next
      // history launches a fresh one rather than inheriting a wedged engine.
      await bounded(`close`, context.close(), 30000).catch(discardBrowser)
    }
  }
}
