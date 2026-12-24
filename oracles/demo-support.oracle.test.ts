// oracle-browsers: chromium

/**
 * These oracles own the built App's capability gate, reference comparison and
 * token/prose adoption at its settled ready/error checkpoint. They observe the
 * actual Workspace and Journal in all four hosts, plus semantic prose receiving.
 *
 * ```ts
 * App() // → preview with text-box support, independent of optional cap-height adjustment
 * App() // → comparison consumes scale() once, beside ordinary Inter
 * App() // → app gaps respond to spacing tokens; editor stays fixed Inter
 * App() // → native text uses its selected source, weight and reference role
 * App() // → profile changes retain project/prose reference composition
 * App() // → body-sized tables, complete bold source/code, abbreviations and terminal cleanup
 * ```
 * Applying cap-height adjustment to scale() normalizes twice. A raw size token
 * or CSS weight override similarly loses the chosen face. Tokens govern app
 * spacing, while managed flow compensates exterior reserves and prose supplies
 * content defaults. Borders, art, native frames and fixed instruments stay free.
 *
 * For every supported capability combination, ordinary sizing requires trimming
 * but not cap-height adjustment. For every selected comparison source, its size
 * is normalized once and raw Inter retains its authored ordinary settings.
 * For every sampled App role, the complete selected source packet survives host,
 * size and profile changes. For every sampled app gap, independent spacing-token
 * updates govern layout without changing editor typography. For every managed
 * project/Journal case, reference composition survives exterior-profile changes.
 * Vanilla prose retains body table sizing, bold source/code, abbreviation styling
 * and wrapped terminal cleanup. Decisions by Kyle Mathews (GitHub KyleAMathews),
 * 2026-11-21/23/24: shared source/composition laws, adopted typography.js prose
 * defaults, and audit the actual demo's use of the current compiler.
 *
 * Independent static outlines predict physical em and code. Authored Inter line
 * geometry predicts managed composition; an ordinary unscoped Inter control
 * supplies native normal-line rounding for the untouched comparison. The App
 * driver waits for fonts and CSS transitions, then observes complete settled
 * receiving data including errors and cleanup. Each law runs a fresh lifecycle
 * per full plan; every driver invocation reruns production, including determinism.
 * Coverage is finite Chromium capability/comparison and four-host App receiving,
 * two exact App sources at16/20, compact/extended profiles and token updates1/1.5.
 * It does not establish perceptual equality, every component, native input paint,
 * universal glyph safety, older browsers or cross-OS behavior.
 */
import fs from "node:fs/promises"
import { codeAnchors } from "./code-font-inputs"
import { physical as appearancePhysical } from "./apparent-size-model"
import { mkdtempSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import http from "node:http"
import { execFileSync } from "node:child_process"
import { beforeAll, afterAll } from "vitest"
import { chromium, type Browser } from "playwright"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
// A private build: rebuilding prototype/dist/demo in place empties it while
// other oracles on the same host read it.
const root = mkdtempSync(path.join(os.tmpdir(), `demo-support-`))
let server: http.Server, browser: Browser, url: string
beforeAll(async () => {
  execFileSync(
    process.execPath,
    [
      `-e`,
      `require("./demo/build.cjs").build({ outDir: process.argv[1] }).catch((e) => { console.error(e); process.exit(1) })`,
      root,
    ],
    { cwd: process.cwd(), stdio: `pipe`, timeout: 60000 }
  )
  const mime: Record<string, string> = {
    ".html": `text/html`,
    ".js": `text/javascript`,
    ".mjs": `text/javascript`,
    ".css": `text/css`,
    ".json": `application/json`,
    ".woff2": `font/woff2`,
    ".ttf": `font/ttf`,
    ".otf": `font/otf`,
  }
  server = http.createServer((req, res) => {
    void (async () => {
      const name = decodeURIComponent(
        new URL(req.url ?? `/`, `http://localhost`).pathname
      )
      const file = path.resolve(root, `.${name === `/` ? `/index.html` : name}`)
      if (!file.startsWith(root + path.sep)) {
        res.writeHead(403).end()
        return
      }
      try {
        const bytes = await fs.readFile(file)
        res.writeHead(200, {
          "content-type":
            mime[path.extname(file)] ?? `application/octet-stream`,
        })
        res.end(bytes)
      } catch {
        res.writeHead(404).end()
      }
    })()
  })
  await new Promise<void>((resolve, reject) => {
    server.once(`error`, reject)
    server.listen(0, `127.0.0.1`, resolve)
  })
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}/`
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH ??
      `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
  })
}, 90000)
afterAll(async () => {
  const results = await Promise.allSettled([
    (async () => {
      await browser?.close()
    })(),
    (async () => {
      if (server?.listening)
        await new Promise<void>((resolve, reject) =>
          server.close((e) => (e ? reject(e) : resolve()))
        )
    })(),
  ])
  const failed = results.filter(
    (r): r is PromiseRejectedResult => r.status === `rejected`
  )
  if (failed.length)
    throw new AggregateError(
      failed.map((r) => r.reason),
      `Demo resource cleanup failed`
    )
})
const cases = [false, true].flatMap((capHeight) =>
  [false, true].flatMap((textBox) =>
    [false, true].map((fontMetrics) => ({ capHeight, textBox, fontMetrics }))
  )
)
oracleProperty({
  id: `demo-support`,
  owns: [`demo/main.tsx#App`],
  law: {
    statement: `The demo renders its ordinary-font-size preview exactly when text-box trimming or the portable block path (font metric descriptors) is available, independently of optional cap-height adjustment support; otherwise its message names the missing capability.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: use ordinary font-size without a font-size-adjust prerequisite. Portable block path for browsers without text-box (docs/HANDOFF-20261129.md: Firefox 153 uses it; oracles/portable-block).`,
    limits: `Fresh Chromium pages with mocked feature detection and actual current CSS/Inter assets; the demo's default prepared sources supply block families; does not emulate old-browser layout or certify every App interaction.`,
  },
  histories: {
    enumerated: cases,
    states: [
      `adjustment-unavailable`,
      `trimming-unavailable`,
      `preview-supported`,
      `portable-preview`,
      `preview-unavailable`,
    ],
  },
  reached: (h) => [
    ...(!h.capHeight ? [`adjustment-unavailable`] : []),
    h.textBox
      ? `preview-supported`
      : h.fontMetrics
        ? `portable-preview`
        : `preview-unavailable`,
    ...(!h.textBox ? [`trimming-unavailable`] : []),
  ],
  model: (h) => ({ ready: h.textBox || h.fontMetrics }),
  driver: async (h, observe) => {
    const errors: string[] = []
    const page = await browser.newPage({
      viewport: { width: 1280, height: 1000 },
    })
    page.on(`pageerror`, (e) => errors.push(String(e)))
    try {
      await page.addInitScript((h) => {
        const original = CSS.supports.bind(CSS)
        CSS.supports = ((...args: string[]) => {
          if (args[0] === `font-size-adjust` && args[1] === `cap-height 1`)
            return h.capHeight
          if (args[0] === `text-box`) return h.textBox
          return Reflect.apply(original, CSS, args)
        }) as typeof CSS.supports
        if (!h.fontMetrics)
          for (const d of [
            `ascentOverride`,
            `descentOverride`,
            `lineGapOverride`,
          ])
            delete (FontFace.prototype as unknown as Record<string, unknown>)[d]
      }, h)
      await page.goto(url)
      await page.waitForFunction(
        () => {
          const app = (
            window as unknown as {
              typographyDemo?: { getState(): { ready: boolean } }
            }
          ).typographyDemo
          return (
            app?.getState().ready || !!document.querySelector(`[role="alert"]`)
          )
        },
        {},
        { timeout: 20000 }
      )
      observe(`preview`, {
        ...(await page.evaluate(() => {
          const app = (
            window as unknown as {
              typographyDemo?: { getState(): { ready: boolean } }
            }
          ).typographyDemo
          const text =
            document.querySelector(`[role="alert"]`)?.textContent ?? ``
          const root = document.querySelector(`.typography`)
          return {
            ready: !!app?.getState().ready,
            trimMessage: /text(?:[- ]box| trimming)|metrics view/i.test(text),
            messageMentionsAdjustment: /needs.*font-size-adjust/.test(text),
            fontSize: root ? parseFloat(getComputedStyle(root).fontSize) : null,
            lineHeight: root
              ? parseFloat(getComputedStyle(root).lineHeight)
              : null,
          }
        })),
        errors,
      })
    } catch (error) {
      observe(`preview`, { error: String(error), errors })
    } finally {
      const cleanupErrors: string[] = []
      try {
        await page.close()
      } catch (error) {
        cleanupErrors.push(String(error))
      }
      observe(`cleanup`, { errors: cleanupErrors })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as {
      ready: boolean
      trimMessage: boolean
      messageMentionsAdjustment: boolean
      fontSize: number
      lineHeight: number
      errors: string[]
      error?: string
    }
    if (!o || o.error || o.errors?.length || o.ready !== m.ready)
      return violation(
        `preview`,
        `preview readiness differs from active CSS requirements`,
        `capability`
      )
    const primary = m.ready
      ? Math.abs(o.fontSize - 16) < 0.06 &&
        Math.abs(o.lineHeight - (16 * (1984 + 494)) / 2048) < 0.06
        ? undefined
        : violation(
            `preview`,
            `Supported preview did not render ordinary Inter-reference geometry`,
            `capability`
          )
      : o.trimMessage
        ? undefined
        : violation(
            `preview`,
            `Unsupported message does not name the missing capability`,
            `capability`
          )
    if (primary) return primary
    const cleanup = trace.find((t) => t.checkpoint === `cleanup`)?.value as
      | { errors: string[] }
      | undefined
    return !cleanup || cleanup.errors.length
      ? violation(
          `cleanup`,
          `Owned page cleanup failed: ${cleanup?.errors.join(`; `)}`,
          `capability`
        )
      : pass
  },
  calibrations: [
    {
      name: `ready without trimming or font metrics`,
      law: `capability`,
      history: {
        enumerated: cases.findIndex(
          (c) => c.capHeight && !c.textBox && !c.fontMetrics
        ),
      },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `preview`
            ? { ...t, value: { ...(t.value as object), ready: true } }
            : t
        ),
    },
    {
      name: `blocks without cap-height adjustment`,
      law: `capability`,
      history: {
        enumerated: cases.findIndex(
          (c) => !c.capHeight && c.textBox && c.fontMetrics
        ),
      },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), ready: false },
        })),
    },
  ],
})

// The comparison is a real consumer of scale(), not a second normalization
// experiment. The independently measured source anchors predict its one em.
type ComparisonDemoAPI = {
  getState(): {
    ready: boolean
    settings: { body: string; size: number; leading: string | number }
  }
  setSettings(value: {
    body: string
    size: number
    leading: string | number
  }): void
}
type ComparisonObservation = {
  errors: string[]
  error?: string
  physical: number
  family: string
  weight: string
  style: string
  nativeAdvance: number
  rawLine: string
  cap: number
  line: number
  adjust: string
  rawSize: number
  rawAdjust: string
  rawFamily: string
  rawWeight: string
  rawStyle: string
  rawAdvance: number
}
const referenceCases = (
  [`inter`, `work-sans`, `source-serif-4`] as const
).flatMap((font) =>
  [16, 20].flatMap((size) =>
    [390, 1440].flatMap((width) =>
      [`normal` as const, 1.37].map((leading) => ({
        font,
        size,
        width,
        leading,
      }))
    )
  )
)

oracleProperty({
  id: `demo-reference-normalization`,
  owns: [`demo/main.tsx#App`],
  law: {
    statement: `For every selected source and supported viewport, the live comparison consumes the current normalized scale once at the authored size and line height, while its ordinary Inter control keeps the same authored CSS settings.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: demo uses the current typography output without stale hardcoded CSS. Existing ordinary-font-size/once-only source normalization law,2026-11-23.`,
    limits: `Actual Chromium App; three exact static400sources,16/20reference sizes,390/1440viewports and normal/numeric leading. This is source handoff/cap/leading receiving, not a perceptual equality claim.`,
  },
  histories: {
    enumerated: referenceCases,
    states: [`inter`, `non-inter`, `mobile`, `desktop`, `normal`, `numeric`],
  },
  reached: (h) => [
    h.font === `inter` ? `inter` : `non-inter`,
    h.width === 390 ? `mobile` : `desktop`,
    h.leading === `normal` ? `normal` : `numeric`,
  ],
  model: (h) => {
    const face = codeAnchors.find(
      (f) => f.family === h.font && f.weight === 400 && f.style === `normal`
    )!
    const physical = appearancePhysical(h.size, face)
    return {
      physical,
      cap: (physical * face.capHeight) / face.unitsPerEm,
      line: h.size * (h.leading === `normal` ? 2478 / 2048 : h.leading),
    }
  },
  driver: async (h, observe) => {
    const page = await browser.newPage({
      viewport: { width: h.width, height: 1000 },
    })
    const errors: string[] = []
    page.on(`pageerror`, (e) => errors.push(String(e)))
    try {
      await page.goto(url)
      await page.waitForFunction(
        () =>
          (
            window as unknown as { typographyDemo: ComparisonDemoAPI }
          ).typographyDemo?.getState().ready
      )
      const family = {
        inter: `Inter`,
        "work-sans": `Work Sans`,
        "source-serif-4": `Source Serif 4`,
      }[h.font]!
      await page.evaluate(
        ({ family, size, leading }) =>
          (
            window as unknown as { typographyDemo: ComparisonDemoAPI }
          ).typographyDemo.setSettings({
            body: family,
            size,
            leading,
          }),
        { family, size: h.size, leading: h.leading }
      )
      await page.waitForFunction(
        ({ family, size, leading }) => {
          const s = (
            window as unknown as { typographyDemo: ComparisonDemoAPI }
          ).typographyDemo?.getState()
          return (
            s?.ready &&
            s.settings.body === family &&
            s.settings.size === size &&
            s.settings.leading === leading
          )
        },
        { family, size: h.size, leading: h.leading }
      )
      await page.evaluate(async () => {
        await document.fonts.ready
        document.body.getBoundingClientRect()
        await Promise.allSettled(
          document.getAnimations().map((a) => a.finished)
        )
      })
      const values = await page.evaluate(
        ({ h }) => {
          const source = document.querySelector(
              `[data-testid="normalized-reference"]`
            )!,
            raw = document.querySelector(`[data-testid="plain-inter"]`)!
          const cap = document.createElement(`span`)
          cap.style.cssText = `position:absolute;display:block;height:1cap;width:0;visibility:hidden;`
          source.append(cap)
          try {
            const a = getComputedStyle(source),
              b = getComputedStyle(raw)
            return {
              family: a.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
              weight: a.fontWeight,
              style: a.fontStyle,
              rawLine: b.lineHeight,
              nativeAdvance: (() => {
                const clean = document.createElement(`div`)
                clean.style.cssText = `position:absolute;white-space:pre;font:400 ${h.size}px/${h.leading} Inter;font-size-adjust:none;`
                clean.innerHTML = `<i style="display:inline-block;width:0;height:0"></i>x<br><i style="display:inline-block;width:0;height:0"></i>x`
                document.body.append(clean)
                try {
                  const [first, second] = [...clean.querySelectorAll(`i`)].map(
                    (e) => e.getBoundingClientRect().top
                  )
                  return second - first
                } finally {
                  clean.remove()
                }
              })(),
              physical: parseFloat(a.fontSize),
              adjust: a.fontSizeAdjust,
              line: parseFloat(a.lineHeight),
              cap: cap.getBoundingClientRect().height,
              rawSize: parseFloat(b.fontSize),
              rawAdjust: b.fontSizeAdjust,
              rawFamily: b.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
              rawWeight: b.fontWeight,
              rawStyle: b.fontStyle,
              rawAdvance: (() => {
                const probe = document.createElement(`span`)
                probe.style.cssText = `display:block;position:absolute;white-space:pre;font:inherit;font-size-adjust:none;`
                probe.innerHTML = `<i style="display:inline-block;width:0;height:0"></i>x<br><i style="display:inline-block;width:0;height:0"></i>x`
                raw.append(probe)
                try {
                  const [first, second] = [...probe.querySelectorAll(`i`)].map(
                    (e) => e.getBoundingClientRect().top
                  )
                  return second - first
                } finally {
                  probe.remove()
                }
              })(),
            }
          } finally {
            cap.remove()
          }
        },
        { h }
      )
      observe(`comparison`, { ...values, errors })
    } catch (error) {
      observe(`comparison`, { error: String(error), errors })
    } finally {
      try {
        await page.close()
        observe(`cleanup`, { errors: [] })
      } catch (error) {
        observe(`cleanup`, { errors: [String(error)] })
      }
    }
  },
  check: (h, trace, expected) => {
    const a = trace.find((t) => t.checkpoint === `comparison`)?.value as
      | Partial<ComparisonObservation>
      | undefined
    const fail = (message: string) =>
      violation(`comparison`, message, `reference consumer`)
    if (!a || a.error || !Array.isArray(a.errors) || a.errors.length)
      return fail(`comparison did not settle: ${JSON.stringify(a)}`)
    const near = (x: unknown, y: number) =>
      typeof x === `number` && Number.isFinite(x) && Math.abs(x - y) <= 0.06
    if (
      a.family !==
        {
          inter: `Inter`,
          "work-sans": `Work Sans`,
          "source-serif-4": `Source Serif 4`,
        }[h.font] ||
      a.weight !== `400` ||
      a.style !== `normal` ||
      !near(a.physical, expected.physical) ||
      !near(a.cap, expected.cap) ||
      !near(a.line, expected.line) ||
      a.adjust !== `none` ||
      !near(a.rawSize, h.size) ||
      a.rawAdjust !== `none` ||
      a.rawFamily !== `Inter` ||
      a.rawWeight !== `400` ||
      a.rawStyle !== `normal` ||
      !near(
        a.rawAdvance,
        h.leading === `normal` ? a.nativeAdvance! : expected.line
      ) ||
      (h.leading === `normal` && a.rawLine !== `normal`)
    )
      return fail(
        `comparison differs: ${JSON.stringify({ actual: a, expected })}`
      )
    const cleanup = trace.find((t) => t.checkpoint === `cleanup`)?.value as
      | { errors: string[] }
      | undefined
    return !cleanup || cleanup.errors.length
      ? violation(
          `cleanup`,
          `comparison page cleanup failed`,
          `reference consumer`
        )
      : pass
  },
  calibrations: [
    {
      name: `retired cap adjustment reapplied`,
      law: `reference consumer`,
      history: { enumerated: 8 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `comparison`
            ? {
                ...t,
                value: {
                  ...(t.value as object),
                  adjust: `cap-height 0.7275390625`,
                },
              }
            : t
        ),
    },
  ],
})

type AuditPlan = {
  host: `radix` | `mui` | `base-ui` | `shadcn`
  size: number
  density: number
  font: `work-sans` | `source-serif-4`
}
type AuditAPI = {
  setIntegration(host: string): void
  setTab(tab: string): void
  setSettings(settings: Record<string, string | number>): void
  getState(): {
    ready: boolean
    integration: string
    settings: Record<string, string | number>
  }
}
type RoleObservation = {
  family: string
  style: string
  size: number
  reference: number
  weight: number
  adjust: string
}
type AuditPhase = {
  profile: string
  spaces: number[]
  standardSpaces: number[]
  chrome: { size: string; line: string; padding: string; family: string }
  stat: RoleObservation
  action: RoleObservation
  actionLabel: RoleObservation
  iconInset: number | null
  heading: RoleObservation
  badge: RoleObservation
  table: RoleObservation | null
  textButton: RoleObservation
  projectBaselines: number
  deckEnd: number
  quotePadding: number
  quoteInset: number
  vanilla: {
    table: RoleObservation
    tableLine: number
    tablePadding: number
    th: RoleObservation
    dt: RoleObservation
    dtCode: RoleObservation
    thCode: RoleObservation
    abbr: { line: string; decoration: string; cursor: string }
    terminalMargins: number[]
    quoteHeights: number[]
  }
}
const auditCases: AuditPlan[] = (
  [`radix`, `mui`, `base-ui`, `shadcn`] as const
).flatMap((host) =>
  [16, 20].flatMap((size) =>
    [1, 1.5].flatMap((density) =>
      ([`work-sans`, `source-serif-4`] as const).map((font) => ({
        host,
        size,
        density,
        font,
      }))
    )
  )
)
async function auditApp(
  h: AuditPlan
): Promise<{ phases: AuditPhase[]; errors: string[]; error?: string }> {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1100 },
  })
  const errors: string[] = [],
    phases: AuditPhase[] = []
  page.on(`pageerror`, (error) => errors.push(String(error)))
  let primary: unknown
  try {
    await page.goto(url)
    await page.waitForFunction(
      () =>
        (
          window as unknown as { typographyDemo: AuditAPI }
        ).typographyDemo?.getState().ready
    )
    for (const profile of [`compact`, `extended`]) {
      await page.evaluate(
        ({ h, profile }) => {
          const app = (window as unknown as { typographyDemo: AuditAPI })
            .typographyDemo
          app.setIntegration(h.host)
          app.setTab(`workspace`)
          app.setSettings({
            body: h.font === `work-sans` ? `Work Sans` : `Source Serif 4`,
            heading: h.font === `work-sans` ? `Work Sans` : `Source Serif 4`,
            size: h.size,
            leading: 1.37,
            headingLeading: 1.1,
            profile,
          })
        },
        { h, profile }
      )
      await page.waitForFunction(
        ({ h, profile }) => {
          const s = (
            window as unknown as { typographyDemo: AuditAPI }
          ).typographyDemo?.getState()
          return (
            s?.ready &&
            s.integration === h.host &&
            s.settings.size === h.size &&
            s.settings.body ===
              (h.font === `work-sans` ? `Work Sans` : `Source Serif 4`) &&
            s.settings.profile === profile
          )
        },
        { h, profile }
      )
      await page.evaluate(async () => {
        await document.fonts.ready
        document.body.getBoundingClientRect()
        await Promise.allSettled(
          document.getAnimations().map((a) => a.finished)
        )
      })
      const observed = await page.evaluate(
        ({ h, profile }) => {
          const root = document.querySelector(`.app-preview`) as HTMLElement
          // Compare a baseline palette with an independent token update. The
          // chosen step stays free; a fixed pixel or copied rhythm formula does not.
          const scale = [4, 8, 12, 16, 24, 32, 40, 48, 64]
          const setSpaces = (density: number) =>
            scale.forEach((native, i) =>
              root.style.setProperty(
                `--type-space-${i + 1}`,
                `${((native * h.size) / 16) * density}px`
              )
            )
          const q = (selector: string) =>
            root.querySelector(selector) as HTMLElement
          const n = (selector: string, key: keyof CSSStyleDeclaration) =>
            parseFloat(String(getComputedStyle(q(selector))[key]))
          const spaces = () => [
            n(`.stats-grid`, `columnGap`),
            n(`.stat-card`, `paddingTop`),
            n(`.stat-card`, `paddingRight`),
            n(`.stat-card`, `paddingBottom`),
            n(`.workspace-content`, `paddingTop`),
            n(`.workspace-content`, `paddingRight`),
            n(`.page-heading`, `marginBottom`),
            n(`.project-actions`, `columnGap`),
            n(`.chart-axis`, `paddingTop`),
            n(`.chart-axis`, `paddingBottom`),
            n(`.chart-days`, `paddingLeft`),
            n(`.chart-days`, `marginTop`),
            n(`.table-footer`, `columnGap`),
            n(`.table-footer`, `paddingTop`),
          ]
          setSpaces(1)
          const standardSpaces = spaces()
          setSpaces(h.density)
          const role = (e: Element): RoleObservation => {
            const s = getComputedStyle(e)
            return {
              family: s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
              style: s.fontStyle,
              size: parseFloat(s.fontSize),
              reference: parseFloat(
                s.getPropertyValue(`--type-reference-size`)
              ),
              weight: Number(s.fontWeight),
              adjust: s.fontSizeAdjust,
            }
          }
          const header =
            q(`tbody tr:first-child th[scope="row"]`) ??
            q(`tbody tr:first-child th`)
          const texts = header.querySelectorAll(
            `p, .rt-Text, .MuiTypography-root, .demo-headless-text`
          )
          const baseline = (e: Element) => {
            const marker = document.createElement(`i`)
            marker.style.cssText = `display:inline-block;width:0;height:0;font-size:0;line-height:0;vertical-align:baseline;font-size-adjust:none;`
            e.append(marker)
            try {
              return marker.getBoundingClientRect().top
            } finally {
              marker.remove()
            }
          }
          const a = baseline(texts[0]),
            b = baseline(texts[1])
          const chrome = getComputedStyle(
            document.querySelector(`.typography-devtools`)!
          )
          const badge = q(
            `tbody tr:first-child :is(.rt-Badge,.MuiChip-root,.demo-base-badge,[data-slot="badge"])`
          )
          return {
            profile,
            spaces: spaces(),
            standardSpaces,
            chrome: {
              family: chrome.fontFamily
                .split(`,`)[0]
                .replaceAll(`"`, ``)
                .trim(),
              size: chrome.fontSize,
              line: chrome.lineHeight,
              padding: chrome.padding,
            },
            stat: role(q(`.stat-value > :first-child`)),
            action: role(q(`.project-actions > button`)),
            actionLabel: role(
              q(`.project-actions > button .type-control-label`)
            ),
            iconInset: q(`.demo-input-with-icon input`)
              ? n(`.demo-input-with-icon input`, `paddingInlineStart`)
              : null,
            heading: role(
              q(
                `.page-heading :is(.rt-Heading,.MuiTypography-root,.demo-headless-text):not(.app-eyebrow)`
              )
            ),
            badge: role(badge),
            table: h.host === `base-ui` ? role(q(`.demo-base-table`)) : null,
            textButton: role(q(`.app-text-button > :first-child`)),
            projectBaselines: b - a,
          }
        },
        { h, profile }
      )
      await page.evaluate(() =>
        (
          window as unknown as { typographyDemo: AuditAPI }
        ).typographyDemo.setTab(`journal`)
      )
      await page.locator(`.article-deck`).waitFor()
      const prose = await page.evaluate(
        ({ h }) => {
          const deck = getComputedStyle(
              document.querySelector(`.article-deck`)!
            ),
            quote = getComputedStyle(
              document.querySelector(`.journal-view blockquote`)!
            )
          const fixture = document.createElement(`article`)
          fixture.className = ``
          fixture.innerHTML =
            `<div style="font-size:${h.size * 2}px;line-height:${h.size * 3}px"><table><thead><tr><th>Heading <code>x</code></th></tr></thead><tbody><tr><td>Body</td></tr></tbody></table></div><dl><dt>Term <code>x</code></dt><dd>Definition</dd></dl><p><abbr>CSS</abbr></p>` +
            [0, 1, 3]
              .map(
                (depth) =>
                  `<blockquote>${`<div>`.repeat(depth)}<p>One line.</p>${`</div>`.repeat(depth)}</blockquote>`
              )
              .join(``)
          document.querySelector(`.app-preview`)!.append(fixture)
          const q = (selector: string) =>
            fixture.querySelector(selector) as HTMLElement
          const role = (e: Element): RoleObservation => {
            const s = getComputedStyle(e)
            return {
              family: s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
              style: s.fontStyle,
              size: parseFloat(s.fontSize),
              reference: parseFloat(
                s.getPropertyValue(`--type-reference-size`)
              ),
              weight: Number(s.fontWeight),
              adjust: s.fontSizeAdjust,
            }
          }
          let vanilla: AuditPhase[`vanilla`]
          try {
            const abbr = getComputedStyle(q(`abbr`))
            vanilla = {
              table: role(q(`table`)),
              tableLine: parseFloat(getComputedStyle(q(`table`)).lineHeight),
              tablePadding: parseFloat(getComputedStyle(q(`table`)).paddingTop),
              th: role(q(`th`)),
              dt: role(q(`dt`)),
              dtCode: role(q(`dt code`)),
              thCode: role(q(`th code`)),
              abbr: {
                line: abbr.textDecorationLine,
                decoration: abbr.textDecorationStyle,
                cursor: abbr.cursor,
              },
              terminalMargins: [
                ...fixture.querySelectorAll(`blockquote p`),
              ].map((e) => parseFloat(getComputedStyle(e).marginBlockEnd)),
              quoteHeights: [...fixture.querySelectorAll(`blockquote`)].map(
                (e) => e.getBoundingClientRect().height
              ),
            }
          } finally {
            fixture.remove()
          }
          return {
            vanilla,
            deckEnd: parseFloat(deck.marginBlockEnd),
            quotePadding: parseFloat(quote.paddingInlineStart),
            quoteInset: parseFloat(quote.marginInlineStart),
          }
        },
        { h }
      )
      phases.push({ ...observed, ...prose })
    }
  } catch (error) {
    primary = error
  } finally {
    try {
      await page.close()
    } catch (error) {
      errors.push(`cleanup: ${String(error)}`)
    }
  }
  return { phases, errors, ...(primary ? { error: String(primary) } : {}) }
}
for (const law of [`spacing`, `roles`, `composition`, `vanilla`] as const)
  oracleProperty({
    id: `demo-app-${law}`,
    owns: [
      `demo/main.tsx#App`,
      `demo/main.tsx#Workspace`,
      `demo/main.tsx#Journal`,
      `demo/components.tsx#textStyle`,
      `demo/components.tsx#Badge`,
      `demo/headless-components.tsx#textStyle`,
      `demo/headless-components.tsx#Badge`,
      `demo/headless-components.tsx#TableRoot`,
      `demo/spacing.ts#space`,
      `src/typography/shadcn.ts#createShadcnThemeOptions`,
      `src/typography/prose-styles.ts#createProseStyles`,
    ],
    law: {
      statement:
        law === `spacing`
          ? `Themed app gaps and insets consume the generated spacing palette and independent token updates, while fixed editor typography remains isolated.`
          : law === `roles`
            ? `App text uses complete library source roles at the chosen native/reference sizes and exact weight rather than raw CSS em or weight overrides.`
            : law === `composition`
              ? `Managed project labels and vanilla article gaps retain authored reference composition across exterior profiles; quote decoration does not replace prose inset geometry.`
              : `Vanilla prose resets tables to the body source and leading, uses normalized bold definition/table headings, decorates plain abbreviations and removes terminal child gaps through wrappers.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: audit and repair demo token adoption and vanilla typography.js defaults. Existing normalized library role, body-size rhythm, fixed editor and profile-independent composition decisions,2026-11-21/23. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font designer's sizing; emphasis inherits the surrounding size, and only each role's base face is normalized.`,
      limits: `Actual four-host Chromium App at16/20, WorkSans/SourceSerif400/700, compact/extended profiles; token updates1/1.5 leave type/prose unchanged. Declared native shadcn500without exact source stays physical. Sampled roles/layouts, not every component or native paint.`,
    },
    histories: {
      enumerated: auditCases,
      states: [
        `radix`,
        `mui`,
        `base-ui`,
        `shadcn`,
        `work-sans`,
        `source-serif-4`,
        `token-update`,
        `large`,
      ],
    },
    reached: (h) => [
      h.host,
      h.font,
      ...(h.density !== 1 ? [`token-update`] : []),
      ...(h.size === 20 ? [`large`] : []),
    ],
    model: (h) => {
      const face = (weight: number) =>
        codeAnchors.find(
          (f) =>
            f.family === h.font && f.weight === weight && f.style === `normal`
        )
      // An explicit weight is emphasis: it keeps the font designer's sizing at
      // the em of the role's upright base face (`base`, body 400 or heading
      // 700); controls are their own base faces. Decision by Kyle Mathews
      // (GitHub KyleAMathews), 2026-12-08.
      const role = (reference: number, weight: number, base = weight) => ({
        reference,
        weight,
        family: h.font === `work-sans` ? `Work Sans` : `Source Serif 4`,
        style: `normal`,
        size: face(base)
          ? appearancePhysical(reference, face(base)!)
          : reference,
      })
      const name = h.size * 2 ** -0.25,
        description = h.size * 2 ** -0.5,
        cap = 1490 / 2048
      return {
        vanillaBody: role(h.size, 400),
        vanillaBold: role(h.size, 700, 400),
        vanillaCode: (() => {
          const source = face(700)!,
            base = face(400)!,
            code = codeAnchors.find(
              (f) =>
                f.family === `source-code-pro` &&
                f.weight === 700 &&
                f.style === `normal`
            )!
          return (
            (((0.92 * appearancePhysical(h.size, base) * source.xHeight) /
              source.unitsPerEm) *
              code.unitsPerEm) /
            code.xHeight
          )
        })(),
        palette: [0, 0.125, 0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4].map(
          (n) => n * h.size * h.density
        ),
        action: role(
          h.size *
            (h.host === `base-ui` || h.host === `mui`
              ? 1
              : h.host === `shadcn`
                ? 0.875
                : 2 ** -0.25),
          h.host === `radix` || h.host === `shadcn` ? 500 : 400
        ),
        stat: role(2 * h.size, 400, 700),
        heading: role(2 * h.size, 700),
        badge: role(
          h.size * (h.host === `shadcn` ? 0.75 : 2 ** -0.5),
          h.host === `shadcn` ? 500 : 400,
          400
        ),
        table: role(name, 400),
        textButton: role(description, 400),
        delta:
          (1.37 * (name + description) + cap * (description - name)) / 2 +
          h.size * 0.25 * h.density,
        // The deck is a flow block: its end margin is the block gap, its
        // offset in its padding (amended 2026-12-16: decision by Kyle
        // Mathews, GitHub KyleAMathews, flow blocks are reference line boxes).
        deck: (_profile: string) => h.size,
        quoteInset: 1.5 * h.size,
      }
    },
    driver: async (h, observe) => observe(`app`, await auditApp(h)),
    check: (h, trace, m) => {
      const a = trace[0]?.value as
        | Awaited<ReturnType<typeof auditApp>>
        | undefined
      const fail = (s: string) => violation(`app`, s, law),
        near = (x: number, y: number) =>
          Number.isFinite(x) && Math.abs(x - y) <= 0.15
      if (!a || a.error || a.errors.length || a.phases.length !== 2)
        return fail(`App acquisition: ${JSON.stringify(a)}`)
      for (const p of a.phases) {
        if (law === `spacing`) {
          if (
            p.spaces.some(
              (x, i) =>
                !m.palette.some((y) => near(x, y)) ||
                !near(x, p.standardSpaces[i] * h.density)
            )
          )
            return fail(
              `app spacing bypasses palette: ${JSON.stringify({ actual: p.spaces, palette: m.palette })}`
            )
          if (
            p.iconInset !== null &&
            !near(p.iconInset, h.size * 1.25 * h.density + 16)
          )
            return fail(`decorated icon inset differs: ${p.iconInset}`)
          if (
            p.chrome.family !== `Inter` ||
            p.chrome.size !== `12px` ||
            p.chrome.line !== `18px` ||
            p.chrome.padding !== a.phases[0].chrome.padding
          )
            return fail(`editor isolation differs`)
        }
        if (law === `roles`) {
          for (const actual of [p.action, p.actionLabel])
            if (
              actual.family !== m.action.family ||
              actual.style !== `normal` ||
              !near(actual.size, m.action.size) ||
              actual.weight !== m.action.weight ||
              actual.adjust !== `none`
            )
              return fail(
                `native action source differs: ${JSON.stringify({ actual, expected: m.action })}`
              )
          for (const key of [
            `stat`,
            `heading`,
            `badge`,
            `textButton`,
            ...(h.host === `base-ui` ? [`table` as const] : []),
          ] as const) {
            const actual = p[key],
              expected = m[key]
            if (
              !actual ||
              actual.family !== expected.family ||
              actual.style !== expected.style ||
              !near(actual.size, expected.size) ||
              !near(actual.reference, expected.reference) ||
              actual.weight !== expected.weight ||
              actual.adjust !== `none`
            )
              return fail(
                `${key} role differs: ${JSON.stringify({ actual, expected })}`
              )
          }
        }
        if (law === `vanilla`) {
          const v = p.vanilla
          for (const [actual, expected] of [
            [v.table, m.vanillaBody],
            [v.th, m.vanillaBold],
            [v.dt, m.vanillaBold],
          ] as const)
            if (
              actual.family !== expected.family ||
              actual.style !== expected.style ||
              !near(actual.size, expected.size) ||
              !near(actual.reference, expected.reference) ||
              actual.weight !== expected.weight ||
              actual.adjust !== `none`
            )
              return fail(
                `vanilla role differs: ${JSON.stringify({ actual, expected })}`
              )
          if (
            !near(v.tableLine, h.size * 1.37) ||
            !near(v.tablePadding, 0) ||
            [v.dtCode, v.thCode].some(
              (c) =>
                c.family !== `Source Code Pro` ||
                c.style !== `normal` ||
                c.weight !== 700 ||
                c.adjust !== `none` ||
                !near(c.reference, h.size) ||
                !near(c.size, m.vanillaCode)
            ) ||
            v.abbr.line !== `underline` ||
            v.abbr.decoration !== `dotted` ||
            v.abbr.cursor !== `help` ||
            v.terminalMargins.some((x) => !near(x, 0)) ||
            v.quoteHeights.some((x) => !near(x, v.quoteHeights[0]))
          )
            return fail(`vanilla relationships differ: ${JSON.stringify(v)}`)
        }
        if (
          law === `composition` &&
          (!near(p.projectBaselines, m.delta) ||
            !near(p.deckEnd, m.deck(p.profile)) ||
            !near(p.quotePadding, 0) ||
            !near(p.quoteInset, m.quoteInset))
        )
          return fail(
            `composition differs: ${JSON.stringify({ actual: p, delta: m.delta, deck: m.deck(p.profile), quoteInset: m.quoteInset })}`
          )
      }
      return pass
    },
    calibrations: [
      {
        name: `corrupted ${law}`,
        law,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((t) => {
            const a = structuredClone(t.value) as Awaited<
              ReturnType<typeof auditApp>
            >
            if (law === `spacing`) a.phases[0].spaces[0] = 123
            if (law === `roles`) a.phases[0].stat.weight = 500
            if (law === `composition`) a.phases[0].projectBaselines += 5
            if (law === `vanilla`) a.phases[0].vanilla.terminalMargins[1] += 5
            return { ...t, value: a }
          }),
      },
    ],
  })
