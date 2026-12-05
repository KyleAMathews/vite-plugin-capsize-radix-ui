/**
 * Current sizing authority: Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-11-23: the 5:3 x-height/visible-width score replaces x-height equality;
 * line height, profile reserves, provenance and spacing retain their laws.
 *
 * This oracle owns the styles returned by createTextStyle and their rendered
 * geometry after the declared fonts load. Reference size and user-selected
 * leading determine text scale and line advance; profiles reserve exterior
 * ink space. It owns the text-style resolver, not a component's other styles.
 *
 * ```ts
 * createTextStyle({ fontSize: 16, lineHeight: 1.45, profile, font: measuredFace })
 * // → Inter-at-16 reference scale and 23.2px baseline advance
 * createTextStyle({ fontSize: 16, lineHeight: 1.45, profile: deeper, font: measuredFace })
 * // → different exterior protection; same scale and baseline advance
 * ```
 *
 * Reserving more descent must not add padding to every line. Even when ink
 * can collide at tight leading, the font file does not get to enlarge it.
 * For n lines the box is aboveFirst + (n - 1) * advance + belowLast.
 * The reference scale is Inter's conventional size; capital height is an
 * internal reference measure, not a crop boundary or the public pixel size.
 *
 * For every valid size with exact face evidence, the actual normalized lowercase x height matches the provisional blended score against Inter at
 * that size, independently of font and profile. For every selected leading,
 * actual advance remains size times that leading across fonts/profiles.
 * For every profile, only its first/last-line reserves determine exterior
 * bounds. For every certified specimen, clipping at those outside bounds
 * preserves its ink. For every valid input, style generation returns without
 * throwing. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: lowercase normalization replaces capital equality; widths and wrapping may differ.
 *
 * The pure model reads requested dimensions and independent font outlines,
 * never returned styles. The driver applies the real returned declarations
 * to loaded fonts and records DOM geometry. Lowercase scaling is inferred from CSS1cap and independent outline ratios, then cross-checked with browser Canvas ink metrics at the observed physical font scale. This does not certify identical raster pixel height. Untouched Inter, with the same
 * requested size, style and explicit line height but no normalization or
 * trimming, independently controls lowercase scale and actual line spacing.
 * The paint relation compares
 * unclipped and clipped renderings at identical device coordinates; an
 * missing-pixel calibration proves that relation can reject missing ink.
 *
 * Layout edges/advance allow 0.05 CSS px for renderer rounding; total height
 * allows that per explicit line. Raster ink is intensity >32/255, with loss
 * >16/255. Initial paint certification needs known specimen glyphs, fitting
 * outline bounds, and >=2px bleed. The finite demo font files include synthetic oblique styles. Requested bold without a bold file remains best effort and cannot certify actual lowercase scaling or paint. All such histories still exercise line height, exterior reserves and valid returns. This does not certify arbitrary Unicode,
 * missing-face native ex fallback (which is best effort), unprofiled fallback, optical equality, browser engines beyond the runner,
 * soft-wrap equality, real components, or absence of inter-line collisions.
 * Histories vary one through eight nonempty explicit lines from the same
 * specimen repertoire; blank/trailing lines have a different CSS contract.
 * Paint observations include the fixture's 64px inline padding/no-wrap context.
 */
import { lowercase as appearanceLowercase } from "./apparent-size-model"
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { canvasInkIsOutline } from "./platform-text"
import { createTextStyle } from "../src/typography/text-style"
import { closeBrowser, renderStyle } from "./browser-driver"
import {
  fontIds,
  texts,
  variants,
  referenceRatio,
  outlineAnchor,
  hasExactFace,
  outlineAnchor,
  xNormalizedBounds,
} from "./font-fixtures"

afterAll(closeBrowser)
const specimenLines = [...new Set(texts.flatMap((text) => text.split(`\n`)))]
const explicitText = fc
  .array(fc.constantFrom(...specimenLines), { minLength: 1, maxLength: 8 })
  .map(
    (lines) => lines.join(`\n`),
    (text) => {
      if (typeof text !== `string`) throw new Error(`Expected explicit text`)
      return text.split(`\n`)
    }
  )
const arbitrary = fc.record({
  fontId: fc.constantFrom(...fontIds),
  variant: fc.constantFrom(...variants),
  text: explicitText,
  size: fc.double({ min: 9, max: 72, noNaN: true }),
  leading: fc.double({ min: 0.5, max: 2.5, noNaN: true }),
  profile: fc.record({
    above: fc.double({ min: 1, max: 1.75, noNaN: true }),
    below: fc.double({ min: 0, max: 0.75, noNaN: true }),
    bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  }),
  dpr: fc.constantFrom(1, 2),
  clipping: fc.constantFrom(`self` as const, `ancestor` as const),
})
type History = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function model(h: History) {
  const cap = h.size * referenceRatio
  const leading = h.size * h.leading
  const above = h.profile.above * cap + h.profile.bleed
  const below = h.profile.below * cap + h.profile.bleed
  const lines = h.text.split(`\n`).length
  const ink = xNormalizedBounds(h.fontId, h.variant, h.text)
  return {
    cap,
    lowercase: appearanceLowercase(h.size, outlineAnchor(h.fontId, h.variant)),
    exactFace: hasExactFace(h.fontId, h.variant),
    leading,
    above,
    below,
    height: above + (lines - 1) * leading + below,
    lines,
    certified:
      ink.known &&
      ink.above <= h.profile.above &&
      ink.below <= h.profile.below &&
      h.profile.bleed >= 2,
  }
}
// Explicit witnesses are inside the same primitive-leaf arbitrary, so they
// remain shrinkable. Fractions, tight leading and profile edges are deliberate.
function witness(h: History): History {
  return {
    ...h,
    fontId: `lato`,
    variant: `regular`,
    text: texts[2],
    size: 16,
    leading: 1.45,
    profile: { above: 1.5, below: 0.5, bleed: 2 },
    dpr: 1,
    clipping: `self`,
  }
}
const histories = {
  fixed: [
    {
      name: `review three-line height cap`,
      history: {
        fontId: `inter`,
        variant: `regular`,
        text: `Agypqj\nAgypqj\nAgypqj`,
        size: 72,
        leading: 2.5,
        profile: { above: 1.75, below: 0.75, bleed: 4 },
        dpr: 1,
        clipping: `self`,
      },
    },
  ] as { name: string; history: History }[],
  arbitrary,
  runs: 25,
  fixedSeeds: [20261120],
  bases: 1,
  states: [
    `exact-selected-face`,
    `missing-selected-face`,
    `reference`,
    `alternate`,
    `fractional`,
    `multiline`,
    `long-block`,
    `tight-leading`,
    `zero-bleed`,
    `certified`,
    `dpr-1`,
    `dpr-2`,
    `self`,
    `ancestor`,
    ...variants.map((variant) => `style-${variant}`),
    ...fontIds.map((id) => `font-${id}`),
  ],
  constructed: [
    {
      name: `exact selected face`,
      enters: [`exact-selected-face`],
      build: (h: History): History => ({
        ...witness(h),
        fontId: `instrument-serif`,
        variant: `regular`,
      }),
    },
    {
      name: `missing selected bold face`,
      enters: [`missing-selected-face`],
      build: (h: History): History => ({
        ...witness(h),
        fontId: `instrument-serif`,
        variant: `bold`,
      }),
    },

    {
      name: `normalization witness`,
      enters: [`alternate`, `multiline`, `certified`, `dpr-1`, `self`],
      build: witness,
    },
    {
      name: `reference face`,
      enters: [`reference`],
      build: (h: History): History => ({ ...witness(h), fontId: `inter` }),
    },
    {
      name: `fractional size`,
      enters: [`fractional`],
      build: (h: History): History => ({ ...witness(h), size: 15.5 }),
    },
    {
      name: `tight user leading`,
      enters: [`tight-leading`],
      build: (h: History): History => ({ ...witness(h), leading: 0.5 }),
    },
    {
      name: `no raster guard`,
      enters: [`zero-bleed`],
      build: (h: History): History => ({
        ...witness(h),
        profile: { above: 1, below: 0, bleed: 0 },
      }),
    },
    {
      name: `ancestor at high density`,
      enters: [`dpr-2`, `ancestor`],
      build: (h: History): History => ({
        ...witness(h),
        dpr: 2,
        clipping: `ancestor`,
      }),
    },
    {
      name: `smallest tight lines`,
      enters: [`tight-leading`, `zero-bleed`],
      build: (h: History): History => ({
        ...witness(h),
        fontId: `inter`,
        size: 9,
        leading: 0.5,
        profile: { above: 1, below: 0, bleed: 0 },
      }),
    },
    ...variants.map((variant) => ({
      name: `requested style ${variant}`,
      enters: [`style-${variant}`],
      build: (h: History): History => ({ ...witness(h), variant }),
    })),
    ...fontIds.map((fontId) => ({
      name: `demo font ${fontId}`,
      enters: [`font-${fontId}`, `certified`],
      build: (h: History): History => ({
        ...witness(h),
        fontId,
        text: texts[0],
      }),
    })),
    {
      name: `generated safe profile`,
      enters: [`certified`],
      build: (h: History): History => {
        // Only a shipped face has known ink, so only it can be certified: a
        // drawn variant the family lacks (Instrument Serif bold-italic) falls
        // back to the family's first shipped variant.
        const variant = hasExactFace(h.fontId, h.variant)
          ? h.variant
          : (variants.find((v) => hasExactFace(h.fontId, v)) ?? h.variant)
        const ink = xNormalizedBounds(h.fontId, variant, texts[0])
        return {
          ...h,
          variant,
          text: texts[0],
          profile: {
            above: Math.max(1, ink.above + 0.02),
            below: ink.below + 0.02,
            bleed: 2,
          },
        }
      },
    },
    {
      name: `long explicit block`,
      enters: [`long-block`],
      build: (h: History): History => ({
        ...witness(h),
        text: Array.from(
          { length: Math.max(3, h.text.split(`\n`).length) },
          () => texts[0]
        ).join(`\n`),
        size: 72,
        leading: 2.5,
        profile: { above: 1.75, below: 0.75, bleed: 4 },
      }),
    },
  ],
}
function reached(h: History) {
  const states = [
    h.fontId === `inter` ? `reference` : `alternate`,
    hasExactFace(h.fontId, h.variant)
      ? `exact-selected-face`
      : `missing-selected-face`,
  ]
  states.push(
    `font-${h.fontId}`,
    `style-${h.variant}`,
    `dpr-${h.dpr}`,
    h.clipping
  )
  if (!Number.isInteger(h.size)) states.push(`fractional`)
  if (h.text.includes(`\n`)) states.push(`multiline`)
  if (h.text.split(`\n`).length >= 3) states.push(`long-block`)
  if (h.leading < 1) states.push(`tight-leading`)
  if (h.profile.bleed === 0) states.push(`zero-bleed`)
  if (model(h).certified) states.push(`certified`)
  return states
}
type Layout = Awaited<ReturnType<typeof renderStyle>>
type Outcome = { ok: true; layout: Layout } | { ok: false; error: unknown }
function outcome(trace: readonly Observation[]) {
  return trace.find((item) => item.checkpoint === `layout`)?.value as
    | Outcome
    | undefined
}
function driver(raster: boolean) {
  return async (
    h: History,
    observe: (checkpoint: string, value: unknown) => void
  ) => {
    let styles: ReturnType<typeof createTextStyle>
    try {
      const request = {
        fontSize: h.size,
        lineHeight: h.leading,
        profile: { ...h.profile },
        font: hasExactFace(h.fontId, h.variant)
          ? outlineAnchor(h.fontId, h.variant)
          : undefined,
      }
      styles = createTextStyle(request)
    } catch (error) {
      observe(`layout`, { ok: false, error })
      return
    }
    // A malformed product return is observed before the browser collaborator.
    if (
      styles === null ||
      typeof styles !== `object` ||
      Array.isArray(styles)
    ) {
      observe(`layout`, { ok: false, returned: styles })
      return
    }
    const layout = await renderStyle(h, styles, raster && model(h).certified, {
      size: h.size,
      leading: h.leading,
    })
    observe(`layout`, { ok: true, layout })
  }
}
function changed(trace: readonly Observation[], field: keyof Layout) {
  return trace.map((item) => {
    const value = item.value as Outcome
    return value.ok
      ? {
          ...item,
          value: {
            ...value,
            layout: {
              ...value.layout,
              [field]: Number(value.layout[field]) + 1,
            },
          },
        }
      : item
  })
}
function near(actual: number, expected: number, name: string, epsilon = 0.05) {
  return Math.abs(actual - expected) <= epsilon
    ? undefined
    : violation(`layout`, `${name}: expected ${expected}, got ${actual}`, name)
}
const authority =
  `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: Inter apparent-size-reference ` +
  `sizes, shared user-selected advance across profiles, exterior ink reserves ` +
  `only, supported ink containment and valid calls that return.`
const limits =
  `Finite demo WOFF2 fixtures, requested reference sizes 9–72px, leading ` +
  `0.5–2.5; Chrome runner at DPR1/2, max-content/no-wrap and 64px inline padding. No arbitrary fallback, Unicode, ` +
  `optical equality, wrap equality, component integration or collision-free ` +
  `leading promise. 0.05px per layout edge/advance; height accumulates per line.`

oracleProperty({
  id: `text-reference-scale`,
  owns: [`src/typography/text-style.ts#createTextStyle`],
  law: {
    statement: `For every valid size and loaded face with exact outline evidence, the actual normalized lowercase x height matches the provisional blended score against Inter at that conventional size, independently of profile.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver: driver(false),
  check: (_h, trace, expected) => {
    const actual = outcome(trace)
    if (!actual?.ok) return pass
    if (!expected.exactFace) return pass // No synthetic-bold measurement is supplied; other laws still judge this history.
    if (!actual.layout.native)
      return violation(
        `layout`,
        `native Inter control missing`,
        `reference scale`
      )
    // The cap-unit lowercase is judged on every platform; canvas ink only where
    // it is outline evidence (oracles/platform-text.ts).
    // Each message names its measurement and carries the other one, so a
    // platform's excess can be traced to metrics (1cap) or to canvas ink.
    const both = `(1cap ${actual.layout.lowercase}, canvas ${actual.layout.canvasLowercase})`
    const judged = (value: number, path: string) =>
      Math.abs(value - expected.lowercase) <= 0.05
        ? undefined
        : violation(
            `layout`,
            `reference scale: ${path} expected ${expected.lowercase}, got ${value} ${both}`,
            `reference scale`
          )
    return (
      judged(actual.layout.lowercase, `1cap`) ??
      (canvasInkIsOutline()
        ? judged(actual.layout.canvasLowercase, `canvas`)
        : undefined) ??
      pass
    )
  },
  calibrations: [
    {
      name: `treats reference size as literal cap pixels`,
      law: `reference scale`,
      history: { constructed: `normalization witness` },
      corrupt: (trace) => changed(trace, `lowercase`),
    },
  ],
})
oracleProperty({
  id: `text-user-advance`,
  owns: [`src/typography/text-style.ts#createTextStyle`],
  law: {
    statement: `For every valid selected line-height, actual baseline advance remains reference size times that value; fonts and profiles cannot silently increase it.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver: driver(false),
  check: (_h, trace, expected) => {
    const actual = outcome(trace)
    if (!actual?.ok) return pass
    return (
      near(actual.layout.leading, expected.leading, `user advance`) ??
      (actual.layout.advance !== null && actual.layout.native?.advance != null
        ? near(
            actual.layout.advance,
            actual.layout.native.advance,
            `user advance`
          )
        : undefined) ??
      (actual.layout.advance === null
        ? undefined
        : near(actual.layout.advance, expected.leading, `user advance`)) ??
      pass
    )
  },
  calibrations: [
    {
      name: `font metrics increase leading`,
      law: `user advance`,
      history: { constructed: `tight user leading` },
      corrupt: (trace) => changed(trace, `advance`),
    },
  ],
})
oracleProperty({
  id: `text-exterior-profile`,
  owns: [`src/typography/text-style.ts#createTextStyle`],
  law: {
    statement: `For every valid profile and explicit line count, exterior bounds are aboveFirst + (lineCount - 1) times shared advance + belowLast.`,
    authority,
    limits,
  },
  histories,
  model,
  reached,
  driver: driver(false),
  check: (_h, trace, expected) => {
    const actual = outcome(trace)
    if (!actual?.ok) return pass
    return (
      near(actual.layout.above, expected.above, `exterior profile`) ??
      near(actual.layout.below, expected.below, `exterior profile`) ??
      near(
        actual.layout.height,
        expected.height,
        `exterior profile`,
        0.05 * expected.lines
      ) ??
      pass
    )
  },
  calibrations: [
    {
      name: `adds a reserve to every line`,
      law: `exterior profile`,
      history: { constructed: `normalization witness` },
      corrupt: (trace) => changed(trace, `height`),
    },
  ],
})
oracleProperty({
  id: `text-contained-paint`,
  owns: [`src/typography/text-style.ts#createTextStyle`],
  law: {
    statement: `For every certified specimen within profile bounds, self or fitting-ancestor clipping preserves the ink of the same unclipped rendering.`,
    authority,
    limits:
      limits +
      ` Paint certification additionally requires known outline glyphs and ` +
      `2px raster bleed; intensity thresholds are 32/255 ink and 16/255 loss.`,
  },
  histories,
  model,
  reached,
  driver: driver(true),
  check: (_h, trace, expected) => {
    const actual = outcome(trace)
    if (!actual?.ok || !expected.certified) return pass
    return actual.layout.missingPixels === 0 && actual.layout.referenceInk > 0
      ? pass
      : violation(`layout`, `clipping removed ink`, `contained paint`)
  },
  calibrations: [
    {
      name: `loses a descender pixel`,
      law: `contained paint`,
      history: { constructed: `normalization witness` },
      corrupt: (trace) => changed(trace, `missingPixels`),
    },
    {
      name: `a real undersized box clips descenders`,
      law: `contained paint`,
      history: { constructed: `normalization witness` },
      driver: async (h, observe) => {
        const styles = createTextStyle({
          fontSize: h.size,
          lineHeight: h.leading,
          profile: { ...h.profile },
          font: hasExactFace(h.fontId, h.variant)
            ? outlineAnchor(h.fontId, h.variant)
            : undefined,
        })
        styles[`padding-block-end`] = `0px`
        observe(`layout`, {
          ok: true,
          layout: await renderStyle(h, styles, true),
        })
      },
    },
  ],
})
oracleProperty({
  id: `text-valid-return`,
  owns: [`src/typography/text-style.ts#createTextStyle`],
  law: {
    statement: `For every valid text-style input, style generation returns a structured result without throwing.`,
    authority,
    limits,
  },
  histories,
  model: () => undefined,
  reached,
  driver: driver(false),
  check: (_h, trace) => {
    const actual = outcome(trace)
    return actual?.ok
      ? pass
      : violation(`layout`, `valid style did not return`, `valid return`)
  },
  calibrations: [
    {
      name: `throws on a valid style`,
      law: `valid return`,
      history: { constructed: `normalization witness` },
      corrupt: (trace) =>
        trace.map((item) => ({
          ...item,
          value: { ok: false, error: `mutant` },
        })),
    },
  ],
})
