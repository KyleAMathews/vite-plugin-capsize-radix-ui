/**
 * This receiver owns configured leading and exterior reserve geometry for plain
 * native Radix Heading and Text after each retained responsive size change.
 * It calls the public Typography Radix adapter with actual SSR components.
 *
 * ```tsx
 * <Heading size={{initial:"6",xs:"3"}}>three lines</Heading> // → 17.6px advance at xs
 * <Text as="p" size={{initial:"6",xs:"3"}}>three lines</Text> // → 23.2px advance at xs
 * <Text as="span" size={{initial:"6",xs:"3"}} /> // → no block protection padding
 * ```
 * Adopted user leading and profile laws require a reference-size period,
 * independent of normalized face and profile. Heading selects header leading;
 * Text selects body leading. Block profiles reserve first/last exterior bounds,
 * and flow geometry consumes those reserves while keeping authored spacing.
 * The model uses authored sizes, ratios, and Inter cap1490/2048, never product
 * declarations. Two schedules cover every size and all five native prefixes,
 * including returns. Three baseline markers distinguish declared and actual
 * periods. Explicit37px remains analytic; independent unmarked same-face
 * native text corroborates that advance. Zero markers alter extreme negative
 * descent, so explicit histories use text bounds plus actual canvas ascent.
 * Inline Text must not gain block padding. Explicit37px leading and
 * codeblock19px/27px remain authored; Heading+Em retains native Heading priority.
 * Inherited Strong/Quote retain leaf computed leading as regression controls;
 * their multiline periods are unclaimed. This does not
 * decide HELP-009. Exact loaded faces, two profiles and Chromium are the finite
 * receiving domain. Other hosts, fallbacks, and arbitrary CSS retain their
 * separate obligations.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  histories,
  widths,
  label,
} from "./native-role-responsive-layout-histories.mjs"
import { receive } from "./native-role-responsive-layout-driver.mjs"
const authority = `Kyle Mathews adopted reference-size user leading, first/last profile reserves, authored surrounding spacing; geometry.oracle.test.ts and reference-composition.oracle.test.ts. Parent requested missing responsive own-size Heading/Text observations, 2026-11-26.`
const observed = (trace) =>
  trace.find((o) => o.checkpoint === `rendered`)?.value
const model = (h) =>
  widths.map((width) => {
    let size = h.size.initial
    for (const [prefix, cut] of [
      [`xs`, 520],
      [`sm`, 768],
      [`md`, 1024],
      [`lg`, 1280],
      [`xl`, 1640],
    ])
      if (width >= cut) size = h.size[prefix]
    const R =
        16 *
        2 ** [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2][Number(size) - 1],
      cap = (R * 1490) / 2048,
      heading = [`heading`, `heading-em`, `strong`, `quote`].includes(h.kind),
      leading =
        h.kind === `explicit`
          ? 37
          : h.kind === `codeblock`
            ? 27
            : R * (heading ? 1.1 : 1.45),
      profile = h.deeper
        ? { above: 1.5, below: 0.5, bleed: 2 }
        : { above: 1, below: 0, bleed: 0 }
    return {
      leading,
      cap,
      above: cap * profile.above + profile.bleed,
      below: cap * profile.below + profile.bleed,
    }
  })
const shared = {
  histories: {
    enumerated: histories,
    states: [
      `threshold-returns`,
      `inline`,
      `block`,
      `explicit`,
      `codeblock`,
      `overlap`,
      `inherited`,
    ],
  },
  label,
  model,
  driver: async (h, observe) => observe(`rendered`, await receive(h)),
  reached: (h) => [
    `threshold-returns`,
    h.kind === `span`
      ? `inline`
      : h.kind === `explicit`
        ? `explicit`
        : h.kind === `codeblock`
          ? `codeblock`
          : h.kind === `heading-em`
            ? `overlap`
            : [`strong`, `quote`].includes(h.kind)
              ? `inherited`
              : `block`,
  ],
  owns: [`src/typography/native-control-source.ts#radixButtonSourceQueries`],
}
const near = (a, b, key) =>
  Number.isFinite(a) && Math.abs(a - b) <= 0.12
    ? undefined
    : violation(`rendered`, `${key}: ${a} versus ${b}`, key, {
        actual: a,
        expected: b,
      })
function usable(trace) {
  const r = observed(trace)
  if (!r || r.errors.length || r.frames.length !== widths.length)
    throw Error(`setup: ` + JSON.stringify(r?.errors))
  if (!r.frames.every((f) => f.sameNode && f.sameStyles))
    throw Error(`retained premise`)
  return r
}
for (const kind of [`leading`, `reserve`, `spacing`])
  oracleProperty({
    ...shared,
    id: `responsive-role-${kind}`,
    law: {
      statement:
        kind === `leading`
          ? `Configured own-size role leading is reference size times authored heading/body ratio, with explicit leading and codeblock contexts preserved.`
          : kind === `reserve`
            ? `Block first/last exterior profile reserves follow the current responsive reference cap, while inline Text gains no block padding.`
            : `Block flow retains authored surrounding spacing and current reference line geometry.`,
      authority,
      limits: `Exact loaded Radix SSR in Chromium; two profiles, all9 size tokens, all5 prefixes and returns. HELP-009 remains open.`,
    },
    check: (h, trace, m) => {
      const r = usable(trace)
      for (const [i, f] of r.frames.entries()) {
        const p = m[i]
        if (kind === `leading`) {
          if ([`strong`, `quote`].includes(h.kind)) {
            const leafExpected =
              h.kind === `strong` ? p.leading : 1.25 * f.leafFontSize
            const issue = near(
              f.leafLineHeight,
              leafExpected,
              `inherited leading`
            )
            if (issue) return issue
          } else {
            const issue = near(f.lineHeight, p.leading, `configured leading`)
            if (issue) return issue
            for (const [j, period] of f.periods.entries()) {
              const issue =
                near(period, p.leading, `baseline period`) ??
                (h.kind === `explicit`
                  ? near(
                      f.nativePeriods[j],
                      37,
                      `native override corroboration`
                    )
                  : undefined)
              if (issue) return issue
            }
            if (
              h.kind === `explicit` &&
              f.nativeMarkedPeriods.every(
                (period) => Math.abs(period - 37) <= 0.12
              )
            ) {
              for (const delta of f.nativeBaselineDeltas) {
                const issue = near(delta, 0, `baseline sensor corroboration`)
                if (issue) return issue
              }
            }
          }
        } else if (kind === `reserve`) {
          if (h.kind === `span`) {
            const issue =
              near(f.paddingStart, 0, `inline padding`) ??
              near(f.paddingEnd, 0, `inline padding`)
            if (issue) return issue
          } else if (![`codeblock`, `strong`, `quote`].includes(h.kind)) {
            const issue =
              near(f.above, p.above, `first reserve`) ??
              near(f.below, p.below, `last reserve`) ??
              near(
                f.height,
                p.above + 2 * p.leading + p.below,
                `block envelope`
              )
            if (issue) return issue
          }
        } else if (
          ![`span`, `codeblock`, `explicit`, `strong`, `quote`].includes(h.kind)
        ) {
          const issue =
            near(
              f.firstFromFlow,
              16 + (p.leading + p.cap) / 2,
              `authored first baseline`
            ) ??
            near(
              f.flowHeight,
              16 + 3 * p.leading + 24,
              `authored exterior spacing`
            )
          if (issue) return issue
        }
      }
      return pass
    },
    calibrations: [
      {
        name: `wrong ${kind}`,
        law:
          kind === `leading`
            ? `configured leading`
            : kind === `reserve`
              ? `first reserve`
              : `authored first baseline`,
        history: { enumerated: 0 },
        corrupt: (trace) =>
          trace.map((o) =>
            o.checkpoint !== `rendered`
              ? o
              : {
                  ...o,
                  value: {
                    ...o.value,
                    frames: o.value.frames.map((f, i) =>
                      i
                        ? f
                        : {
                            ...f,
                            [kind === `leading`
                              ? `lineHeight`
                              : kind === `reserve`
                                ? `above`
                                : `firstFromFlow`]: 999,
                          }
                    ),
                  },
                }
          ),
      },
    ],
  })
