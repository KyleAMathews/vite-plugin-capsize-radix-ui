/**
 * Prepared sources keep authored theme names while the real App selects the
 * registered final face once. This receives constructor/family binding through
 * the actual two-stage demo, four real providers and settled font loading.
 *
 * new Typography(options, { fonts, preparedSources }) // → authored names, final rendered face
 * App CSS → prepared → CSS // → same authored line height and native control frames
 *
 * A private alias in a report does not prove that a native component selected
 * its font. The receiver loads final bytes under an independent reference name
 * and compares the App's actual CSS family, physical size and Canvas advance.
 * Final source scale is predicted from parsed outlines, not emitted CSS.
 * Original reference bytes stay a test fixture; the App deploys one protected
 * resource per face in each active route. Block aliases reference that same URL.
 * A plain CSS size control receives that prediction so native CSSOM rounding
 * (including Gecko's layout-unit rounding) is not mistaken for a scale change.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-29: prepared sources
 * bind internally, compare the two routes with identical settings and preserve
 * shared reference geometry. For each loaded tested route the selected source
 * is the supplied final resource, corrected once; authored options stay intact.
 * For each route change the reference line height and native outer control
 * frames stay at the same request. Actual provider body/heading blocks retain
 * their requested profile insets on both sizing routes. Different native hosts retain their own
 * dimensions; this does not impose one host's control sizes on another.
 *
 * The finite grammar crosses three real fonts and four providers; each visits
 * CSS/prepared/CSS on retained App state. The model reads authored settings and
 * independently parsed original/final source inputs. Real asset hashing,
 * document/response identity and both build-stage source projections are retained.
 * These are measured400normal body/editor and700normal heading, DPR1 observations, not fallback lifecycle,
 * universal paint, native editor baseline or old-browser certification. The App's
 * existing unsupported-feature gate remains a recorded setup limit.
 */
import { beforeAll, afterAll } from "vitest"
import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import path from "node:path"
import { readFileSync } from "node:fs"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { buildReceivingApp, openAppSession } from "./demo-app-source"
import { launchReceivingBrowser } from "./browser-launch"
import type { Browser } from "playwright"
import type { NativeInputFamily } from "../src/typography/native-input-family"
import type { PreparedFontFamily } from "../src/typography/prepared-font-family"
import { literalSize } from "./font-size-grid-model"
const repo = path.resolve(`.`)
const req = createRequire(import.meta.url)
const fontkit = createRequire(req.resolve(`@capsizecss/unpack`))(`fontkit`) as {
  create: (bytes: Uint8Array) => {
    unitsPerEm: number
    layout(text: string): {
      glyphs: {
        bbox: { maxX: number; minX: number; maxY: number; minY: number }
      }[]
    }
  }
}
const corpus = `A desk by the window. A notebook with a few good questions. The conditions for good work are often simpler than we expect. We spend a lot of time thinking about what to make. Consistency gives us something to work with. Save changes. New project. Search all documents. Last updated November 22, 2026.`
const sample = `A desk by the window. Agypqj`
const histories = [`radix`, `mui`, `base-ui`, `shadcn`].flatMap((host) =>
  [`Inter`, `Josefin Sans`, `Work Sans`].map((family) => ({
    host,
    family,
    size: 18.5,
    leading: 1.45,
  }))
)
type H = (typeof histories)[number]
type Metrics = { x: number; width: number; upm: number; resource: string }
const physical = (r: number, m: Metrics) =>
  r *
  (1118 / 2048 / (m.x / m.upm)) ** (5 / 8) *
  (214949 / (238 * 2048) / (m.width / m.upm)) ** (3 / 8)
function measured(bytes: Buffer): Metrics {
  const font = fontkit.create(bytes),
    box = font.layout(`x`).glyphs[0].bbox
  const letters = [...corpus].filter((c) => /[A-Za-z0-9]/.test(c))
  return {
    x: box.maxY - box.minY,
    upm: font.unitsPerEm,
    width:
      letters.reduce((n, c) => {
        const b = font.layout(c).glyphs[0].bbox
        return n + b.maxX - b.minX
      }, 0) / letters.length,
    resource: `sha256:${createHash(`sha256`).update(bytes).digest(`hex`)}`,
  }
}
let app: Awaited<ReturnType<typeof buildReceivingApp>>, browser: Browser
beforeAll(async () => {
  const sources = new Map<string, string>()
  for (const name of [`typography`, `prepared-font-family`]) {
    const file = path.join(repo, `src/typography/${name}.ts`)
    const source = (
      await import(/* @vite-ignore */ file + `?oracle-browser-source`)
    ).default
    if (typeof source !== `string`)
      throw Error(`Missing current source ${file}`)
    sources.set(file, source)
  }
  app = await buildReceivingApp(sources)
  browser = await launchReceivingBrowser()
}, 120000)
afterAll(async () => {
  const failures = []
  try {
    await browser?.close()
  } catch (e) {
    failures.push(e)
  }
  try {
    await app?.close()
  } catch (e) {
    failures.push(e)
  }
  if (failures.length)
    throw new AggregateError(failures, `App receiving cleanup failed`)
})
type Frame = {
  ready: boolean
  mode: string
  options: { bodyFontFamily: string[]; baseFontSize: string }
  settings: unknown
  family: string
  size: number
  lineHeight: number
  height: number
  width: number
  referenceWidth: number
  referenceSize: number
  nativeSizes: {
    body: number
    heading: number
    referenceBody: number
    referenceHeading: number
    input: number
    referenceInput: number
  }
  bodyReady: boolean
  inputReady: boolean
  inputHeight: number
  inputFrameHeight: number
  native: { body: string; heading: string; label: string; input: string }
  nativeEndpoints: {
    body: { above: number; below: number }
    heading: { above: number; below: number }
  }
  nativeFace: {
    body: { weight: number; style: string }
    heading: { weight: number; style: string }
    input: { weight: number; style: string }
    label: { weight: number; style: string; physicalSize: number }
  }
  registrations: {
    family: string
    weight: number
    style: string
    key: string
  }[]
  buttonHeight: number
  sidebar: { top: number; width: number; font: string }
}
type Result = {
  errors: string[]
  input: {
    alias: string
    original: Metrics
    prepared: Metrics
    originalBold: Metrics
    preparedBold: Metrics
    declared: string
    expected: Record<
      string,
      {
        ordinary: string
        block?: string
        input: string
        faces: {
          family: string
          weight: number
          key: string
          resource: string
        }[]
      }
    >
  }
  frames: Frame[]
  build: string
  browser: string
  responses: { key: string; status: number; sha256: string; type: string }[]
}
// Only immutable build data and each completed real history are shared across
// the two law views. Calibration corruption receives cloned observation data.
const received = new Map<string, Promise<Result>>()
async function receive(h: H): Promise<Result> {
  const errors: string[] = [],
    frames: Frame[] = []
  const manifest = JSON.parse(app.assets.get(`/manifest.json`)!.toString()) as {
    fonts: { family: string; faces: { weight: number; file: string }[] }[]
  }
  const data = JSON.parse(
    app.assets.get(`/prepared-font-sources.json`)!.toString()
  ) as {
    sources: PreparedFontFamily[]
    cssSources: PreparedFontFamily[]
    inputSources: NativeInputFamily[]
  }
  const original = manifest.fonts
    .find((f) => f.family === h.family)!
    .faces.find((f) => f.weight === 400)!
  const bound = data.sources.find(
    (f) => f.sourceFamily.toLowerCase() === h.family.toLowerCase()
  )
  if (bound?.status !== `ready`)
    throw Error(`Prepared provider not ready: ${h.family}`)
  const final = bound.faces.find(
    (f) => f.source.weight === 400 && f.source.style === `normal`
  )!
  const originalBytes = readFileSync(
      path.join(repo, `prototype/dist`, original.file)
    ),
    finalBytes = app.assets.get(
      `/assets/font-${final.resource.slice(7)}.woff2`
    )!
  const expected: Result[`input`][`expected`] = {}
  for (const mode of [`css`, `asset`]) {
    const group = (mode === `asset` ? data.sources : data.cssSources).find(
      (f) => f.sourceFamily.toLowerCase() === h.family.toLowerCase()
    )
    if (group?.status !== `ready` || group.input?.status !== `ready`)
      throw Error(`Shared input provider unavailable: ${h.family}/${mode}`)
    const faces = [400, 700].flatMap((weight) => {
      const f = group.faces.find(
        (f) => f.source.weight === weight && f.source.style === `normal`
      )!
      const key = `/assets/font-${f.resource.slice(7)}.woff2`
      return [
        group.family,
        ...(group.block?.status === `ready` ? [group.block.family] : []),
      ].map((family) => ({ family, weight, key, resource: f.resource }))
    })
    expected[mode] = {
      ordinary: group.family,
      block: group.block?.status === `ready` ? group.block.family : undefined,
      input: group.input.family,
      faces,
    }
  }
  const input = {
    alias: bound.family,
    expected,
    original: measured(originalBytes),
    prepared: measured(finalBytes),
    originalBold: measured(
      readFileSync(
        path.join(
          repo,
          `prototype/dist`,
          manifest.fonts
            .find((f) => f.family === h.family)!
            .faces.find((f) => f.weight === 700)!.file
        )
      )
    ),
    preparedBold: measured(
      app.assets.get(
        `/assets/font-${bound.faces.find((f) => f.source.weight === 700 && f.source.style === `normal`)!.resource.slice(7)}.woff2`
      )!
    ),
    declared: final.resource,
  }
  const session = await openAppSession(
    app,
    () =>
      browser.newPage({
        viewport: { width: 1440, height: 1000 },
        deviceScaleFactor: 1,
      }),
    h,
    errors,
    `prepared-binding`
  )
  let responses: Result[`responses`] = []
  try {
    const page = session.page
    await page.goto(session.url)
    await page.waitForFunction(
      () =>
        Boolean(
          (
            window as unknown as {
              typographyDemo?: { getState: () => { ready: boolean } }
            }
          ).typographyDemo?.getState().ready
        ),
      undefined,
      { timeout: 15000 }
    )
    await page.evaluate((h) => {
      const api = (
        window as unknown as {
          typographyDemo: {
            setIntegration: (host: string) => void
            setSettings: (settings: unknown) => void
          }
        }
      ).typographyDemo
      api.setIntegration(h.host)
      api.setSettings({
        body: h.family,
        heading: h.family,
        size: h.size,
        leading: h.leading,
      })
    }, h)
    for (const mode of [`css`, `asset`, `css`]) {
      await page.evaluate(
        (mode) =>
          (
            window as unknown as {
              typographyDemo: { setNormalization: (mode: string) => void }
            }
          ).typographyDemo.setNormalization(mode),
        mode
      )
      await page.waitForFunction(
        ({ h, mode }) => {
          const s = (
            window as unknown as {
              typographyDemo: {
                getState: () => {
                  ready: boolean
                  integration: string
                  normalization: string
                  settings: { body: string; size: number }
                }
              }
            }
          ).typographyDemo.getState()
          return (
            s.ready &&
            s.integration === h.host &&
            s.normalization === mode &&
            s.settings.body === h.family &&
            s.settings.size === h.size
          )
        },
        { h, mode }
      )
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.allSettled(
          document.getAnimations().map((a) => a.finished)
        )
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
      })
      const reference = mode === `asset` ? input.prepared : input.original,
        bytes = mode === `asset` ? finalBytes : originalBytes
      frames.push(
        await page.evaluate(
          async ({
            expected,
            expectedBody,
            expectedHeading,
            expectedInput,
            base64,
            sample,
          }) => {
            const alias = `OracleExactPreparedReference`
            const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
            const reference = new FontFace(alias, bytes.buffer, {
              weight: `400`,
              style: `normal`,
            })
            document.fonts.add(await reference.load())
            const sizeControl = document.createElement(`span`)
            sizeControl.style.cssText = `position:absolute;left:-10000px;visibility:hidden;font:${expected}px "${alias}";font-size-adjust:none`
            document.body.append(sizeControl)
            try {
              const s = (
                window as unknown as {
                  typographyDemo: {
                    getState: () => {
                      ready: boolean
                      normalization: string
                      options: Frame[`options`]
                      settings: unknown
                      normalizationStatus: { faces: { status: string }[] }[]
                      inputSourceStatus: { status: string }[]
                    }
                  }
                }
              ).typographyDemo.getState()
              const body = document.querySelector(
                  `[data-testid="normalized-reference"]`
                )!,
                style = getComputedStyle(body),
                r = body.getBoundingClientRect()
              const ctx = document.createElement(`canvas`).getContext(`2d`)!
              ctx.font = `400 ${style.fontSize} ${style.fontFamily}`
              const width = ctx.measureText(sample).width
              ctx.font = `400 ${expected}px "${alias}"`
              const referenceWidth = ctx.measureText(sample).width
              const search = document.querySelector(`.project-search input`)!,
                button = document.querySelector(`.project-actions button`)!,
                inputFrame =
                  search.closest(
                    `.rt-TextFieldRoot,.MuiInputBase-root,.type-control-frame`
                  ) ?? search,
                nativeBody = document.querySelector(
                  `.app-preview .page-heading p`
                )!,
                nativeHeading = document.querySelector(
                  `.app-preview .page-heading :is(h1,h2)`
                )!,
                nativeLabel =
                  button.querySelector(`.type-control-label`) ?? button,
                sidebar = document.querySelector(`.devtools`)!,
                sr = sidebar.getBoundingClientRect()
              const registrations: Frame[`registrations`] = []
              const visit = (rules: CSSRuleList, base: string) => {
                for (const rule of rules) {
                  if (rule instanceof CSSFontFaceRule) {
                    const face = rule.style,
                      src = face.getPropertyValue(`src`)
                    const url = /url\(["']?([^"')]+)["']?\)/.exec(src)?.[1]
                    if (url)
                      registrations.push({
                        family: face
                          .getPropertyValue(`font-family`)
                          .replace(/^["']|["']$/g, ``),
                        weight: Number(
                          face.getPropertyValue(`font-weight`) || 400
                        ),
                        style: face.getPropertyValue(`font-style`) || `normal`,
                        key: new URL(url, base).pathname,
                      })
                  } else if (`cssRules` in rule)
                    visit((rule as CSSGroupingRule).cssRules, base)
                }
              }
              for (const sheet of document.styleSheets)
                visit(sheet.cssRules, sheet.href ?? document.baseURI)
              sizeControl.style.fontSize = `${expectedBody}px`
              const referenceBody = parseFloat(
                getComputedStyle(sizeControl).fontSize
              )
              sizeControl.style.fontSize = `${expectedHeading}px`
              const referenceHeading = parseFloat(
                getComputedStyle(sizeControl).fontSize
              )
              sizeControl.style.fontSize = `${expectedInput}px`
              const referenceInput = parseFloat(
                getComputedStyle(sizeControl).fontSize
              )
              sizeControl.style.fontSize = `${expected}px`
              const face = (e: Element) => {
                const s = getComputedStyle(e)
                return { weight: Number(s.fontWeight), style: s.fontStyle }
              }
              const endpoints = (element: Element) => {
                const marker = document.createElement(`span`)
                marker.style.cssText = `display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline`
                element.append(marker)
                try {
                  const box = element.getBoundingClientRect(),
                    baseline = marker.getBoundingClientRect().top
                  return {
                    above: baseline - box.top,
                    below: box.bottom - baseline,
                  }
                } finally {
                  marker.remove()
                }
              }
              return {
                nativeEndpoints: {
                  body: endpoints(nativeBody),
                  heading: endpoints(nativeHeading),
                },
                nativeFace: {
                  body: face(nativeBody),
                  heading: face(nativeHeading),
                  input: face(search),
                  label: {
                    ...face(nativeLabel),
                    physicalSize: parseFloat(
                      getComputedStyle(nativeLabel).fontSize
                    ),
                  },
                },
                nativeSizes: {
                  body: parseFloat(getComputedStyle(nativeBody).fontSize),
                  heading: parseFloat(getComputedStyle(nativeHeading).fontSize),
                  referenceBody,
                  referenceHeading,
                  input: parseFloat(getComputedStyle(search).fontSize),
                  referenceInput,
                },
                ready: s.ready,
                mode: s.normalization,
                options: s.options,
                settings: s.settings,
                family: style.fontFamily,
                size: parseFloat(style.fontSize),
                lineHeight: parseFloat(style.lineHeight),
                height: r.height,
                width,
                referenceWidth,
                referenceSize: parseFloat(
                  getComputedStyle(sizeControl).fontSize
                ),
                bodyReady: s.normalizationStatus[0].faces.every(
                  (f) => f.status === `ready`
                ),
                inputReady: s.inputSourceStatus[0].status === `ready`,
                inputHeight: search.getBoundingClientRect().height,
                inputFrameHeight: inputFrame.getBoundingClientRect().height,
                native: {
                  body: getComputedStyle(nativeBody).fontFamily,
                  heading: getComputedStyle(nativeHeading).fontFamily,
                  label: getComputedStyle(nativeLabel).fontFamily,
                  input: getComputedStyle(search).fontFamily,
                },
                registrations,
                buttonHeight: button.getBoundingClientRect().height,
                sidebar: {
                  top: sr.top,
                  width: sr.width,
                  font: getComputedStyle(sidebar).fontFamily,
                },
              }
            } finally {
              sizeControl.remove()
              document.fonts.delete(reference)
            }
          },
          {
            // The normalized App text is createTextStyle's snapped literal of
            // physical(size), so the reference control declares that literal.
            expected: literalSize(physical(h.size, reference)),
            // Native role sizes are the snapped reference literal times the face
            // scale: the browser computes that product raw, so the control takes
            // physical(literal(size)), not literal(physical(size)).
            expectedBody: physical(literalSize(h.size * 2 ** -0.25), reference),
            expectedInput: physical(
              literalSize(
                h.size *
                  (h.host === `base-ui`
                    ? 1
                    : h.host === `shadcn`
                      ? 0.875
                      : 2 ** -0.25)
              ),
              reference
            ),
            expectedHeading: physical(
              literalSize(h.size * 2),
              mode === `asset` ? input.preparedBold : input.originalBold
            ),
            base64: bytes.toString(`base64`),
            sample,
          }
        )
      )
      await session.settleResponses()
    }
  } catch (e) {
    errors.push(String(e))
  } finally {
    const receipt = await session.finish(
      () => session.page.close(),
      () => ({ input, frames, errors })
    )
    responses = receipt.responses
  }
  return {
    errors,
    input,
    frames,
    build: app.buildSHA256,
    browser: browser.version(),
    responses,
  }
}
const near = (a: number, b: number, tolerance = 0.04) =>
  Number.isFinite(a) && Math.abs(a - b) <= tolerance
for (const law of [`selection`, `geometry`] as const)
  oracleProperty({
    id: `prepared-font-actual-app-${law}`,
    owns: [
      `src/typography/typography.ts#Typography.constructor`,
      `src/typography/typography.ts#Typography.fontFamily`,
      `src/typography/prepared-font-family.ts#resolvePreparedFontSources`,
    ],
    law: {
      statement:
        law === `selection`
          ? `The actual App selects the supplied final face with once-only sizing and preserves authored names through CSS/prepared/CSS route changes.`
          : `With identical authored settings, CSS/prepared/CSS route changes preserve reference leading and native control frame heights in each host.`,
      authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-29 end-to-end prepared-source plan; existing source identity, normalized sizing and shared control geometry laws. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-16: flow blocks are reference line boxes, so the native page heading's endpoints are its line-box halves.`,
      limits: `Twelve real App histories, three families with measured400normal body/editor and700normal headings/four hosts, DPR1; unmeasured500 label size is diagnostic, not verified; no fallback paint, native input baseline or full browser-version certificate.`,
    },
    histories: {
      enumerated: histories,
      states: [`radix`, `mui`, `base-ui`, `shadcn`, `returned-css`],
    },
    label: (h) => `${h.host}/${h.family}`,
    reached: (h) => [h.host, `returned-css`],
    model: (h) => ({
      size: h.size,
      line: h.size * h.leading,
      family: h.family,
      // The page heading's Text and Heading are block-flow children of a
      // plain div, so each box is its reference line box (amended 2026-12-16:
      // decision by Kyle Mathews, GitHub KyleAMathews, flow blocks are
      // reference line boxes); the demo's heading leading is 1.1.
      endpoints: Object.fromEntries(
        (
          [
            [`body`, h.size * 2 ** -0.25, h.leading],
            [`heading`, h.size * 2, 1.1],
          ] as const
        ).map(([role, size, leading]) => {
          const cap = size * (1490 / 2048),
            line = size * leading
          return [
            role,
            { above: (line + cap) / 2, below: Math.max(0, (line - cap) / 2) },
          ]
        })
      ),
    }),
    driver: async (h, observe) => {
      const key = JSON.stringify(h)
      let result = received.get(key)
      if (!result) {
        result = receive(h)
        received.set(key, result)
      }
      observe(`loaded`, await result)
    },
    check: (_h, trace, m) => {
      const r = trace[0]?.value as Result
      if (!r || r.errors.length || r.frames.length !== 3)
        throw Error(`App receiving failed: ${JSON.stringify(r?.errors)}`)
      for (const [i, f] of r.frames.entries()) {
        const mode = i === 1 ? `asset` : `css`,
          metrics = i === 1 ? r.input.prepared : r.input.original
        if (law === `selection`) {
          const expected = r.input.expected[mode]
          const firstFamily = (stack: string) =>
            stack
              .split(`,`)[0]
              .trim()
              .replace(/^["']|["']$/g, ``)
          if (
            [f.native.body, f.native.heading, f.native.label].some(
              (stack) =>
                ![expected.ordinary, expected.block].includes(
                  firstFamily(stack)
                )
            ) ||
            firstFamily(f.native.input) !== expected.input
          )
            return violation(
              `loaded`,
              `Native component selected a different source family`,
              law,
              { actual: f.native, expected }
            )
          if (
            !near(f.nativeSizes.body, f.nativeSizes.referenceBody, 0.002) ||
            !near(
              f.nativeSizes.heading,
              f.nativeSizes.referenceHeading,
              0.002
            ) ||
            !near(f.nativeSizes.input, f.nativeSizes.referenceInput, 0.002) ||
            f.nativeFace.body.weight !== 400 ||
            f.nativeFace.heading.weight !== 700 ||
            f.nativeFace.input.weight !== 400 ||
            [f.nativeFace.body, f.nativeFace.heading, f.nativeFace.input].some(
              (face) => face.style !== `normal`
            )
          )
            return violation(
              `loaded`,
              `Native measured face or normalized size differs`,
              law,
              {
                actual: f.nativeSizes,
                expected: `independent source sizes through native CSS controls`,
              }
            )
          for (const face of expected.faces) {
            const registration = f.registrations.filter(
              (rule) =>
                rule.family === face.family &&
                rule.weight === face.weight &&
                rule.style === `normal`
            )
            const received = r.responses.some(
              (response) =>
                response.key === face.key &&
                response.status === 200 &&
                `sha256:${response.sha256}` === face.resource
            )
            if (
              !registration.some((rule) => rule.key === face.key) ||
              registration.some((rule) => rule.key !== face.key) ||
              !received
            )
              return violation(
                `loaded`,
                `Selected font registration/received resource differs`,
                law,
                { actual: { registration, received }, expected: face }
              )
          }
          const stack = f.family
            .split(`,`)
            .map((s) => s.trim().replace(/^"|"$/g, ``))
          if (
            !f.ready ||
            f.mode !== mode ||
            f.options.bodyFontFamily[0] !== m.family ||
            ![expected.ordinary, expected.block].includes(stack[0]) ||
            !near(f.size, f.referenceSize, 0.002) ||
            !near(f.width, f.referenceWidth, 0.07) ||
            !f.bodyReady ||
            !f.inputReady ||
            r.input.prepared.resource !== r.input.declared
          )
            return violation(
              `loaded`,
              `Actual source selection or once-only scale differs`,
              law,
              {
                actual: f,
                expected: {
                  mode,
                  family: m.family,
                  physical: physical(m.size, metrics),
                },
              }
            )
        } else if (
          ([`body`, `heading`] as const).some(
            (role) =>
              !near(
                f.nativeEndpoints[role].above,
                m.endpoints[role].above,
                0.07
              ) ||
              !near(
                f.nativeEndpoints[role].below,
                m.endpoints[role].below,
                0.07
              )
          ) ||
          !near(f.lineHeight, m.line) ||
          !near(f.height, 2 * m.line, 0.07) ||
          !near(f.inputFrameHeight, r.frames[0].inputFrameHeight, 0.1) ||
          !near(f.buttonHeight, r.frames[0].buttonHeight, 0.1) ||
          JSON.stringify(f.settings) !== JSON.stringify(r.frames[0].settings) ||
          JSON.stringify(f.sidebar) !== JSON.stringify(r.frames[0].sidebar)
        )
          return violation(
            `loaded`,
            `Route changed authored geometry/settings/sidebar`,
            law,
            { actual: f, expected: r.frames[0] }
          )
      }
      return pass
    },
    calibrations: [
      ...(law === `geometry`
        ? [
            {
              name: `wrong native block endpoints`,
              law,
              history: { enumerated: 7 },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((t) => {
                  const value = structuredClone(t.value) as Result
                  value.frames[0].nativeEndpoints.body.above += 5
                  return { ...t, value }
                }),
            },
          ]
        : []),
      ...(law === `selection`
        ? (
            [
              `native family`,
              `native size`,
              `editor size`,
              `native face`,
              `font registration`,
            ] as const
          ).map((fault) => ({
            name: `wrong ${fault}`,
            law,
            history: { enumerated: 1 },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((t) => {
                const value = structuredClone(t.value) as Result
                const frame = value.frames[1]
                if (fault === `native family`) frame.native.body = `serif`
                else if (fault === `native size`) frame.nativeSizes.body *= 2
                else if (fault === `editor size`) frame.nativeSizes.input *= 2
                else if (fault === `native face`)
                  frame.nativeFace.heading.weight = 400
                else
                  frame.registrations = frame.registrations.map((r) =>
                    r.family === value.input.alias
                      ? { ...r, key: `/wrong-font.woff2` }
                      : r
                  )
                return { ...t, value }
              }),
          }))
        : []),
      {
        name: `wrong ${law}`,
        law,
        history: { enumerated: 1 },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((t) => {
            const value = structuredClone(t.value) as Result
            if (law === `selection`) value.frames[1].size *= 2
            else value.frames[1].inputFrameHeight += 5
            return { ...t, value }
          }),
      },
    ],
  })
