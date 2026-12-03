/**
 * System font default: a theme that names no font renders in the system font
 * stack, sized to match Inter.
 *
 * ```ts
 * new Typography({ baseFontSize: `16px` })
 * // body and headings: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, …
 * // every block and control where the same theme in Inter puts it
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03: if you don't
 * pick a font, you get the system font stack, still matching Inter's size.
 * The stack is GitHub's (Primer) system stack with the Linux and Android
 * entries of the WordPress / systemfontstack.com stack; no `system-ui`
 * (it selects CJK UI fonts on Windows in CJK locales). The claim includes
 * geometry, not only x-height: "we'll see how hard it is to pull off cross-OS
 * compatibility for geometry".
 *
 * The model reads no library output: the reference is the same theme with
 * Inter named and Inter's faces served, rendered by the same browser. Each
 * box's x-height is the browser's own `1ex` in that box.
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { codeAnchors } from "./code-font-inputs"
import * as current from "./css-lowering-current"
import type { LoweringModule } from "./css-lowering-baseline"
import { compile } from "./css-lowering-driver"
import {
  closeLoadingBrowser,
  receiveLoading,
  type LoadingObservation,
} from "./font-loading-driver"
import { tolerance } from "./font-loading-model"
import { receivingBrowserChoice } from "./browser-launch"

afterAll(closeLoadingBrowser)

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03: a theme that names no font gets the system font stack (GitHub's, with the Linux and Android entries of systemfontstack.com, no system-ui), matching Inter's size; the claim includes geometry. Decision 2026-12-03 (option B2): CSS only (no runtime: SSR and compiled CSS files); exact faces for every system font local() can name, font-size-adjust for SF Pro, and Firefox, whose font-size-adjust rounds to whole pixels, without the Apple keywords or font-size-adjust. Decision 2026-12-03: WebKit's allowance of 0.1px where SF Pro's optical size changes design (17.5–28px), keeping Apple's optical sizes.`

/** The stack the decision names, in order. */
export const systemStack = [
  `-apple-system`,
  `BlinkMacSystemFont`,
  `Segoe UI`,
  `Roboto`,
  `Noto Sans`,
  `Ubuntu`,
  `Cantarell`,
  `Helvetica Neue`,
  `Helvetica`,
  `Liberation Sans`,
  `Arial`,
  `sans-serif`,
  `Apple Color Emoji`,
  `Segoe UI Emoji`,
  `Noto Color Emoji`,
]

interface History {
  baseFontSize: number
  baseLineHeight: number
  headerLineHeight: number
  width: number
}
const histories: History[] = [
  { baseFontSize: 16, baseLineHeight: 1.5, headerLineHeight: 1.2, width: 360 },
  { baseFontSize: 16, baseLineHeight: 1.45, headerLineHeight: 1.1, width: 800 },
  { baseFontSize: 18, baseLineHeight: 1.6, headerLineHeight: 1.25, width: 360 },
  { baseFontSize: 20, baseLineHeight: 1.3, headerLineHeight: 1.1, width: 800 },
]
const label = (h: History) =>
  `${h.baseFontSize}px/${h.baseLineHeight}/${h.headerLineHeight}@${h.width}`

/** The theme as an author writes it; `family` undefined names no font. */
function themeCss(h: History, family?: string) {
  const options = {
    baseFontSize: `${h.baseFontSize}px`,
    baseLineHeight: h.baseLineHeight,
    headerLineHeight: h.headerLineHeight,
    scaleRatio: 1.25,
    ...(family
      ? {
          bodyFontFamily: [family, `sans-serif`],
          headerFontFamily: [family, `sans-serif`],
        }
      : {}),
    codeFontFamily: [`Source Code Pro`, `monospace`],
    bodyWeight: 400,
    paragraphSeparation: { mode: `gap` as const },
    profile: {},
  }
  return compile(
    current as unknown as LoweringModule,
    {
      options,
      history: {
        adapter: `radix`,
        className: `typography`,
        density: 1,
        normalization: `css`,
      },
    } as never,
    codeAnchors
  ).css
}

/** Each box's `1ex` and computed font-family, measured in the page. */
const exProbe = (page: import("playwright").Page) =>
  page.evaluate(() =>
    Object.fromEntries(
      [...document.querySelectorAll(`[data-block], [data-control]`)].map(
        (e) => {
          const host =
            (e as HTMLElement).dataset.control === `field`
              ? e.querySelector(`input`)!.parentElement!
              : e
          // A span: the library resizes i and em for italic faces.
          const probe = document.createElement(`span`)
          probe.style.cssText = `display:inline-block;width:1ex;height:0;padding:0;border:0`
          host.appendChild(probe)
          const ex = probe.getBoundingClientRect().width
          probe.remove()
          const el = e as HTMLElement
          return [
            el.dataset.block ?? el.dataset.control,
            {
              ex,
              family: getComputedStyle(e).fontFamily,
              size: parseFloat(getComputedStyle(e).fontSize),
            },
          ]
        }
      )
    )
  )

type Probe = Record<string, { ex: number; family: string; size: number }>

/**
 * Decision 2026-12-03: WebKit's font-size-adjust misreads SF Pro where its
 * optical size changes design, 17.5–28px (up to 0.095px of x-height measured
 * on macOS); there WebKit may miss Inter's x-height by 0.1px, and each such
 * box may move the boxes below it by as much. Everywhere else stays exact.
 */
const opszAllowance = (engine: string, size: number) =>
  engine === `webkit` && size >= 17.5 && size <= 28 ? 0.1 : 0

oracleProperty({
  id: `system-font-default`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `A theme that names no font renders body and headings in the system font stack (in Firefox, without the Apple keywords), and in every engine every block and control has Inter's x-height (its 1ex) to one layout unit and the same top, height and baseline as the same theme rendered in Inter, one layout unit per box at or above it.`,
    authority,
    limits: `Widths and line wrapping are not claimed: the wrapping paragraph's height is exempt. Single Radix fixture of headings, body, a button and a text field; Latin upright text (italic faces assume their upright metrics). WebKit gets 0.1px per box where SF Pro's optical size changes design (17.5–28px). Each lane checks the fonts its OS has installed; Cantarell's metrics are Fontsource's static cut, which GNOME's variable Cantarell may not share. Browsers without font-size-adjust ex-height are outside the lanes.`,
  },
  histories: { enumerated: histories, states: [`compared`] },
  reached: () => [`compared`],
  // Decision 2026-12-03 (B2): Firefox renders the stack without the Apple
  // keywords (its font-size-adjust rounds; SF Pro is reachable no other way).
  model: () => ({
    engine: receivingBrowserChoice().engine,
    stack:
      receivingBrowserChoice().engine === `firefox`
        ? systemStack.slice(2)
        : systemStack,
  }),
  label,
  driver: async (h, observe) => {
    for (const [name, family] of [
      [`system`, undefined],
      [`inter`, `Inter`],
    ] as const)
      await receiveLoading(
        { family: `Inter`, order: [400, 700], width: h.width },
        themeCss(h, family),
        (c, v) => {
          if (c === `loading`) observe(name, (v as LoadingObservation).snapshot)
          if (c === `probe`) observe(`${name}:probe`, v)
        },
        { warm: true, probe: exProbe }
      )
  },
  check: (h, trace, m) => {
    const get = (c: string) => trace.find((t) => t.checkpoint === c)?.value
    const system = get(`system`) as LoadingObservation[`snapshot`] | undefined
    const inter = get(`inter`) as typeof system
    const sp = get(`system:probe`) as Probe | undefined
    const ip = get(`inter:probe`) as Probe | undefined
    if (!system || !inter || !sp || !ip)
      return violation(`compared`, `missing observation`, `system font default`)
    // The stack: body and headings name the decision's stack, in order.
    for (const id of [`display`, `heading`, `body`]) {
      const names = sp[id]?.family
        .split(`,`)
        .map((n) => n.trim().replace(/^["']|["']$/g, ``))
        // Chromium serializes BlinkMacSystemFont as its alias, system-ui.
        .map((n) => (n === `system-ui` ? `BlinkMacSystemFont` : n))
        // The library's own exact faces may sit among the stack's names.
        .filter((n) => m.stack.includes(n))
      if (JSON.stringify(names) !== JSON.stringify(m.stack))
        return violation(
          `system`,
          `${label(h)}: ${id} renders in ${sp[id]?.family}, not the system stack`,
          `system font default`
        )
    }
    const allow = (id: string) => opszAllowance(m.engine, sp[id]?.size ?? 0)
    for (const [id, { ex }] of Object.entries(ip)) {
      const ours = sp[id]?.ex
      if (
        ours === undefined ||
        Math.abs(ours - ex) > tolerance.vertical + allow(id)
      )
        return violation(
          `system`,
          `${label(h)}: ${id} 1ex ${ours?.toFixed(3)}px, Inter's ${ex.toFixed(3)}px`,
          `system font default`,
          { actual: ours, expected: ex }
        )
    }
    // One layout unit per box at or above, plus each allowance at or above.
    const boxes = [...inter.blocks, ...inter.controls].sort(
      (a, b) => a.top - b.top
    )
    let worst = { excess: -Infinity, id: ``, move: 0 }
    let allowed = 0
    for (const [rank, a] of boxes.entries()) {
      allowed += allow(a.id)
      const b = [...system.blocks, ...system.controls].find(
        (x) => x.id === a.id
      )
      const move = !b
        ? Infinity
        : Math.max(
            Math.abs(a.top - b.top),
            a.id === `wrap` ? 0 : Math.abs(a.height - b.height),
            a.baseline === null || b.baseline === null
              ? 0
              : Math.abs(a.baseline - b.baseline)
          )
      const excess = move - tolerance.vertical * (rank + 1) - allowed
      if (excess > worst.excess) worst = { excess, id: a.id, move }
    }
    return worst.excess > 0
      ? violation(
          `system`,
          `${label(h)}: ${worst.id} moves ${worst.move.toFixed(3)}px from Inter's geometry`,
          `system font default`,
          { actual: worst.move, expected: 0 }
        )
      : pass
  },
  calibrations: [
    {
      name: `a block moves`,
      law: `system font default`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `system`
            ? {
                ...t,
                value: {
                  ...(t.value as object),
                  blocks: (
                    t.value as LoadingObservation[`snapshot`]
                  ).blocks.map((b) =>
                    b.id === `body` ? { ...b, top: b.top + 0.5 } : b
                  ),
                },
              }
            : t
        ),
    },
    {
      name: `x-height off`,
      law: `system font default`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `system:probe`
            ? {
                ...t,
                value: Object.fromEntries(
                  Object.entries(t.value as Probe).map(([k, v]) => [
                    k,
                    { ...v, ex: v.ex * 1.05 },
                  ])
                ),
              }
            : t
        ),
    },
  ],
  timeout: 300000,
})
