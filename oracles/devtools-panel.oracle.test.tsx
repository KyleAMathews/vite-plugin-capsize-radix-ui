/**
 * The reusable editor describes the host-supplied values and changes only
 * typography settings. Default-leading labels must describe their value;
 * reference-dependent transitions wait for compiled geometry. Reset is a
 * typography action even when the host mounts the panel inside a form.
 *
 * ```tsx
 * <TypographyDevtools defaultValue={leading1_3} value={leading1_3} /> // → default label names1.3
 * <TypographyDevtools ready theme={undefined} ...props /> // → measured-to-custom controls disabled
 * <form><TypographyDevtools ...props /></form> // → Reset does not submit the form
 * ```
 * Copying the demo's constant1.1 label into a reusable control misstates a
 * host default of1.3. Readiness without a theme cannot supply the measured
 * ratio; a zero placeholder must not become a caller's chosen line height.
 * For every supplied snapshot, default labels describe its default and
 * reference-dependent choices are disabled without usable geometry; panel
 * actions change settings without submitting the containing form.
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/23: reusable live
 * controls retain explicit settings and use the same typography model.
 *
 * The independent model reads authored leading and whether the host supplied
 * geometry. The driver renders the real public component with React DOM
 * server; it observes selected text, action type and disabled attributes.
 * Real React/Radix browser interaction is retained in the receiving evidence.
 * This bounded markup boundary does not prove event delivery, pixel geometry,
 * asynchronous loading, arbitrary CSS isolation or all component rendering.
 */
import { renderToStaticMarkup } from "react-dom/server"
import fc from "fast-check"
import { oracleProperty, differs, pass } from "@tanstack/oracles"
import { TypographyDevtools, type TypographySettings } from "../src/devtools"
import { Typography } from "../src/typography"
const arbitrary = fc.record({
  heading: fc.oneof(
    fc.constant(`normal` as const),
    fc.integer({ min: 80, max: 160 })
  ),
  geometry: fc.boolean(),
  unverified: fc.boolean(),
  ready: fc.boolean(),
})
type History = typeof arbitrary extends fc.Arbitrary<infer H> ? H : never
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    `alternate-default`,
    `normal-default`,
    `missing-theme`,
    `not-ready`,
    `measured`,
    `unverified`,
  ],
  constructed: [
    {
      name: `alternate heading default`,
      enters: [`alternate-default`],
      build: (h: History): History => ({ ...h, heading: 130 }),
    },
    {
      name: `normal heading default`,
      enters: [`normal-default`],
      build: (h: History): History => ({ ...h, heading: `normal` as const }),
    },
    {
      name: `missing compiled geometry`,
      enters: [`missing-theme`],
      build: (h: History): History => ({ ...h, geometry: false, ready: true }),
    },
    {
      name: `pending`,
      enters: [`not-ready`],
      build: (h: History): History => ({ ...h, geometry: true, ready: false }),
    },
    {
      name: `measured`,
      enters: [`measured`],
      build: (h: History): History => ({
        ...h,
        geometry: true,
        ready: true,
        unverified: false,
      }),
    },
    {
      name: `unverified theme`,
      enters: [`unverified`],
      build: (h: History): History => ({
        ...h,
        geometry: true,
        ready: true,
        unverified: true,
      }),
    },
  ],
}
// Authored ratios predict text, and missing geometry cannot support a measured
// transition. HTML's missing button type defaults to submit, so require button.
const model = (h: History) => ({
  defaultLabel:
    h.heading === `normal`
      ? `Match Inter`
      : `Theme default · ${h.heading / 100}×`,
  bodyDisabled: !(h.geometry && h.ready && !h.unverified),
  headingDisabled: !(h.geometry && h.ready && !h.unverified),
  bodyRatio: h.geometry && h.ready && !h.unverified ? `1.45×` : `—`,
  headingRatio:
    h.heading === `normal`
      ? h.geometry && h.ready && !h.unverified
        ? `1.1×`
        : `—`
      : `${h.heading / 100}×`,
  resetType: `button`,
})
// ORC-004: alternate/defaultnormal, geometry and readiness axes reconstruct the
// review witnesses. Range .8–1.6 includes1.1 and1.3; negative leading is excluded
// by the integer grammar. No new sizing formula or lifecycle rule is modeled.
const reached = (h: History) => [
  ...(h.heading === 130 ? [`alternate-default`] : []),
  ...(h.heading === `normal` ? [`normal-default`] : []),
  ...(!h.geometry && h.ready ? [`missing-theme`] : []),
  ...(!h.ready ? [`not-ready`] : []),
  ...(h.geometry && h.ready && !h.unverified ? [`measured`] : []),
  ...(h.geometry && h.ready && h.unverified ? [`unverified`] : []),
]
const driver = (
  h: History,
  observe: (checkpoint: string, value: unknown) => void
) => {
  const preset = { id: `a`, title: `Theme`, body: `Inter`, heading: `Inter` }
  const value: TypographySettings = {
    preset,
    body: `Inter`,
    heading: `Inter`,
    size: 16,
    ratio: 2,
    leading: `normal`,
    headingLeading: h.heading === `normal` ? `normal` : h.heading / 100,
    profile: `regular`,
    coverage: `basic-latin`,
    customSamples: ``,
  }
  try {
    const theme = h.geometry
      ? new Typography(
          h.unverified
            ? { baseLineHeight: `normal`, headerLineHeight: `normal` }
            : { baseLineHeight: 1.45, headerLineHeight: 1.1 },
          h.unverified
            ? {
                reference: {
                  family: `Inter`,
                  context: `explicit incomplete snapshot`,
                  lineHeights: {},
                },
              }
            : undefined
        )
      : undefined
    const html = renderToStaticMarkup(
      <form>
        <TypographyDevtools
          value={value}
          defaultValue={value}
          onChange={() => {}}
          presets={[preset]}
          fonts={[`Inter`]}
          theme={theme}
          ready={h.ready}
          idPrefix="test-"
        />
      </form>
    )
    const trigger = (id: string) =>
      html.match(
        new RegExp(`<button[^>]*id="test-${id}"[^>]*>[\\s\\S]*?</button>`)
      )?.[0] ?? ``
    const ratioText = (id: string) =>
      (
        html.match(
          new RegExp(`<output for="test-${id}">([\\s\\S]*?)</output>`)
        )?.[1] ?? ``
      ).replace(/<[^>]*>/g, ``)
    const heading = trigger(`heading-leading`)
    const text = heading.replace(/<[^>]*>/g, ``).replaceAll(`&amp;`, `&`)
    const reset = html.match(/<button[^>]*>Reset<\/button>/)?.[0] ?? ``
    observe(`rendered`, {
      defaultLabel: text,
      bodyDisabled: trigger(`body-leading`).includes(`disabled=""`),
      headingDisabled: heading.includes(`disabled=""`),
      bodyRatio: ratioText(`body-leading-ratio`),
      headingRatio: ratioText(`heading-leading-ratio`),
      resetType: reset.match(/type="([^"]+)"/)?.[1] ?? `submit`,
    })
  } catch (error) {
    observe(`rendered`, { error: String(error) })
  }
}

const fields = {
  defaults: [`defaultLabel`],
  reference: [`bodyDisabled`, `headingDisabled`, `bodyRatio`, `headingRatio`],
  reset: [`resetType`],
} as const
const statements = {
  defaults: `For every supplied snapshot, the selected default label describes its authored default.`,
  reference: `For every supplied snapshot, measured choices are disabled and measured outputs unavailable until usable compiled geometry is ready.`,
  reset: `For every supplied snapshot, Reset is a non-submitting button within the host form.`,
}
for (const law of [`defaults`, `reference`, `reset`] as const)
  oracleProperty({
    id: `devtools-panel-${law}`,
    owns: [`src/devtools/panel.tsx#TypographyDevtools`],
    law: {
      statement: statements[law],
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/23: reusable live typography controls, explicit settings and common model.`,
      limits: `SSR selected markup boundary; heading ratios .8–1.6 in .01 increments or normal, supplied/omitted/unverified theme and readiness. Browser event/geometry evidence is separate; selected faults only, not full panel mutation coverage.`,
    },
    histories,
    model,
    reached,
    driver,
    check: (_h, trace, expected) => {
      const value = trace[0]?.value as Record<string, unknown> | undefined
      const actual = Object.fromEntries(
        fields[law].map((field) => [field, value?.[field]])
      )
      const owed = Object.fromEntries(
        fields[law].map((field) => [field, expected[field]])
      )
      return differs(`rendered`, law, actual, owed) ?? pass
    },
    calibrations: [
      {
        name: `wrong ${law}`,
        law,
        history: {
          constructed:
            law === `defaults`
              ? `alternate heading default`
              : law === `reference`
                ? `missing compiled geometry`
                : `measured`,
        },
        corrupt: (trace) =>
          trace.map((entry) => ({
            ...entry,
            value: {
              ...(entry.value as object),
              ...(law === `defaults`
                ? { defaultLabel: `Theme default · 1.1×` }
                : law === `reference`
                  ? { bodyDisabled: false }
                  : { resetType: `submit` }),
            },
          })),
      },
    ],
  })
