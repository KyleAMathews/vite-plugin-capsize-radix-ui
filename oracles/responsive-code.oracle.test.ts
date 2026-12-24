// oracle-browsers: chromium

/**
 * Measured native code keeps its automatic lowercase relationship and authored
 * line height through cumulative viewport and named-container recipes. This
 * strengthens createMuiThemeOptions' existing code and responsive guarantees,
 * checked after each retained-SSR resize, and owns native role pruning.
 *
 * ```ts
 * createMuiThemeOptions(responsiveTheme)
 * // → inline code follows the active source role, including nested reductions
 * // → lines retain the active role's authored line height after query changes
 * ```
 * A query may change a source without changing a relative-code expression.
 * Keeping that expression in the base rule is valid when it still computes on
 * its original element. Declaration presence, query copies, private names and
 * serialization order therefore cannot decide the verdict.
 *
 * For every exactly measured source/code role in this finite receiver, code
 * keeps 92% of source lowercase height, adjusts once through nesting and applies
 * each authored sub/sup reduction once. For every active source role, identical
 * mixed source/code lines retain its authored reference line distance.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21: automatic code uses
 * outline-derived lowercase height followed by .92, with authored leading and
 * nesting preserved. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24:
 * cumulative SSR viewport/container recipes apply identically across hosts.
 *
 * The independent power-form model folds input patches, reads exact outline and
 * advance inputs, and predicts original-size shaped Agypqj widths. Its initial Chromium allowance combines
 * hundredth-pixel font-size flooring, 1/64px advance quantization and bounded f32
 * propagation; it does not reuse a single-glyph tolerance. Sixteen
 * histories cross two query axes, code fonts, source-family orders and depths.
 * Ten widths distinguish inclusive thresholds, cumulative patches and returns;
 * body1/h1 targets cover real400/700italic/normal and ten source/reduction paths.
 * Real MUI options and all CSS are mounted once; retained DOM identity is
 * verified at each resize. Font bytes/descriptors and supplied CSS are verified
 * before observation. The authored specimen uses normal untracked shaping.
 * Acquisition/host/sensor errors remain receiving errors, never font-law kills.
 *
 * This is complete enumeration of these finite cases, not arbitrary typography,
 * generated recipe schedules, paint, clipping, loading, cross-OS or missing-face
 * evidence. Emphasis precedes the first code boundary in these paths; other
 * orderings remain in the scalar code owner. Other roles, weights, native code
 * roots and the rejected prototype's sx/custom-root witnesses remain separate.
 */
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { histories, model, widths, type History } from "./responsive-code-model"
import {
  receiveResponsiveCode,
  closeResponsiveCodeReceiver,
  type Outcome,
} from "./responsive-code-receiver"
afterAll(closeResponsiveCodeReceiver)
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21: automatic inline code follows actual lowercase height at .92, nesting adjusts once, physical sub/sup reductions and authored leading remain. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-24: cumulative SSR viewport/named-container recipes and general native integration laws apply identically across hosts.`
const states = [
  `viewport`,
  `container`,
  `source-order-forward`,
  `source-order-reverse`,
  `source-code-pro`,
  `space-mono`,
  `depth-1`,
  `depth-3`,
  `inclusive-first`,
  `cumulative-second`,
  `return`,
  `body-heading`,
  `real-italic`,
  `nested-code`,
  `sub-sup`,
]
const reached = (h: History, trace: readonly Observation[]) => {
  const result = trace.find((o) => o.checkpoint === `resized`)?.value as
    | Outcome
    | undefined
  if (result?.kind !== `received` || result.frames.length !== widths.length)
    return []
  const frames = result.frames
  const samples = frames.flatMap((f) => f.samples)
  return [
    h.axis,
    h.reverse ? `source-order-reverse` : `source-order-forward`,
    h.code,
    `depth-${h.depth}`,
    ...(frames.some((f) => f.width === 600) ? [`inclusive-first`] : []),
    ...(frames.some((f) => f.width === 900) ? [`cumulative-second`] : []),
    ...(frames[0].width === 599 && frames[frames.length - 1].width === 599
      ? [`return`]
      : []),
    ...(samples.some((s) => s.sourceRole === `body`) &&
    samples.some((s) => s.sourceRole === `heading`)
      ? [`body-heading`]
      : []),
    ...(samples.some((s) => s.style === `italic` && s.path.includes(`em`))
      ? [`real-italic`]
      : []),
    ...(samples.some((s) => s.path.filter((tag) => tag === `code`).length === 2)
      ? [`nested-code`]
      : []),
    ...(samples.some((s) => s.path.includes(`sub`)) &&
    samples.some((s) => s.path.includes(`sup`))
      ? [`sub-sup`]
      : []),
  ]
}
const outcome = (trace: readonly Observation[]) =>
  trace.find((o) => o.checkpoint === `resized`)?.value as Outcome | undefined
const corrupt =
  (field: `advance` | `line`) => (trace: readonly Observation[]) =>
    trace.map((o) => {
      const value = o.value as Outcome
      if (value.kind !== `received`) return o
      return {
        ...o,
        value: {
          ...value,
          frames: value.frames.map((frame, i) =>
            i
              ? frame
              : {
                  ...frame,
                  ...(field === `advance`
                    ? {
                        samples: frame.samples.map((sample, j) =>
                          j
                            ? sample
                            : { ...sample, advance: sample.advance + 10 }
                        ),
                      }
                    : {
                        lines: frame.lines.map((line, j) =>
                          j ? line : { ...line, distance: line.distance + 10 }
                        ),
                      }),
                }
          ),
        },
      }
    })
for (const law of [
  `responsive code sizing`,
  `responsive code leading`,
] as const)
  oracleProperty({
    id: law.replaceAll(` `, `-`),
    owns: [
      `src/typography/mui-role-invariants.ts#createMuiRolePruner`,
      `src/typography/mui.ts#createMuiThemeOptions`,
      `src/typography/code-styles.ts#createCodeStyles`,
      `src/typography/code-styles.ts#codeSourceStyle`,
      `src/typography/code-styles.ts#codeSubRatios`,
      `src/typography/prose-styles.ts#createProseStyles`,
      `src/typography/responsive.ts#responsiveQuery`,
    ],
    law: {
      statement:
        law === `responsive code sizing`
          ? `For every exactly measured native source role in the finite responsive domain, inline code keeps its .92 lowercase relationship once through nesting and reductions at each active recipe.`
          : `For every native source role in the finite responsive domain, mixed source/code lines preserve the active recipe's authored reference line height.`,
      authority,
      limits: `Chromium retained SSR;16enumerated inputs, ten fixed widths, body1/h1, two source families and two code fonts, exact400/700normal/italic, depths1/3, source emphasis before first code. No arbitrary schedules, paint/clipping, partial evidence, loading or OS claim.`,
    },
    histories: { enumerated: histories, states },
    label: (h) =>
      `${h.axis}/${h.code}/${h.reverse ? `reverse` : `forward`}/${h.depth}`,
    model,
    reached,
    driver: async (h, observe) => {
      observe(`resized`, await receiveResponsiveCode(h))
    },
    check: (_h, trace, expected) => {
      const result = outcome(trace),
        fail = (message: string) => violation(`resized`, message, law)
      if (result?.kind !== `received`)
        return fail(
          `Native responsive code did not return: ` + JSON.stringify(result)
        )
      if (result.frames.length !== expected.length)
        return fail(`Missing resize checkpoint`)
      for (const [i, frame] of result.frames.entries()) {
        const selected = expected[i]
        if (frame.width !== selected.width)
          return fail(`Wrong resize checkpoint`)
        if (law === `responsive code sizing`) {
          for (const source of selected.sources) {
            const observed = frame.sources.find((s) => s.role === source.role)
            if (
              !observed ||
              observed.family !== source.family ||
              observed.weight !== source.weight
            )
              return fail(`Wrong active native source ${i}/${source.role}`)
          }
          if (frame.samples.length !== selected.samples.length)
            return fail(`Missing code sample`)
          for (const target of selected.samples) {
            const sample = frame.samples.find((s) => s.id === target.id)
            if (
              !sample ||
              sample.family !== target.family ||
              sample.weight !== target.weight ||
              sample.style !== target.style
            )
              return fail(`Wrong exact code source ${i}/${target.id}`)
            if (
              sample.tracking !== `normal` ||
              sample.kerning !== `normal` ||
              sample.features !== `normal` ||
              sample.variations !== `normal` ||
              sample.ligatures !== `normal` ||
              ![`normal`, `0px`].includes(sample.wordSpacing) ||
              ![`normal`, `100%`].includes(sample.stretch) ||
              sample.optical !== `none` ||
              sample.rendering !== `auto` ||
              sample.transform !== `none`
            )
              throw Error(`Responsive code shaping premise changed`)
            if (
              !Number.isFinite(sample.advance) ||
              Math.abs(sample.advance - target.advance) > target.allowance
            )
              return fail(
                `Advance ${i}/${target.id}: ${sample.advance} expected ${target.advance}`
              )
          }
        } else
          for (const role of [`body`, `heading`] as const) {
            const sample = frame.lines.find((l) => l.role === role)
            if (
              !sample ||
              !Number.isFinite(sample.distance) ||
              Math.abs(sample.distance - selected.lines[role]) > 0.12
            )
              return fail(
                `Line height ${i}/${role}: ${sample?.distance} expected ${selected.lines[role]}`
              )
          }
      }
      return pass
    },
    calibrations: [
      {
        name:
          law === `responsive code sizing`
            ? `wrong shaped advance`
            : `wrong mixed line distance`,
        history: { enumerated: 0 },
        corrupt: corrupt(law === `responsive code sizing` ? `advance` : `line`),
        law,
      },
    ],
  })
