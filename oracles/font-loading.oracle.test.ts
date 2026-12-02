/**
 * Font loading as optimization: from first paint on the fallback to each
 * loaded face, the page moves as little as the fallback controls allow.
 *
 * ```ts
 * receiveLoading({ family: `Inter`, order: [400, 700] }, themeCss)
 * // fallback → 400 → 700: vertical movement 0 within rounding, then least width change
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is
 * an optimization problem, not a limits problem. Controls are a fallback
 * face's size-adjust, ascent/descent/line-gap overrides and the choice of
 * local font. Cost: vertical movement first (its optimum is zero), then the
 * mean per-glyph advance error, rewrapped lines breaking ties. Decision by
 * Kyle Mathews, 2026-12-02: fallback candidates keep the web face's generic
 * class (sans, serif, mono); the metric is optimized within it.
 *
 * The model reads no library output: classes come from Capsize's published
 * categories and a fixed platform-font table, the comparison fallbacks from
 * Capsize's createFontStack, and every cost from the browser's own boxes.
 */
import { createFontStack } from "@capsizecss/core"
import { entireMetricsCollection } from "@capsizecss/metrics/entireMetricsCollection"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import manifest from "../prototype/dist/manifest.json"
import { codeAnchors } from "./code-font-inputs"
import * as current from "./css-lowering-current"
import type { LoweringModule } from "./css-lowering-baseline"
import { compile } from "./css-lowering-driver"
import {
  closeLoadingBrowser,
  faceFiles,
  receiveLoading,
  type LoadingObservation,
} from "./font-loading-driver"
import {
  better,
  cost,
  verticalExcess,
  noWorse,
  platformClass,
  tolerance,
  webClass,
  type Cost,
} from "./font-loading-model"
import { receivingBrowserChoice } from "./browser-launch"

afterAll(closeLoadingBrowser)

interface History {
  family: string
  order: number[]
}
const histories: History[] = (
  manifest as { fonts: { family: string }[] }
).fonts.map(({ family }) => ({
  family,
  order: [400, 700].filter((w) => faceFiles(family).has(w)),
}))
const quick = process.env.FONT_LOADING_QUICK === `1`
const enumerated = quick ? histories.slice(0, 4) : histories
const label = (h: History) => `${h.family}/${h.order.join(`-`)}`

/** The library's theme CSS for one family (body and headings), Radix adapter, prepared sources. */
function themeCss(family: string) {
  const options = {
    baseFontSize: `16px`,
    baseLineHeight: 1.5,
    headerLineHeight: 1.2,
    scaleRatio: 1.25,
    // Authors name the generic class, as CSS stacks do.
    bodyFontFamily: [family, webClass(family)],
    headerFontFamily: [family, webClass(family)],
    codeFontFamily: [`Source Code Pro`, `monospace`],
    bodyWeight: 400,
    paragraphSeparation: { mode: `gap` as const },
    profile: {},
  }
  const plan = {
    options,
    history: {
      adapter: `radix`,
      className: `typography`,
      density: 1,
      normalization: `css`,
    },
  }
  return compile(
    current as unknown as LoweringModule,
    plan as never,
    codeAnchors
  ).css
}

const states = (trace: readonly Observation[], name = `loading`) =>
  trace
    .filter((o) => o.checkpoint === name)
    .map((o) => o.value as LoadingObservation)
/** Each release step: fallback → first weight → … */
const steps = (obs: LoadingObservation[]) =>
  obs
    .slice(1)
    .map((o, i) => ({
      from: obs[i],
      to: o,
      cost: cost(obs[i].snapshot, o.snapshot),
    }))
/** Whole-load cost: first paint to every face loaded. */
const total = (obs: LoadingObservation[]): Cost | undefined =>
  obs.length > 1 ? cost(obs[0].snapshot, obs.at(-1)!.snapshot) : undefined

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is an optimization problem (vertical movement at its known optimum, local optimality of each override, no worse than per-family metric matching, per weight). Decision by Kyle Mathews, 2026-12-02: fallbacks keep the web face's generic class.`
const limits = `Radix adapter, prepared CSS sources, 16px body, 360px frame, demo families at 400 body and 700 heading, DPR 1, the configured browser and its OS's installed fonts. Single-line probes for vertical movement; one wrapping paragraph for width and rewrap. No italic, code, cold-cache or failure histories (separate laws).`

// 1. Known optimum: every release step leaves vertical geometry in place.
oracleProperty({
  id: `font-loading-vertical-optimum`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `For every demo family, from first paint on the fallback through each face's arrival, every single-line block's top, height and first baseline and every control's top and height move at most one layout unit (${tolerance.vertical}px) for each box at or above it, the rounding of boxes that each snap to whole units: vertical movement is at its known optimum, zero.`,
    authority,
    limits,
  },
  histories: { enumerated, states: [`loaded`] },
  reached: () => [`loaded`],
  model: (h) => ({ family: h.family }),
  driver: (h, observe) => receiveLoading(h, themeCss(h.family), observe),
  check: (h, trace) => {
    const obs = states(trace)
    if (obs.length !== h.order.length + 1)
      return violation(
        `loading`,
        `expected ${h.order.length + 1} states, got ${obs.length}`,
        `vertical optimum`
      )
    for (const s of steps(obs)) {
      const v = verticalExcess(s.from.snapshot, s.to.snapshot)
      if (v.excess > 1e-6)
        return violation(
          s.to.state,
          `${label(h)}: ${v.id} moved ${v.move.toFixed(3)}px from ${s.from.state} to ${s.to.state}, past rounding`,
          `vertical optimum`,
          { actual: v.move, expected: 0 }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `fallback snapshot shifted 1px`,
      law: `vertical optimum`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t, i) =>
          i === 0
            ? {
                ...t,
                value: {
                  ...(t.value as LoadingObservation),
                  snapshot: {
                    ...(t.value as LoadingObservation).snapshot,
                    blocks: (t.value as LoadingObservation).snapshot.blocks.map(
                      (b) => ({ ...b, top: b.top + 1 })
                    ),
                  },
                },
              }
            : t
        ),
    },
  ],
  timeout: 300000,
})

// 2. Class: in Chromium, the platform font that renders fallback text has the web face's generic class.
oracleProperty({
  id: `font-loading-fallback-class`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `For every demo family, while a face is still loading, the local font that renders its text has the web face's generic class (sans-serif, serif or monospace).`,
    authority,
    limits: `${limits} Chromium only: the rendering font is read through CDP platform fonts.`,
  },
  histories: {
    enumerated,
    states: [...new Set(enumerated.map((h) => webClass(h.family)))],
  },
  reached: (h) => [webClass(h.family)],
  model: (h) => ({ expected: webClass(h.family) }),
  driver: (h, observe) => {
    if (receivingBrowserChoice().engine !== `chromium`)
      throw Error(
        `setup: the fallback-class law reads CDP platform fonts (Chromium only)`
      )
    return receiveLoading(h, themeCss(h.family), observe)
  },
  check: (h, trace, m) => {
    const obs = states(trace)
    // Fallback state: every probe; after 400 arrives, the 700 heading is still on its fallback.
    const pending: [LoadingObservation | undefined, string[]][] = [
      [obs[0], [`heading`, `body`, `after`, `wrap`]],
      [h.order.includes(700) ? obs[1] : undefined, [`heading`]],
    ]
    for (const [o, ids] of pending) {
      if (!o) continue
      for (const id of ids) {
        const fonts = o.snapshot.platform?.[id]
        if (!fonts?.length)
          return violation(
            o.state,
            `${id}: no platform font reported`,
            `fallback class`
          )
        for (const name of fonts) {
          const c = platformClass(name)
          if (c !== m.expected)
            return violation(
              o.state,
              `${label(h)} ${id} renders in ${name} (${c ?? `unclassified`}) while loading; the web face is ${m.expected}`,
              `fallback class`,
              { actual: c ?? name, expected: m.expected }
            )
        }
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `fallback reported as a serif`,
      law: `fallback class`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t, i) =>
          i === 0
            ? {
                ...t,
                value: {
                  ...(t.value as LoadingObservation),
                  snapshot: {
                    ...(t.value as LoadingObservation).snapshot,
                    platform: {
                      heading: [`Times`],
                      body: [`Times`],
                      after: [`Times`],
                      wrap: [`Times`],
                    },
                  },
                },
              }
            : t
        ),
    },
  ],
  timeout: 300000,
})

// 3. Beats known approaches: no worse than no adjustment, or Capsize's
// width-matched fallback for the class default font.
const classDefault = {
  "sans-serif": `arial`,
  serif: `timesNewRoman`,
  monospace: `courierNew`,
} as const
const metrics = entireMetricsCollection as unknown as Record<
  string,
  Parameters<typeof createFontStack>[0][number]
>
const camel = (s: string) =>
  s
    .replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) =>
      c ? c.toUpperCase() : ``
    )
    .replace(/^./, (c) => c.toLowerCase())
/** Capsize's per-family fallback, appended after every name the theme uses for the family. */
function capsizeVariant(css: string, family: string) {
  const web = metrics[camel(family)]
  const fallback = metrics[classDefault[webClass(family)]]
  const { fontFaces } = createFontStack([web, fallback], {
    fontFaceFormat: `styleString`,
  })
  const name = `${web.familyName} Fallback`
  const names = new RegExp(
    `"(${family.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`)}|Type(?:Asset|Block)Family-[0-9a-f]+)"`,
    `g`
  )
  return `${fontFaces}\n${css.replace(names, (m) => `${m}, "${name}"`)}`
}
/** The library's own local() fallback faces with every metric override removed. */
const unadjusted = (css: string) =>
  css.replace(/@font-face\s*\{[^}]*local\([^}]*\}/g, (rule) =>
    rule.replace(
      /\s*(size-adjust|ascent-override|descent-override|line-gap-override)\s*:[^;}]*;?/g,
      ``
    )
  )
const show = (c: Cost | undefined) =>
  c
    ? `vertical ${c.vertical.toFixed(3)}px, width ${(c.horizontal * 100).toFixed(2)}%, rewrap ${c.rewrap}`
    : `none`

oracleProperty({
  id: `font-loading-known-approaches`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `For every demo family, the whole load (first paint to every face) moves no more than the same theme with its fallback overrides removed, or with Capsize's width-matched fallback for the class's default local font, comparing vertical movement first, then width change, then rewrap.`,
    authority,
    limits: `${limits} Capsize metrics and createFontStack are the comparison; class defaults Arial, Times New Roman and Courier New.`,
  },
  histories: { enumerated, states: [`compared`] },
  reached: () => [`compared`],
  model: (h) => ({ family: h.family }),
  driver: async (h, observe) => {
    const css = themeCss(h.family)
    await receiveLoading(h, css, observe)
    for (const [name, variant] of [
      [`unadjusted`, unadjusted(css)],
      [`capsize`, capsizeVariant(css, h.family)],
    ] as const)
      await receiveLoading(h, variant, (_c, v) => observe(`variant:${name}`, v))
  },
  check: (h, trace) => {
    const ours = total(states(trace))
    if (!ours)
      return violation(`loading`, `no loading states`, `known approaches`)
    for (const name of [`unadjusted`, `capsize`]) {
      const theirs = total(states(trace, `variant:${name}`))
      if (!theirs)
        return violation(
          `variant:${name}`,
          `no ${name} states`,
          `known approaches`
        )
      if (!noWorse(ours, theirs))
        return violation(
          `variant:${name}`,
          `${label(h)}: library ${show(ours)}; ${name} ${show(theirs)}`,
          `known approaches`,
          { actual: ours, expected: theirs }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `library loses to capsize`,
      law: `known approaches`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `loading` &&
          (t.value as LoadingObservation).state === `fallback`
            ? {
                ...t,
                value: {
                  ...(t.value as LoadingObservation),
                  snapshot: {
                    ...(t.value as LoadingObservation).snapshot,
                    blocks: (t.value as LoadingObservation).snapshot.blocks.map(
                      (b) => ({ ...b, top: b.top + 50 })
                    ),
                  },
                },
              }
            : t
        ),
    },
  ],
  timeout: 600000,
})

// 4. No better neighbor: nudging any emitted fallback override never lowers the cost.
const descriptors = [
  `size-adjust`,
  `ascent-override`,
  `descent-override`,
  `line-gap-override`,
] as const
/** Library fallback faces: @font-face rules with a local() source. */
const fallbackRules = (css: string) =>
  css.match(/@font-face\s*\{[^}]*local\([^}]*\}/g) ?? []
function nudge(css: string, rule: string, descriptor: string, delta: number) {
  const re = new RegExp(`(${descriptor}\\s*:\\s*)(-?[0-9.]+)%`)
  const m = re.exec(rule)
  const value = m
    ? Number(m[2])
    : descriptor === `size-adjust`
      ? 100
      : undefined
  if (value === undefined) return undefined
  const next = `${descriptor}: ${(value + delta).toFixed(4)}%`
  const changed = m
    ? rule.replace(re, `${descriptor}: ${(value + delta).toFixed(4)}%`)
    : rule.replace(/\}$/, `;${next}}`)
  return css.replace(rule, changed)
}
oracleProperty({
  id: `font-loading-no-better-neighbor`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `For every demo family and every emitted local fallback face, moving any of its size-adjust, ascent, descent or line-gap overrides one step (0.5 percentage points) up or down never lowers the whole-load cost (vertical first, then width, then rewrap).`,
    authority,
    limits: `${limits} One step each way per descriptor; a local optimum, not a global one. A theme that emits no fallback faces has no neighbors here; the vertical-optimum law covers it.`,
  },
  histories: { enumerated, states: [`neighbors`] },
  reached: () => [`neighbors`],
  model: (h) => ({ family: h.family }),
  driver: async (h, observe) => {
    const css = themeCss(h.family)
    await receiveLoading(h, css, observe)
    for (const [r, rule] of fallbackRules(css).entries())
      for (const descriptor of descriptors)
        for (const delta of [-0.5, 0.5]) {
          const variant = nudge(css, rule, descriptor, delta)
          if (!variant) continue
          await receiveLoading(h, variant, (_c, v) =>
            observe(`neighbor:${r}:${descriptor}:${delta}`, v)
          )
        }
  },
  check: (h, trace) => {
    const ours = total(states(trace))
    if (!ours)
      return violation(`loading`, `no loading states`, `no better neighbor`)
    const names = [
      ...new Set(
        trace.map((o) => o.checkpoint).filter((c) => c.startsWith(`neighbor:`))
      ),
    ]
    for (const name of names) {
      const theirs = total(states(trace, name))
      if (theirs && better(theirs, ours))
        return violation(
          name,
          `${label(h)}: ${name} ${show(theirs)} beats ${show(ours)}`,
          `no better neighbor`,
          {
            actual: ours,
            expected: theirs,
          }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `a neighbor moves less`,
      law: `no better neighbor`,
      history: { enumerated: 0 },
      corrupt: (trace) => [
        ...trace,
        ...trace
          .filter((t) => t.checkpoint === `loading`)
          .map((t, i, all) => ({
            ...t,
            checkpoint: `neighbor:calibration`,
            value: i === 0 ? all.at(-1)!.value : t.value,
          })),
      ],
    },
  ],
  timeout: 900000,
})
