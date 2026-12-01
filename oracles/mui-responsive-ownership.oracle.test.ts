/**
 * This oracle owns native control contrast and authored role leading/color after
 * createMuiThemeOptions reaches a responsive boundary or a recipe update. It
 * checks real MUI controls against independent native MUI and authored roles
 * against input colors and reference-size leading.
 *
 * ```tsx
 * <Button variant="outlined" color="secondary" /> // → native secondary contrast at 640px
 * <InputLabel /> // → native label leading at 640px
 * <Typography variant="body1" /> // → authored body color and leading at 640px
 * ```
 * Why does a responsive outlined button lose its palette color when its size
 * changes? Native components spread typography roles before native color and
 * leading declarations, while nested media copies can serialize afterward.
 * The role request is typography; native contrast is decoration.
 *
 * For every supported control, native colors and decoration remain the host's
 * choices at every breakpoint and retained-node update. For every authored
 * body/header role, responsive color and reference-size leading remain the
 * authored request; InputBase explicitly receives body leading and InputLabel
 * retains native leading (component-integration-grammar.md, lines45–78).
 *
 * The model reads recipe inputs, never output CSS. Native MUI under a separate
 * ThemeProvider supplies the independent contrast reference, including both
 * palette modes, button variants and size props. Every history visits both
 * sides and the exact two boundaries, returns, and revisits after two recipe
 * updates. Options-only histories exercise complete native role packets;
 * mounted histories also exercise semantic roles. Same-element sx remains an
 * explicit request. Fixture-controlled source packets and input CSSOM remain
 * stable during a pure resize. Generated native CSSOM and element identities
 * are diagnostics, not product representation requirements. These finite
 * exact-font Chromium histories do not claim
 * arbitrary CSS, mixed-inline rounding, or external component libraries.
 */
import {
  oracleProperty,
  pass,
  violation as reportViolation,
  type Observation,
} from "@tanstack/oracles"
import {
  histories,
  label,
  recipe,
  widths,
} from "./mui-responsive-ownership-plan"
import { receive } from "./mui-responsive-ownership-driver"
function violation(
  checkpoint: string,
  message: string,
  law: string,
  details?: unknown
) {
  return reportViolation(
    checkpoint,
    message,
    law,
    details === undefined
      ? undefined
      : { actual: details, expected: `adopted contract` }
  )
}
type Text = {
  color: string
  leading: number
  size: number
  family: string
  background: string
  casing: string
  spacing: string
}
type Frame = {
  width: number
  revision: number
  sameNode: boolean
  inputs: {
    stable: boolean
    previous: string
    current: string
    sheets: unknown[]
  }
  cssom: { digest: string; sheets: unknown[] }
  edges: Record<string, { actual: string; reference: string }>
  actual: Record<string, Text>
  native: Record<string, Text>
  roles: Record<string, Text>
}
type Result = { errors: string[]; frames: Frame[]; stage: string }
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(`, `)})`
const near = (a: number, b: number) =>
  Number.isFinite(a) && Math.abs(a - b) < 0.03
for (const law of [`native`, `authored`] as const)
  oracleProperty({
    id: `mui-responsive-${law}-ownership`,
    // Generated and determinism tests take about 2 minutes on a loaded
    // 8-vCPU Linux host; the default 120s budget is too tight there.
    timeout: 300000,
    owns: [`src/typography/mui.ts#createMuiThemeOptions`],
    law: {
      statement:
        law === `native`
          ? `For every native control at responsive breakpoints and recipe updates, host contrast and decoration remain native, InputLabel retains native leading, and InputBase receives authored body leading.`
          : `For every semantic or native Typography body/header role at responsive breakpoints and recipe updates, authored color and reference-size leading apply and same-element sx requests retain priority.`,
      authority: `docs/component-integration-grammar.md lines45–78; docs/responsive-recipes.md; existing native-sx laws.`,
      limits: `Exact font inputs, Chromium, two boundaries, both palette modes, three Button variants/sizes, InputBase/TextField/InputLabel, options-only and mounted CSS.`,
    },
    histories: {
      enumerated: histories,
      states: [
        `options`,
        `mounted`,
        `inherit`,
        `changing`,
        `light`,
        `dark`,
        `threshold-returns`,
        `recipe-updates`,
      ],
    },
    label,
    reached: (h) => [
      h.mounted ? `mounted` : `options`,
      h.changing ? `changing` : `inherit`,
      h.dark ? `dark` : `light`,
      `threshold-returns`,
      `recipe-updates`,
    ],
    // Each expectation is an authored scalar input at the active breakpoint.
    model: (h) =>
      [0, 1, 0].flatMap((revision) =>
        widths.map((width) => {
          const base = recipe(h.changing, revision)
          const active = {
            ...base,
            ...base.responsive.breakpoints
              .filter((b) => width >= b.minWidth)
              .at(-1)?.options,
          }
          return {
            body:
              Number.parseFloat(active.baseFontSize) * active.baseLineHeight,
            header:
              Number.parseFloat(active.baseFontSize) *
              2 *
              active.headerLineHeight,
            dialog:
              Number.parseFloat(active.baseFontSize) *
              2 ** -0.25 *
              active.headerLineHeight,
            bodyColor:
              active.bodyColor === `inherit`
                ? `rgb(9, 17, 25)`
                : rgb(active.bodyColor),
            headerColor:
              active.headerColor === `inherit`
                ? `rgb(9, 17, 25)`
                : rgb(active.headerColor),
          }
        })
      ),
    driver: async (h, observe) => observe(`rendered`, await receive(h)),
    check: (h, trace, model) => {
      const result = trace.find((o) => o.checkpoint === `rendered`)?.value as
        | Result
        | undefined
      if (
        !result ||
        result.errors.length ||
        result.frames.length !== model.length
      )
        throw Error(`setup/render failure: ${JSON.stringify(result?.errors)}`)
      for (const [i, f] of result.frames.entries()) {
        // A changed fixture input invalidates the receiving experiment. This
        // guard judges the fixture premise, not product CSS serialization or
        // native style/element identity; generated CSSOM is diagnostic only.
        if (!f.inputs.stable)
          return violation(
            `rendered`,
            `fixture input changed during pure resize`,
            `fixture input stability`,
            f.inputs
          )
        if (law === `native`) {
          for (const [name, actual] of Object.entries(f.actual)) {
            const native = f.native[name]
            for (const key of [`color`, `background`, `casing`] as const)
              if (actual[key] !== native[key])
                return violation(
                  `rendered`,
                  `${name} ${key} at ${f.width}: ${actual[key]} versus native ${native[key]}`,
                  `native contrast`,
                  { i, name, key, actual, native }
                )
            if (
              (name === `label` || name.startsWith(`field-LABEL`)) &&
              !near(actual.leading / actual.size, native.leading / native.size)
            )
              return violation(
                `rendered`,
                `native label leading`,
                `native leading`,
                { i, name, actual, native }
              )
          }
          if (
            f.roles[`color-prop`].color !==
            f.native[`button-text-secondary-medium`].color
          )
            return violation(
              `rendered`,
              `Typography color prop`,
              `native contrast`,
              {
                i,
                actual: f.roles[`color-prop`].color,
                expected: f.native[`button-text-secondary-medium`].color,
              }
            )
          if (!near(f.actual.input.leading, model[i].body))
            return violation(
              `rendered`,
              `InputBase body leading`,
              `body leading`,
              { i, actual: f.actual.input.leading, expected: model[i].body }
            )
        } else {
          for (const role of [
            `body`,
            `header`,
            `box`,
            `dialog`,
            ...(h.mounted ? [`semantic-body`, `semantic-header`] : []),
          ]) {
            const heading = role.endsWith(`header`) || role === `dialog`,
              actual = f.roles[role],
              expected = model[i]
            if (
              actual.color !==
                (heading ? expected.headerColor : expected.bodyColor) ||
              !near(
                actual.leading,
                role === `dialog`
                  ? expected.dialog
                  : heading
                    ? expected.header
                    : expected.body
              )
            )
              return violation(
                `rendered`,
                `${role} authored typography at ${f.width}`,
                `authored typography`,
                { i, actual, expected }
              )
          }
          const edgeNames =
            h.mounted && h.changing && !h.dark
              ? [`inherit`, `initial`, `unset`, `variable`, `mixed`]
              : []
          if (
            JSON.stringify(Object.keys(f.edges).sort()) !==
            JSON.stringify([...edgeNames].sort())
          )
            return violation(
              `rendered`,
              `nested color observations`,
              `authored typography`,
              { i, actual: Object.keys(f.edges), expected: edgeNames }
            )
          for (const name of edgeNames) {
            const edge = f.edges[name]
            if (edge.actual !== edge.reference)
              return violation(
                `rendered`,
                `nested ${name} color at ${f.width}`,
                `authored typography`,
                { i, actual: edge.actual, expected: edge.reference }
              )
          }
          if (
            f.roles.sx.color !== `rgb(101, 22, 44)` ||
            !near(f.roles.sx.leading, 37) ||
            !near(f.roles.sx.size, 19)
          )
            return violation(`rendered`, `same-element sx`, `same-element sx`, {
              i,
              actual: f.roles.sx,
            })
        }
      }
      return pass
    },
    calibrations:
      law === `native`
        ? [
            {
              name: `changed fixture input receipt`,
              law: `fixture input stability`,
              history: { enumerated: 0 },
              corrupt: (trace) =>
                corruptFrame(trace, (f) => ({
                  ...f,
                  inputs: {
                    ...f.inputs,
                    stable: false,
                    current: `inserted-rule`,
                  },
                })),
            },
            {
              name: `wrong native ownership`,
              law: `native contrast`,
              history: { enumerated: 0 },
              corrupt: (trace) =>
                corruptFrame(trace, (f) => ({
                  ...f,
                  actual: {
                    ...f.actual,
                    input: { ...f.actual.input, color: `rgb(255, 0, 0)` },
                  },
                })),
            },
            {
              name: `wrong Typography color prop`,
              law: `native contrast`,
              history: { enumerated: 0 },
              corrupt: (trace) =>
                corruptFrame(trace, (f) => ({
                  ...f,
                  roles: {
                    ...f.roles,
                    [`color-prop`]: {
                      ...f.roles[`color-prop`],
                      color: `rgb(255, 0, 0)`,
                    },
                  },
                })),
            },
          ]
        : [
            {
              name: `wrong authored ownership`,
              law: `authored typography`,
              history: { enumerated: 0 },
              corrupt: (trace) =>
                corruptFrame(trace, (f) => ({
                  ...f,
                  roles: {
                    ...f.roles,
                    body: { ...f.roles.body, leading: 999 },
                  },
                })),
            },
            ...([`dialog`, `box`] as const).flatMap((role) =>
              ([`color`, `leading`] as const).map((field) => ({
                name: `wrong ${role} ${field}`,
                law: `authored typography`,
                history: { enumerated: 0 },
                corrupt: (trace: readonly Observation[]) =>
                  corruptFrame(trace, (f) => ({
                    ...f,
                    roles: {
                      ...f.roles,
                      [role]: {
                        ...f.roles[role],
                        [field]: field === `color` ? `rgb(255, 0, 0)` : 999,
                      },
                    },
                  })),
              }))
            ),
            ...[`inherit`, `initial`, `unset`, `variable`, `mixed`].map(
              (name) => ({
                name: `wrong nested ${name} color`,
                law: `authored typography`,
                history: { enumerated: 6 },
                corrupt: (trace: readonly Observation[]) =>
                  corruptFrame(trace, (f) => ({
                    ...f,
                    edges: {
                      ...f.edges,
                      [name]: { ...f.edges[name], actual: `rgb(255, 0, 0)` },
                    },
                  })),
              })
            ),
          ],
  })
function corruptFrame(
  trace: readonly Observation[],
  mutate: (frame: Frame) => Frame
) {
  return trace.map((o) =>
    o.checkpoint !== `rendered`
      ? o
      : {
          ...o,
          value: {
            ...(o.value as Result),
            frames: (o.value as Result).frames.map((f, i) =>
              i ? f : mutate(f)
            ),
          },
        }
  )
}
