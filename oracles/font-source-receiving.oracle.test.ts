/**
 * This oracle receives compileFontSource artifacts in a real loaded browser.
 * The source descriptor supplies scale once while existing text/control helpers
 * retain authored nominal size, line height, rhythm and reference placement.
 *
 * ```ts
 * compileFontSource(exactSource, [exactMeasurement])
 * // → loaded alias at16px matches the exact raw face at its independently scaled em
 * // → changing16→24→16 keeps each authored line height and reference control frame
 * ```
 * A descriptor that looks numerically correct can be discarded by a browser,
 * or can be applied twice by its consumer. An actual-size raw-face receiver
 * uses explicit physical CSS size as the independent second formulation.
 * Its glyph advance/ink readings are distinct from large ideal outline probes.
 *
 * For every loaded supplied static face in the domain, normalized glyph advance
 * and sampled ink metrics match its exact raw face at the independently derived
 * physical size through cold/warm size changes, while nominal CSS size, explicit
 * line height, reference paragraph rhythm and control placement stay authored.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: approved optional
 * build-time source compiler; loaded scale once without authored layout changes.
 *
 * The arithmetic model uses authored sizes and independently unpacked exact
 * source outlines. A raw FontFace of the same bytes receives explicit physical
 * CSS size; the compiled alias receives nominal size with no CSS adjustment.
 * Both use the browser's actual shaping/hinting, never a magnified substitute
 * for the original-size glyph advance. Native frame/baseline probes use existing
 * production text/reference/control helpers. Each history owns a fresh page and
 * releases it; warm A/B/A phases share that page and face registration, with
 * independent retained-element CSS updates and fresh-element cache paths.
 *
 * Four static normal families400/700,14..20px in half-pixel steps, second sizes
 *14..28px, three profiles, leading1.1/1.45/1.6 and rhythm.5/1/2. Browser selected
 * by FONT_SOURCE_BROWSER. Geometry tolerance.15px; ideal lowercase.03px, by the
 * CSS cap unit everywhere and by canvas ink where it is outline evidence
 * (oracles/platform-text.ts).
 * This is artifact receiving, not aggregate theme/adapter wiring, native-input
 * paint, all glyphs, variable fonts or layout-shift certification.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import { pinnedFirefoxPath } from "./browser-launch"
import {
  scale as appearanceScale,
  lowercase as appearanceLowercase,
} from "./apparent-size-model"
import fc from "fast-check"
import postcss from "postcss"
import { afterAll } from "vitest"
import { chromium, firefox, webkit } from "playwright"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { canvasInkIsOutline, enginePremise } from "./platform-text"
import { compileFontSource } from "../src/typography/font-source-build"
import { createTextStyle } from "../src/typography/text-style"
import { createReferenceLayout } from "../src/typography/reference-layout"
import { createControlLabelStyle } from "../src/typography/control-layout"
import { verticalProfiles } from "../src/typography/typography"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  createBrowserHost,
  createBrowserHistory,
  withHistoryCleanup,
  describeHistoryFailure,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { standardsDocument } from "./standards-document"
const families = [
  `inter`,
  `work-sans`,
  `source-serif-4`,
  `bodoni-moda`,
] as const
const engine = process.env.FONT_SOURCE_BROWSER || `chromium`
const host = createBrowserHost(() =>
  ({ chromium, firefox, webkit })[
    engine as `chromium` | `firefox` | `webkit`
  ].launch({
    headless: true,
    ...(engine === `chromium`
      ? {
          executablePath:
            process.env.CHROME_PATH ||
            `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
        }
      : engine === `firefox`
        ? {
            executablePath: pinnedFirefoxPath(),
          }
        : {}),
  })
)
const pages = createBrowserHistory(
  async (owner) => {
    const browser = await host.get()
    owner.check()
    const page = await owner.own(
      await browser.newPage({ viewport: { width: 1000, height: 1000 } })
    )
    // The history builds its DOM in place: start from a standards document.
    await page.setContent(standardsDocument(``))
    return page
  },
  { reuse: false }
)
afterAll(() =>
  withHistoryCleanup(
    () => pages.close(),
    () => host.close()
  )
)
const arbitrary = fc.record({
  family: fc.constantFrom(...families),
  weight: fc.constantFrom(400 as const, 700 as const),
  halfSize: fc.integer({ min: 28, max: 40 }),
  secondHalf: fc.integer({ min: 28, max: 56 }),
  leading: fc.constantFrom(1.1, 1.45, 1.6),
  spacing: fc.constantFrom(0.5, 1, 2),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  warm: fc.boolean(),
  retainNodes: fc.boolean(),
  aliasFlavor: fc.constantFrom(
    `native` as const,
    `quoted` as const,
    `escaped` as const
  ),
  aliasToken: fc.integer({ min: 0, max: 1000 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const witness = (h: H): H => ({
  ...h,
  halfSize: 33,
  secondHalf: 49,
  leading: 1.45,
  warm: true,
})
// Quote every code point as a CSS string escape. Opaque aliases may contain
// spaces/quotes; JSON string escaping alone is not CSS/HTML style serialization.
const cssFamily = (family: string) =>
  `"${[...family].map((c) => `\\${c.codePointAt(0)!.toString(16)} `).join(``)}"`
const css = (style: Record<string, string>) =>
  Object.entries(style)
    .map(([key, value]) => `${key}:${value}`)
    .join(`;`)
interface Phase {
  size: number
  line: number
  gap: number
  height: number
  baselines: number[]
  frame: number[]
  controlBaseline: number
  width: number
  rawWidth: number
  ink: number[]
  rawInk: number[]
  ideal: number
  /** CSS 1cap of the alias face, measured at 64 times the size. */
  cap: number
  loaded: boolean
}
interface Reading {
  error?: string
  phases: Phase[]
  resource: string
}
oracleProperty({
  id: `font-source-loaded-geometry`,
  owns: [`src/typography/font-source-build.ts`],
  law: {
    statement: `For every loaded exact static source, source normalization applies once through warm size changes while authored nominal size, explicit line height, rhythm and reference control geometry stay fixed.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: approved font-source compiler loaded geometry law.`,
    limits: `Four static normal400/700families, finite explicit size/leading/profile domain, selected real browser. No aggregate theme/adapter wiring, native-editor clipping, all-glyph paint or variable-instance claim.`,
  },
  histories: {
    arbitrary,
    runs: 25,
    fixedSeeds: [20261123],
    bases: 1,
    states: [
      ...families.flatMap((family) => [family, `${family}400`, `${family}700`]),
      `warm`,
      `fractional`,
      `compact`,
      `regular`,
      `extended`,
      `cold`,
      `tight`,
      `open`,
      `retained warm nodes`,
      `replaced warm nodes`,
      `native alias`,
      `quoted alias`,
      `escaped alias`,
    ],
    constructed: [
      ...families.flatMap((family) =>
        ([400, 700] as const).map((weight) => ({
          name: `exact source ${family}${weight}`,
          enters: [family, `${family}${weight}`, `warm`, `fractional`],
          build: (h: H): H => ({
            ...witness(h),
            family,
            weight,
            retainNodes: true,
          }),
        }))
      ),
      ...families.flatMap((family) =>
        ([400, 700] as const).map((weight) => ({
          name: `fresh source ${family}${weight}`,
          enters: [family, `${family}${weight}`, `warm`, `replaced warm nodes`],
          build: (h: H): H => ({
            ...witness(h),
            family,
            weight,
            retainNodes: false,
          }),
        }))
      ),
      ...([`native`, `quoted`, `escaped`] as const).map((aliasFlavor) => ({
        name: `${aliasFlavor} compatible alias`,
        enters: [`${aliasFlavor} alias`],
        build: (h: H): H => ({ ...witness(h), aliasFlavor }),
      })),
      ...([`compact`, `regular`, `extended`] as const).map((profile) => ({
        name: `profile ${profile}`,
        enters: [profile],
        build: (h: H): H => ({ ...witness(h), profile }),
      })),
      ...[
        { leading: 1.1 as const, name: `tight` },
        { leading: 1.6 as const, name: `open` },
      ].map(({ leading, name }) => ({
        name: `${name} leading`,
        enters: [name],
        build: (h: H): H => ({ ...witness(h), leading }),
      })),
      ...([true, false] as const).map((retainNodes) => ({
        name: retainNodes
          ? `retained element updates`
          : `fresh element warm cache`,
        enters: [
          retainNodes ? `retained warm nodes` : `replaced warm nodes`,
          `warm`,
        ],
        build: (h: H): H => ({ ...witness(h), retainNodes }),
      })),
      {
        name: `cold source`,
        enters: [`cold`],
        build: (h: H): H => ({ ...witness(h), warm: false }),
      },
    ],
  },
  model: (h: H) => ({
    sizes: h.warm
      ? [h.halfSize / 2, h.secondHalf / 2, h.halfSize / 2]
      : [h.halfSize / 2],
    resource: codeAnchors.find(
      (a) =>
        a.family === h.family && a.weight === h.weight && a.style === `normal`
    )!.resource,
  }),
  reached: (h) => [
    h.family,
    `${h.family}${h.weight}`,
    ...(!h.warm ? [`cold`] : h.halfSize !== h.secondHalf ? [`warm`] : []),
    ...(h.halfSize % 2 ? [`fractional`] : []),
    h.profile,
    `${h.aliasFlavor} alias`,
    ...(h.warm && h.halfSize !== h.secondHalf
      ? [h.retainNodes ? `retained warm nodes` : `replaced warm nodes`]
      : []),
    ...(h.leading === 1.1 ? [`tight`] : h.leading === 1.6 ? [`open`] : []),
  ],
  driver: async (h, observe) => {
    try {
      const reading = await pages.run(historySignal(), async (page, check) => {
        const source = codeFontSources().find(
          (s) =>
            s.family === h.family &&
            s.weight === h.weight &&
            s.style === `normal`
        )!
        const anchor = codeAnchors.find(
          (a) =>
            a.family === h.family &&
            a.weight === h.weight &&
            a.style === `normal`
        )!
        const emitted = compileFontSource(
          {
            family: h.family,
            weight: h.weight,
            style: `normal`,
            instance: `static`,
            resource: anchor.resource,
            bytes: Buffer.from(source.base64, `base64`),
          },
          [anchor]
        )
        if (emitted.status !== `ready`)
          return {
            error: emitted.reason,
            phases: [],
            resource: anchor.resource,
          }
        // Compatible renaming challenges this receiver's CSS-string consumers;
        // native aliases still exercise the exact artifact without transformation.
        let compiled = emitted
        if (h.aliasFlavor !== `native`) {
          const family =
            h.aliasFlavor === `quoted`
              ? `Review "quoted" face ${h.aliasToken}`
              : `Review \\ escaped face ${h.aliasToken}`
          const sheet = postcss.parse(emitted.css)
          sheet.walkDecls(`font-family`, (decl) => {
            decl.value = cssFamily(family)
          })
          compiled = { ...emitted, family, css: sheet.toString() }
        }
        const sizes = h.warm
          ? [h.halfSize / 2, h.secondHalf / 2, h.halfSize / 2]
          : [h.halfSize / 2]
        const profile = verticalProfiles[h.profile]
        const packets = sizes.map((size) => {
          const options = {
            fontSize: size,
            lineHeight: h.leading,
            profile,
            font: anchor,
          }
          return {
            size,
            line: size * h.leading,
            gap: size * h.spacing,
            text: css({
              ...createTextStyle(options),
              [`font-size`]: `${size}px`,
              ...createReferenceLayout(options),
              [`font-family`]: cssFamily(compiled.family),
              [`font-size-adjust`]: compiled.fontSizeAdjust,
            }),
            label: css(createControlLabelStyle()),
          }
        })
        const phases = await page.evaluate(
          async (input) => {
            const style = document.createElement(`style`)
            style.textContent = input.css
            document.head.append(style)
            const rawFamily = `raw-source-receiver`
            document.fonts.add(
              await new FontFace(
                rawFamily,
                `url(data:font/woff2;base64,${input.base64})`,
                { weight: String(input.weight), style: `normal` }
              ).load()
            )
            const loadedFaces = await document.fonts.load(
              `${input.weight} 16px ${input.familyCSS}`,
              `xAgypqj`
            )
            await document.fonts.ready
            const phases = []
            for (const [phaseIndex, packet] of input.packets.entries()) {
              const marker = `<span data-baseline style="font:0px/0 serif;font-size-adjust:none"></span>`
              const packetCSS = `body{margin:0}.flow{display:flex;flex-direction:column;gap:${packet.gap}px}.flow p{${packet.text};margin-block-start:var(--type-before-offset);margin-block-end:var(--type-after-offset)}.frame{display:flex;align-items:center;width:180px;height:42px;padding:0;border:0;font-family:${input.familyCSS};font-size:${packet.size}px;line-height:${packet.line}px;font-weight:${input.weight};font-size-adjust:none;--type-profile-above:${input.profile.above};--type-profile-below:${input.profile.below};--type-profile-bleed:${input.profile.bleed}px}.label{${packet.label}}`
              if (phaseIndex === 0 || !input.retainNodes) {
                document.body.innerHTML = `<style data-packet></style><div class="flow" style="font-weight:${input.weight}"><p>${marker}<span data-glyph>xAgypqj</span><br>${marker}Second line</p><p>${marker}Another paragraph<br>${marker}Second line</p></div><button class="frame"><span class="label">${marker}Hgyp</span></button>`
              }
              document.querySelector(`[data-packet]`)!.textContent = packetCSS
              // Settle a face first used after the wait (oracles/settle.ts#settleInPage).
              for (let wait = 0; ; wait++) {
                document.documentElement.getBoundingClientRect()
                await document.fonts.ready
                if (
                  ![...document.fonts].some((face) => face.status === `loading`)
                )
                  break
                if (wait === 100)
                  throw new Error(`Fonts still loading after 100 waits`)
              }
              await new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve))
              )
              const flow = document.querySelector(`.flow`)!,
                p = flow.querySelector(`p`)!,
                frame = document.querySelector(`.frame`)!,
                r = flow.getBoundingClientRect(),
                f = frame.getBoundingClientRect(),
                s = getComputedStyle(p)
              const raw = document.createElement(`span`)
              raw.textContent = `xAgypqj`
              raw.style.cssText = `position:absolute;white-space:pre;font-family:"${rawFamily}";font-size:${packet.size * input.expectedScale}px;font-weight:${input.weight};font-size-adjust:none`
              document.body.append(raw)
              const range = document.createRange()
              range.selectNodeContents(p.querySelector(`[data-glyph]`)!)
              const canvas = document.createElement(`canvas`).getContext(`2d`)!
              const ink = (family: string, size: number) => {
                canvas.font = `${input.weight} ${size}px ${family}`
                const m = canvas.measureText(`x`)
                return [
                  m.actualBoundingBoxAscent,
                  m.actualBoundingBoxDescent,
                  m.width,
                ]
              }
              const aliasInk = ink(input.familyCSS, packet.size),
                rawInk = ink(
                  JSON.stringify(rawFamily),
                  packet.size * input.expectedScale
                ),
                ideal = ink(input.familyCSS, packet.size * 64),
                capProbe = document.createElement(`span`)
              capProbe.style.cssText = `position:absolute;display:block;width:0;height:1cap;font-family:${input.familyCSS};font-weight:${input.weight};font-size:${packet.size * 64}px`
              document.body.append(capProbe)
              const cap = capProbe.getBoundingClientRect().height / 64
              capProbe.remove()
              phases.push({
                size: parseFloat(s.fontSize),
                line: parseFloat(s.lineHeight),
                gap: parseFloat(getComputedStyle(flow).gap),
                height: r.height,
                baselines: [...flow.querySelectorAll(`[data-baseline]`)].map(
                  (e) => e.getBoundingClientRect().top - r.top
                ),
                frame: [f.width, f.height],
                controlBaseline:
                  frame
                    .querySelector(`[data-baseline]`)!
                    .getBoundingClientRect().top - f.top,
                width: range.getBoundingClientRect().width,
                rawWidth: raw.getBoundingClientRect().width,
                ink: aliasInk,
                rawInk,
                ideal: (ideal[0] + ideal[1]) / 64,
                cap,
                loaded:
                  loadedFaces.length === 1 &&
                  loadedFaces[0].status === `loaded` &&
                  document.fonts.check(
                    `${input.weight} ${packet.size}px ${input.familyCSS}`,
                    `xAgypqj`
                  ),
              })
              raw.remove()
            }
            return phases
          },
          {
            css: compiled.css,
            familyCSS: cssFamily(compiled.family),
            retainNodes: h.retainNodes,
            base64: source.base64,
            weight: h.weight,
            units: anchor.unitsPerEm,
            expectedScale: appearanceScale(anchor),
            xHeight: anchor.xHeight,
            profile,
            packets,
          }
        )
        check()
        return { phases, resource: anchor.resource }
      })
      observe(`loaded`, reading)
    } catch (error) {
      observe(`loaded`, {
        error: describeHistoryFailure(error),
        phases: [],
        resource: ``,
      })
    }
  },
  check: (h, trace, m) => {
    const o = trace[0]?.value as Reading | undefined,
      fail = (s: string) => violation(`loaded`, s, `loaded geometry`),
      near = (a: number, b: number, t = 0.15) =>
        Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < t
    if (
      !o ||
      o.error ||
      o.resource !== m.resource ||
      !Array.isArray(o.phases) ||
      o.phases.length !== m.sizes.length
    )
      return fail(`loaded receiver failed: ${JSON.stringify(o)}`)
    const anchor = codeAnchors.find(
      (a) =>
        a.family === h.family && a.weight === h.weight && a.style === `normal`
    )!
    for (const [i, size] of m.sizes.entries()) {
      const p = o.phases[i],
        ideal = appearanceLowercase(size, anchor),
        line = size * h.leading,
        gap = size * h.spacing,
        start = (line + (size * 1490) / 2048) / 2
      if (
        !p ||
        !p.loaded ||
        ![p.baselines, p.frame, p.ink, p.rawInk].every(Array.isArray) ||
        !near(p.size, size) ||
        !near(p.line, line) ||
        !near(p.gap, gap) ||
        !near(p.height, 4 * line + gap) ||
        p.baselines.length !== 4 ||
        !p.baselines.every((b, j) =>
          near(
            b,
            [
              start,
              start + line,
              2 * line + gap + start,
              3 * line + gap + start,
            ][j]
          )
        )
      )
        return fail(`reference text geometry differs: ${JSON.stringify(p)}`)
      if (
        p.frame.length !== 2 ||
        !near(p.frame[0], 180) ||
        !near(p.frame[1], 42) ||
        !near(p.controlBaseline, (42 + (size * 1490) / 2048) / 2)
      )
        return fail(`reference control geometry differs`)
      if (
        !(p.width > 0 && p.rawWidth > 0) ||
        !near(p.width, p.rawWidth) ||
        p.ink.length !== 3 ||
        p.rawInk.length !== 3 ||
        ![p.ink, p.rawInk].every(
          (ink) =>
            ink.every(Number.isFinite) &&
            ink[0] > 0 &&
            ink[0] + ink[1] > 0 &&
            ink[2] > 0
        ) ||
        // Canvas ascent and descent are outline evidence only where
        // canvasInkIsOutline holds (oracles/platform-text.ts); the advance is
        // judged everywhere.
        !p.ink.every(
          (v, j) =>
            (j < 2 && !canvasInkIsOutline(enginePremise(engine))) ||
            near(v, p.rawInk[j])
        ) ||
        // The cap-unit lowercase is judged on every platform; canvas ink only
        // where it is outline evidence (oracles/platform-text.ts).
        !near((p.cap * anchor.xHeight) / anchor.capHeight, ideal, 0.03) ||
        (canvasInkIsOutline(enginePremise(engine)) &&
          !near(p.ideal, ideal, 0.03))
      )
        return fail(
          `actual-size/ideal source scale differs: ${JSON.stringify(p)}`
        )
    }
    return pass
  },
  calibrations: [
    ...(
      [
        `missing phases`,
        `missing phase`,
        `missing baselines`,
        `missing frame`,
        `missing ink`,
        `missing raw ink`,
        `empty actual sample`,
        `negative actual sample`,
      ] as const
    ).map((kind) => ({
      name: kind,
      law: `loaded geometry`,
      history: { constructed: `exact source source-serif-4400` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((entry) => {
          const o = structuredClone(entry.value) as Reading
          if (kind === `missing phases`)
            return { ...entry, value: { ...o, phases: null } }
          if (kind === `missing phase`)
            return {
              ...entry,
              value: {
                ...o,
                phases: o.phases.map((p, i) => (i === 0 ? null : p)),
              },
            }
          o.phases = o.phases.map((p) => {
            if (kind === `missing baselines`) return { ...p, baselines: null }
            if (kind === `missing frame`) return { ...p, frame: null }
            if (kind === `missing ink`) return { ...p, ink: null }
            if (kind === `missing raw ink`) return { ...p, rawInk: null }
            const value = kind === `empty actual sample` ? 0 : -1
            return {
              ...p,
              width: value,
              rawWidth: value,
              ink: [value, value, value],
              rawInk: [value, value, value],
            }
          }) as Phase[]
          return { ...entry, value: o }
        }),
    })),
    {
      name: `cap lowercase off by five percent`,
      law: `loaded geometry`,
      history: { constructed: `exact source source-serif-4400` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((entry) => {
          const o = entry.value as Reading
          return {
            ...entry,
            value: {
              ...o,
              phases: o.phases.map((p) => ({ ...p, cap: p.cap * 1.05 })),
            },
          }
        }),
    },
    {
      name: `double consumer correction`,
      law: `loaded geometry`,
      history: { constructed: `exact source source-serif-4400` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((entry) => {
          const o = entry.value as Reading
          return {
            ...entry,
            value: {
              ...o,
              phases: o.phases.map((p) => ({ ...p, width: p.rawWidth * 1.2 })),
            },
          }
        }),
    },
  ],
})
