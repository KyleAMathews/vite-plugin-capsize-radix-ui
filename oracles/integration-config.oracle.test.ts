/**
 * This oracle checks the public integration handoff before host rendering:
 * native role settings, native spacing scales, portal scope and visible
 * readiness metadata. It owns mui.ts, radix.ts and integration-spacing.ts;
 * integration.oracle.test.ts supplies the real-component receiving witness.
 *
 * ```ts
 * createMuiThemeOptions(theme) // → body1 at the body size; h1 at scale(1)
 * // → spacing2 = one rhythm; Stack uses flex gaps
 * createRadixThemeOptions(theme) // → default root/portal class 'typography'
 * createRadixThemeOptions(unresolved) // → unverified and missing sizes
 * ```
 * Native MUI defaults can conceal a lost setting when it happens to match
 * 400 weight or an Inter-only fixture. Histories independently vary families,
 * weights, colors, sizes, leading, profiles and omitted/explicit options.
 * For every ready theme, the public native role settings preserve reference
 * size, role line height and authored font weights/families. For every native
 * spacing scale, the 16px anchor equals one rhythm times density; omitted
 * density is one and Stack uses gap. For every scope/readiness state, Radix
 * root and portal props carry that scope, MUI portals receive the shared
 * reference variables, and missing normal remains visible in both adapters.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: the adopted role,
 * native spacing, context and readiness integration laws.
 *
 * An independent model reconstructs the nine scale sizes with exp/log and
 * uses the documented role map, not production tokens. It predicts native
 * theme data, not actual ink. Missing, default/explicit settings, nondefault
 * weights/families and fractional density are constructed states; fixed and
 * random campaigns vary finite values around them. The driver calls the
 * public factories directly and records errors. This controlled handoff is
 * paired with the browser oracle; it does not certify CSS cascade by itself.
 * General spacing uses normalized body size independently of leading; list and
 * quote insets use 1.5 body sizes, tables 1 inline and .75 vertically.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23.
 */
import { renderMuiNativeControl } from "./mui-native-construction"
import { prepareMuiCallback } from "./mui-callback-preflight"
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import { literalSize } from "./font-size-grid-model"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createRadixThemeOptions } from "../src/typography/radix"
const arbitrary = fc.record({
  base: fc.double({ min: 12, max: 22, noNaN: true }),
  ratio: fc.double({ min: 1.2, max: 2.5, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 1.9, noNaN: true }),
  heading: fc.double({ min: 0.8, max: 1.6, noNaN: true }),
  density: fc.double({ min: 0.5, max: 1.5, noNaN: true }),
  explicit: fc.boolean(),
  missing: fc.boolean(),
  family: fc.constantFrom(`Inter`, `Work Sans`),
  headingFamily: fc.constantFrom(`Bodoni Moda`, `Inter`),
  weight: fc.constantFrom(400 as const, 700 as const),
  headingWeight: fc.constantFrom(400 as const, 700 as const),
  bold: fc.constantFrom(400 as const, 700 as const),
  above: fc.double({ min: 1, max: 3.5, noNaN: true }),
  below: fc.double({ min: 0, max: 1.2, noNaN: true }),
  bleed: fc.double({ min: 0, max: 4, noNaN: true }),
  bodyColor: fc.constantFrom(
    `rgb(31, 40, 60)`,
    `rgb(80, 20, 40)`,
    `inherit`,
    `var(--app-body-color, rgb(31, 40, 60))`
  ),
  headingColor: fc.constantFrom(`rgb(30, 50, 70)`, `rgb(90, 30, 40)`),
})
type History = typeof arbitrary extends fc.Arbitrary<infer H> ? H : never
function witness(h: History): History {
  return {
    ...h,
    base: 16,
    ratio: 2,
    leading: 1.25,
    heading: 1.1,
    density: 0.7,
    explicit: true,
    missing: false,
    family: `Work Sans`,
    headingFamily: `Bodoni Moda`,
    weight: 700,
    headingWeight: 400,
    bold: 400,
    above: 2.4,
    below: 0.7,
    bleed: 2,
  }
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261121],
  bases: 1,
  states: [
    `explicit`,
    `default`,
    `missing`,
    `mixed`,
    `inherited-color`,
    `variable-color`,
  ],
  constructed: [
    {
      name: `inherited body color`,
      enters: [`inherited-color`],
      build: (h: History): History => ({ ...witness(h), bodyColor: `inherit` }),
    },
    {
      name: `variable body color`,
      enters: [`variable-color`],
      build: (h: History): History => ({
        ...witness(h),
        bodyColor: `var(--app-body-color, rgb(31, 40, 60))`,
      }),
    },
    {
      name: `mixed authored settings`,
      enters: [`explicit`, `mixed`],
      build: witness,
    },
    {
      name: `default integration settings`,
      enters: [`default`],
      build: (h: History): History => ({ ...witness(h), explicit: false }),
    },
    {
      name: `unavailable normal`,
      enters: [`missing`],
      build: (h: History): History => ({ ...witness(h), missing: true }),
    },
  ],
}
const steps = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2]
// A theme's normal evidence covers its nine token sizes, then typography.js's
// h1–h6 sizes, which the default (css) headings use; the request is the
// theme's, whichever adapter reads it. Decision by Kyle Mathews (GitHub
// KyleAMathews), 2026-12-12: the default scale is typography.js's.
const requestSteps = [...steps, 5 / 5, 3 / 5, 2 / 5, 0 / 5, -1 / 5, -1.5 / 5]
const roles = {
  h1: [6, true],
  h2: [5, true],
  h3: [4, true],
  h4: [3, true],
  h5: [2, true],
  h6: [1, true],
  body1: [2, false],
  body2: [1, false],
  subtitle1: [3, false],
  subtitle2: [2, false],
  caption: [0, false],
  button: [2, false],
  overline: [0, false],
} as const
function model(h: History) {
  const size = (step: number) => h.base * Math.exp(step * Math.log(h.ratio))
  const sizes = steps.map(size)
  // Equal steps (5/5 and 1, 0/5 and 0) request one size.
  const requested = requestSteps
    .filter((step, i) => requestSteps.indexOf(step) === i)
    .map(size)
  return {
    sizes,
    requested,
    rhythm: h.base,
    density: h.explicit ? h.density : 1,
    scope: h.explicit ? `integration-scope` : `typography`,
  }
}
interface Outcome {
  ok: boolean
  radix: ReturnType<typeof createRadixThemeOptions>
  mui: ReturnType<typeof createMuiThemeOptions>
}
function outcome(trace: readonly Observation[]) {
  return trace[0]?.value as Outcome | undefined
}
function driver(
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) {
  try {
    const theme = new Typography(
      {
        baseFontSize: `${h.base}px`,
        scaleRatio: h.ratio,
        baseLineHeight: h.missing ? `normal` : h.leading,
        headerLineHeight: h.heading,
        bodyFontFamily: [h.family],
        headerFontFamily: [h.headingFamily],
        bodyWeight: h.weight,
        headerWeight: h.headingWeight,
        boldWeight: h.bold,
        bodyColor: h.bodyColor,
        headerColor: h.headingColor,
        profile: { above: h.above, below: h.below, bleed: h.bleed },
      },
      h.missing
        ? {
            reference: {
              family: `Inter`,
              context: `explicit incomplete snapshot`,
              lineHeights: {},
            },
          }
        : undefined
    )
    observe(`compiled`, {
      ok: true,
      radix: h.explicit
        ? createRadixThemeOptions(theme, {
            className: `integration-scope`,
            density: h.density,
          })
        : createRadixThemeOptions(theme),
      mui: (() => {
        const result = h.explicit
          ? createMuiThemeOptions(theme, { density: h.density })
          : createMuiThemeOptions(theme)
        return result.status === `ready`
          ? {
              ...result,
              nativeControl: renderMuiNativeControl(result.options),
              options: prepareMuiCallback(result.options),
            }
          : result
      })(),
    })
  } catch (error) {
    observe(`compiled`, { ok: false, error })
  }
}
for (const law of [
  `native roles`,
  `native spacing`,
  `context and readiness`,
] as const)
  oracleProperty({
    id: `integration-config-${law.replaceAll(` `, `-`)}`,
    owns: [
      `src/typography/mui.ts`,
      `src/typography/radix.ts`,
      `src/typography/integration-spacing.ts`,
    ],
    law: {
      statement: {
        "native roles": `For every ready theme, public native role settings preserve reference sizing, role leading, authored fonts and weights.`,
        "native spacing": `For every ready theme, native spacing scales from body rhythm with density defaulting to one; MUI Stack uses flex gaps.`,
        "context and readiness": `For every theme, native scopes and portal reference variables preserve the active settings, or expose unavailable normal evidence: the nine token sizes, then typography.js's h1–h6 sizes.`,
      }[law],
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height; list/quote insets use 1.5 rhythms and table padding uses 1 rhythm inline and .75 vertically. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: shared role, native spacing, context and readiness laws. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: the default scale is typography.js's (headings and scale() as typography.js computes them); Radix's token steps apply only with the Radix adapter; each adapter follows its host's scale. Decisions by Kyle Mathews (GitHub KyleAMathews), 2026-12-16 and 2026-12-17: the scope root's line height is the body line over its rendered size, as a unitless ratio.`,
      limits: `Controlled adapter data boundary, base12..22, ratio1.2..2.5, finite leading.8..1.9, density.5..1.5; actual component receiving is checked by integration.oracle.test.ts.`,
    },
    histories,
    model,
    reached: (h: History) => [
      ...(h.bodyColor === `inherit` && !h.missing ? [`inherited-color`] : []),
      ...(h.bodyColor.startsWith(`var(`) && !h.missing
        ? [`variable-color`]
        : []),
      h.explicit ? `explicit` : `default`,
      ...(h.missing ? [`missing`] : []),
      ...(h.family !== h.headingFamily && h.weight !== h.headingWeight
        ? [`mixed`]
        : []),
    ],
    driver,
    check: (h, trace, m) => {
      const o = outcome(trace),
        fail = (why: string) => violation(`compiled`, why, law),
        near = (a: unknown, b: number) =>
          typeof a === `number` &&
          Number.isFinite(a) &&
          Math.abs(a - b) <= 1e-7,
        px = (a: unknown, b: number) =>
          typeof a === `string` && a.endsWith(`px`) && near(parseFloat(a), b)
      if (!o?.ok || !o.radix || !o.mui)
        return fail(`valid integration did not return structured data`)
      if (h.missing) {
        for (const a of [o.radix, o.mui])
          if (
            a.status !== `unverified` ||
            !Array.isArray(a.missingSizes) ||
            a.missingSizes.length !== m.requested.length ||
            a.missingSizes.some((v, j) => !near(v, m.requested[j]))
          )
            return fail(`missing normal evidence differs`)
        return pass
      }
      if (o.radix.status !== `ready` || o.mui.status !== `ready`)
        return fail(`numeric theme was not ready`)
      const options = o.mui.options
      if (!options?.typography || !options?.components)
        return fail(`MUI native settings are missing`)
      if (law === `native roles`) {
        if (
          !near(options.typography.fontSize, literalSize(h.base)) ||
          options.typography.fontFamily !== JSON.stringify(h.family) ||
          options.typography.fontWeightRegular !== h.weight ||
          options.typography.fontWeightBold !== h.bold
        )
          return fail(`MUI native typography defaults differ`)
        for (const [name, [index, heading]] of Object.entries(roles)) {
          const role = options.typography[name as keyof typeof roles]
          if (
            !role ||
            !px(role.fontSize, literalSize(m.sizes[index])) ||
            !px(
              role.lineHeight,
              m.sizes[index] * (heading ? h.heading : h.leading)
            ) ||
            role.fontWeight !== (heading ? h.headingWeight : h.weight) ||
            (heading && role.fontFamily !== JSON.stringify(h.headingFamily))
          )
            return fail(`${name} native role settings differ`)
        }
      } else if (law === `native spacing`) {
        if (
          !near(options.spacing, (m.rhythm * m.density) / 2) ||
          options.components.MuiStack?.defaultProps?.useFlexGap !== true
        )
          return fail(`MUI native spacing or Stack gap differs`)
        const coeff = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4]
        for (let i = 0; i < 9; i++) {
          const match = o.radix.css?.match(
            new RegExp(`--space-${i + 1}: ([^;]+);`)
          )
          if (!match || !px(match[1], coeff[i] * m.rhythm * m.density))
            return fail(`Radix native step${i + 1} differs`)
        }
      } else {
        if (
          o.radix.rootProps?.className !== m.scope ||
          o.radix.portalProps?.className !== m.scope ||
          o.radix.rootProps?.[`data-typography-scope`] !== `` ||
          o.radix.portalProps?.[`data-typography-scope`] !== `` ||
          !o.radix.css?.includes(
            `@scope (.${m.scope}) to ([data-typography-scope]) {`
          ) ||
          !o.radix.css?.includes(`:scope {`)
        )
          return fail(`Radix scope differs`)
        for (const nativeRoot of [
          options.components.MuiDialog?.styleOverrides?.root,
          options.components.MuiMenu?.styleOverrides?.root,
        ]) {
          if (!nativeRoot) return fail(`portal context is missing`)
          const root: Record<string, unknown> = nativeRoot
          if (
            root.fontFamily !== JSON.stringify(h.family) ||
            !px(root.fontSize, literalSize(h.base)) ||
            // The portal root is a scope root: its line height is the
            // unitless ratio over its rendered size (amended: decisions by
            // Kyle Mathews, GitHub KyleAMathews, 2026-12-16 and 2026-12-17).
            !/^-?[\d.]+(e-?\d+)?$/.test(String(root.lineHeight)) ||
            !near(
              Number(root.lineHeight) *
                Number.parseFloat(String(root.fontSize)),
              h.base * h.leading
            ) ||
            typeof root.fontSizeAdjust !== `string` ||
            root[`--type-font-metric`] !== `ex-height` ||
            root.color !== h.bodyColor ||
            !px(root[`--type-rhythm`], m.rhythm) ||
            !near(Number(root[`--type-profile-above`]), h.above) ||
            !near(Number(root[`--type-profile-below`]), h.below) ||
            !px(root[`--type-profile-bleed`], h.bleed)
          )
            return fail(`portal reference context differs`)
          for (let i = 0; i < 9; i++)
            if (
              !px(root[`--type-size-${i + 1}`], literalSize(m.sizes[i])) ||
              !px(
                root[`--type-line-height-${i + 1}`],
                m.sizes[i] * h.leading
              ) ||
              !px(
                root[`--type-heading-line-height-${i + 1}`],
                m.sizes[i] * h.heading
              )
            )
              return fail(`portal scale context differs`)
        }
      }
      return pass
    },
    calibrations: [
      ...(law === `context and readiness`
        ? [
            {
              name: `unavailable evidence omits the heading sizes`,
              law,
              history: { constructed: `unavailable normal` },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  const o = item.value as Outcome
                  if (!o?.ok) return item
                  const cut = <T extends { missingSizes: number[] }>(a: T) => ({
                    ...a,
                    missingSizes: a.missingSizes.slice(0, steps.length),
                  })
                  return {
                    ...item,
                    value: { ...o, radix: cut(o.radix), mui: cut(o.mui) },
                  }
                }),
            },
          ]
        : []),
      {
        name: `corrupt ${law} handoff`,
        law,
        history: { constructed: `mixed authored settings` },
        corrupt: (trace) =>
          trace.map((item) => {
            const o = item.value as Outcome
            if (o.mui.status !== `ready` || o.radix.status !== `ready`)
              return item
            return {
              ...item,
              value: {
                ...o,
                ...(law === `native roles`
                  ? {
                      mui: {
                        ...o.mui,
                        options: {
                          ...o.mui.options,
                          typography: {
                            ...o.mui.options.typography,
                            fontSize: 1,
                          },
                        },
                      },
                    }
                  : law === `native spacing`
                    ? {
                        mui: {
                          ...o.mui,
                          options: { ...o.mui.options, spacing: 1 },
                        },
                      }
                    : {
                        radix: {
                          ...o.radix,
                          portalProps: { className: `lost` },
                        },
                      }),
              },
            }
          }),
      },
    ],
  })
