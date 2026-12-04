/**
 * This oracle owns the receiving fixture's synchronous clear boundary: clearing
 * a native theme removes its React tree and Emotion sheets without releasing
 * the page's base stylesheet or supplied FontFaces. A later mount must acquire
 * usable styles again, including after an identical theme or an update chain.
 *
 * ```ts
 * integrationFixture.mount(theme) // → native styles belong to this history
 * integrationFixture.clear() // → no retained native sheets or React children
 * integrationFixture.mount(theme) // → styles are available again
 * ```
 * Unmounting React does not release Emotion's default inserted-style cache.
 * Keeping that cache in a reused page retains every differently sized theme.
 * For every tested mount/update/clear history, clear releases native sheets and
 * the root's children while preserving borrowed base styles and exact loaded
 * font objects (faces Chrome rebuilds from unchanged base @font-face rules are
 * matched by descriptors); another mount receives its own styles. Decision by
 * Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: browser histories release
 * owned resources
 * and remain isolated. This strengthens that resource duty, not typography.
 *
 * The model reads only scheduled actions: mounted resources exist after mount,
 * none after clear, and borrowed premises survive both. The real driver uses
 * the same compiler, Vite fixture initializer, native components and FontFaces
 * as integration receiving, then observes DOM ownership at every action.
 * Component sheets are distinct from global sheets; detached body/portal nodes
 * are owned too. Native isolated body/button size, family and line height use
 * the existing authored-role relationship, and equal requests retain button
 * frame/color/padding within the existing .15px geometry precision.
 * Reference sizes determine leading; the exact source and independent frozen
 * apparent-size model determine physical CSS font-size. A 16px Source Serif
 * request therefore uses about 16.48px physical size and 20px authored leading.
 * This is the same source-normalization relationship as the native role oracle.
 * Nine finite histories combine three source families with identical, changed
 * and within-history updated themes. Existing native geometry laws remain
 * separate; this is not a runtime bound or proof that all timeouts disappear.
 * The fixture is a separate Vite graph: these receiving observations do not
 * establish that Node mutations automatically traverse that graph.
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { createBrowserHistory, withHistoryCleanup } from "./browser-history"
import {
  initialize,
  closeIntegrationBrowser,
} from "./integration-browser-driver"
import { compileIntegration } from "./integration-compiler"
import { physical } from "./apparent-size-model"
import { computedSize, literalSize } from "./font-size-grid-model"
import { receivingBrowserChoice } from "./browser-launch"
import { codeAnchors } from "./code-font-inputs"
import { historySignal } from "./browser-test-scope"
import type { IntegrationPlan } from "./integration-plan"

type H = { font: string; base: number; mode: `same` | `changed` | `updates` }
type Action = { kind: `mount`; base: number } | { kind: `clear` }
type Plan = H & { actions: Action[] }
type NativeReading = {
  family: string
  size: number
  weight: string
  lineHeight: number
  height: number
  color: string
  paddingTop: number
  paddingBottom: number
}
type MountResult = {
  status: string
  mui: { isolated: { body: NativeReading; button: NativeReading } }
}
type Resources = {
  component: number
  addedBody: number
  button: NativeReading | null
  body: NativeReading | null
  emotion: number
  root: number
  base: boolean
  fonts: boolean
}
type FixtureWindow = Window & {
  integrationFixture: {
    mount(input: unknown): Promise<MountResult>
    clear(): void
  }
  __receivingBase: HTMLStyleElement[]
  __receivingBaseText: string[]
  __receivingFonts: FontFace[]
  __receivingBody: Element[]
}
const receiving = createBrowserHistory(async (owner) => {
  const page = await initialize(owner)
  owner.check()
  await page.evaluate(() => {
    const w = window as unknown as FixtureWindow
    w.__receivingBase = [
      ...document.querySelectorAll<HTMLStyleElement>(`style`),
    ]
    w.__receivingBaseText = w.__receivingBase.map((el) => el.textContent || ``)
    w.__receivingFonts = [...document.fonts]
    w.__receivingBody = [...document.body.children]
  })
  owner.check()
  return page
})
afterAll(() =>
  withHistoryCleanup(() => receiving.close(), closeIntegrationBrowser)
)
const enumerated: H[] = [`inter`, `source-serif-4`, `work-sans`].flatMap(
  (font, index) =>
    ([`same`, `changed`, `updates`] as const).map((mode) => ({
      font,
      base: [14, 16, 17.5][index],
      mode,
    }))
)
const resolve = (h: H): Plan => ({
  ...h,
  actions:
    h.mode === `updates`
      ? [
          { kind: `mount`, base: h.base },
          { kind: `mount`, base: h.base + 0.5 },
          { kind: `clear` },
          { kind: `mount`, base: h.base },
          { kind: `clear` },
        ]
      : [
          { kind: `mount`, base: h.base },
          { kind: `clear` },
          { kind: `mount`, base: h.base + (h.mode === `changed` ? 0.5 : 0) },
          { kind: `clear` },
        ],
})
function input(h: Plan, base: number): IntegrationPlan {
  return {
    controls: true,
    controlStyleOrder: false,
    bodyWeight: 400,
    headingWeight: 400,
    bodyColor: `rgb(31, 40, 60)`,
    headingColor: `rgb(30, 50, 70)`,
    base,
    ratio: 2,
    leading: 1.25,
    heading: 1.1,
    normal: false,
    referenceMode: `custom-complete`,
    above: 2.4,
    below: 0.7,
    bleed: 2,
    density: 1,
    gap: 4,
    margin: 0,
    font: h.font,
    headingFont: `inter`,
    codeFont: `source-code-pro`,
    width: 1000,
    responsive: false,
    portal: true,
    updates: 0,
  }
}
oracleProperty({
  id: `integration-fixture-resources`,
  owns: [`oracles/integration-fixture.tsx#clear`],
  law: {
    statement: `Clearing a receiving history releases its native styles and React children, preserves borrowed stylesheet/font premises and permits styled remounts.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: browser histories release owned resources and remain isolated. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: source normalization uses the frozen 5:3 apparent-size score while authored reference size controls line height (docs/apparent-size-law.md).`,
    limits: `Nine finite native Radix/MUI fixture histories, three supplied normal400families, bases14/16/17.5 and half-pixel updates. No time/memory byte bound, universal native paint or Vite mutation handoff claim.`,
  },
  histories: {
    enumerated,
    states: [
      `same`,
      `changed`,
      `updates`,
      `inter`,
      `source-serif-4`,
      `work-sans`,
    ],
  },
  label: (h) => `${h.font}-${h.mode}`,
  resolve,
  reached: (h) => [h.mode, h.font],
  model: (h) =>
    h.actions.map((a) => ({
      mounted: a.kind === `mount`,
      base: true,
      fonts: true,
      font: h.font,
      size: a.kind === `mount` ? a.base : null,
      // The literal is snapped to the grid for every engine; Firefox stores
      // the computed size on that grid too (font-size-grid-model.ts).
      physicalSize:
        a.kind === `mount`
          ? computedSize(
              literalSize(a.base) *
                physical(
                  1,
                  codeAnchors.find(
                    (f) =>
                      f.family === h.font &&
                      f.weight === 400 &&
                      f.style === `normal`
                  )!
                ),
              receivingBrowserChoice().engine
            )
          : null,
    })),
  driver: async (h, observe) =>
    receiving.run(historySignal(), async (page, check) =>
      withHistoryCleanup(
        async () => {
          for (const action of h.actions) {
            let mounted: MountResult | null = null
            if (action.kind === `mount`) {
              const request = input(h, action.base)
              mounted = await page.evaluate(
                async (value) =>
                  (window as unknown as FixtureWindow).integrationFixture.mount(
                    value
                  ),
                { h: request, themes: compileIntegration(request, {}) }
              )
              check()
              if (mounted.status !== `ready`)
                throw Error(`Fixture not ready: ${mounted.status}`)
            } else {
              await page.evaluate(() =>
                (window as unknown as FixtureWindow).integrationFixture.clear()
              )
              check()
            }
            const resources = await page.evaluate(() => {
              const w = window as unknown as FixtureWindow,
                sheets = [...document.querySelectorAll(`style[data-emotion]`)]
              return {
                emotion: sheets.length,
                component: sheets.filter(
                  (el) =>
                    !el
                      .getAttribute(`data-emotion`)!
                      .split(` `)[0]
                      .endsWith(`-global`)
                ).length,
                root: document.getElementById(`root`)?.childElementCount ?? -1,
                addedBody: [...document.body.children].filter(
                  (el) => !w.__receivingBody.includes(el)
                ).length,
                base:
                  w.__receivingBase.every(
                    (el, i) =>
                      el.isConnected &&
                      el.textContent === w.__receivingBaseText[i]
                  ) && w.__receivingBody.every((el) => el.isConnected),
                // Loaded borrowed faces keep their exact objects. Chrome
                // rebuilds the FontFace objects of every stylesheet's
                // @font-face rules when a stylesheet with @font-face is
                // removed, so an unloaded face of an unchanged base sheet is
                // matched by its descriptors (decision by Kyle Mathews,
                // GitHub KyleAMathews, 2026-12-01).
                fonts: (() => {
                  // Load status is not identity: an unloaded local() face can
                  // become `error` once text falls through to it (Linux lacks
                  // Radix's Segoe UI, which macOS never reaches).
                  const key = (f: FontFace) =>
                    [
                      f.family,
                      f.style,
                      f.weight,
                      f.stretch,
                      f.unicodeRange,
                    ].join(`|`)
                  const pool = [...document.fonts].map(key)
                  const take = (k: string) => {
                    const i = pool.indexOf(k)
                    if (i >= 0) pool.splice(i, 1)
                    return i >= 0
                  }
                  return (
                    document.fonts.size === w.__receivingFonts.length &&
                    w.__receivingFonts.every((f) =>
                      document.fonts.has(f)
                        ? take(key(f))
                        : f.status !== `loaded` && take(key(f))
                    )
                  )
                })(),
              }
            })
            check()
            // Keep selected native CSS/frame readings; glyph-scale/paint has its own
            // oracle and is not replaced by this stylesheet lifecycle observation.
            const reading = (
              value: NativeReading | undefined
            ): NativeReading | null =>
              value
                ? {
                    family: value.family,
                    size: value.size,
                    weight: value.weight,
                    lineHeight: value.lineHeight,
                    height: value.height,
                    color: value.color,
                    paddingTop: value.paddingTop,
                    paddingBottom: value.paddingBottom,
                  }
                : null
            observe(action.kind, {
              ...resources,
              body: reading(mounted?.mui.isolated.body),
              button: reading(mounted?.mui.isolated.button),
            })
          }
        },
        () =>
          page.evaluate(() =>
            (window as unknown as FixtureWindow).integrationFixture.clear()
          )
      )
    ),
  check: (_h, trace, expected) => {
    const fail = (s: string) =>
      violation(`resources`, s, `receiving resource ownership`)
    if (trace.length !== expected.length)
      return fail(`resource checkpoints missing`)
    const seen = new Map<number, NativeReading>()
    const near = (a: number, b: number, eps = 0.15) =>
      Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= eps
    for (let i = 0; i < expected.length; i++) {
      const a = trace[i].value as Resources,
        e = expected[i]
      if (a.base !== e.base || a.fonts !== e.fonts)
        return fail(`borrowed stylesheet/font premise released`)
      if (
        e.mounted
          ? a.component < 1 || a.root < 1 || a.addedBody < 1
          : a.emotion !== 0 || a.root !== 0 || a.addedBody !== 0
      )
        return fail(
          `${trace[i].checkpoint}: ${a.emotion}native sheets,${a.root}root children,${a.addedBody}body children`
        )
      if (e.mounted) {
        for (const reading of [a.body, a.button])
          if (
            !reading ||
            !reading.family.toLowerCase().includes(e.font) ||
            !near(reading.size, e.physicalSize!, 0.01) ||
            !near(reading.lineHeight, e.size! * 1.25, 0.01) ||
            reading.weight !== `400`
          )
            return fail(
              `native style mismatch: ${JSON.stringify({ reading, expected: { family: e.font, physicalSize: e.physicalSize, referenceLineHeight: e.size! * 1.25, weight: `400` } })}`
            )
        const prior = seen.get(e.size!),
          button = a.button!
        if (
          prior &&
          Object.entries(button).some(([key, value]) =>
            typeof value === `number`
              ? !near(value, prior[key as keyof NativeReading] as number)
              : value !== prior[key as keyof NativeReading]
          )
        )
          return fail(`native remount reference geometry differs`)
        seen.set(e.size!, button)
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `released borrowed font`,
      law: `receiving resource ownership`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) =>
          e.checkpoint === `clear`
            ? { ...e, value: { ...(e.value as Resources), fonts: false } }
            : e
        ),
    },
    {
      name: `uncorrected reference size on supplied Source Serif`,
      law: `receiving resource ownership`,
      history: { enumerated: 3 },
      corrupt: (trace) =>
        trace.map((e) =>
          e.checkpoint === `mount`
            ? {
                ...e,
                value: {
                  ...(e.value as Resources),
                  body: { ...(e.value as Resources).body!, size: 16 },
                  button: { ...(e.value as Resources).button!, size: 16 },
                },
              }
            : e
        ),
    },
    {
      name: `global sheets without component rules`,
      law: `receiving resource ownership`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) =>
          e.checkpoint === `mount`
            ? { ...e, value: { ...(e.value as Resources), component: 0 } }
            : e
        ),
    },
    {
      name: `retained portal body node`,
      law: `receiving resource ownership`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) =>
          e.checkpoint === `clear`
            ? { ...e, value: { ...(e.value as Resources), addedBody: 1 } }
            : e
        ),
    },
    {
      name: `unstyled native remount`,
      law: `receiving resource ownership`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) =>
          e.checkpoint === `mount`
            ? {
                ...e,
                value: {
                  ...(e.value as Resources),
                  button: { ...(e.value as Resources).button!, size: 1 },
                },
              }
            : e
        ),
    },
    {
      name: `retained native sheet`,
      law: `receiving resource ownership`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((e) =>
          e.checkpoint === `clear`
            ? { ...e, value: { ...(e.value as Resources), emotion: 1 } }
            : e
        ),
    },
  ],
})
