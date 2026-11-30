/**
 * Prepared input metadata names the ordinary protected resource, not an extra
 * file or stylesheet. Constructor/context/width inspection preserves that exact
 * context, and inconsistent metadata stays unverified without producing CSS.
 *
 * new Typography(options,{fonts,preparedSources:[shared]})
 * // → inputs use shared.family and ordinary resources, without another file
 * new Typography(options,{fonts,preparedSources:[forkedInput]})
 * // → ordinary source retained, input evidence visibly unverified
 *
 * This receives Kyle Mathews (KyleAMathews)'s November29 one-copy requirement
 * through strict source matching and existing context boundaries. A pure model
 * compares supplied slots/resources/measurements and permits only registration-
 * free input views. Twelve finite histories vary valid, absent, unverified,
 * wrong resource/parent/alias/metrics and injected CSS; each visits base, named
 * context and width. This is metadata validation, not loaded ink verification.
 */
import { isDeepStrictEqual } from "node:util"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import type { PreparedFontFamily } from "../src/typography/prepared-font-family"
import type { NativeInputFamily } from "../src/typography/native-input-family"
import { histories as blocks, original } from "./block-font-binding-model"
import { parseTypographyProject } from "../mcp/src/schema"
import {
  inspectTypographyProject,
  previewTypographyProject,
} from "../src/typography/project-inspection"
type Source = Extract<PreparedFontFamily, { status: `ready` }>
type Input = Extract<NativeInputFamily, { status: `ready` }>
function base(): Source {
  const source = structuredClone(blocks[0].sources[0]) as Source
  source.input = {
    status: `ready`,
    sourceFamily: `Body`,
    family: source.family,
    css: ``,
    faces: source.faces.map((f) => ({
      resource: f.resource,
      provenance: { ...f.source, resource: f.resource },
      measurement: { ...f.measurement, family: `Body` },
    })),
  }
  return source
}
const cases: [string, (s: Source) => void][] = [
  [`valid`, () => undefined],
  [
    `missing`,
    (s) => {
      delete s.input
    },
  ],
  [
    `unverified`,
    (s) => {
      s.input = {
        status: `unverified`,
        sourceFamily: `Body`,
        css: ``,
        reason: `Unavailable`,
        requested: [],
      }
    },
  ],
  [
    `forked-file`,
    (s) => {
      ;(s.input as Input).faces[0].resource = `copy`
    },
  ],
  [
    `borrowed-parent`,
    (s) => {
      ;(s.input as Input).faces[0].provenance.resource = `other`
    },
  ],
  [
    `separate-alias`,
    (s) => {
      ;(s.input as Input).family = `ExtraFont`
    },
  ],
  [
    `registration-css`,
    (s) => {
      ;(s.input as Input).css =
        `@font-face{font-family:Extra;src:url(extra.woff2)}`
    },
  ],
  [
    `wrong-owner`,
    (s) => {
      ;(s.input as Input).sourceFamily = `Other`
    },
  ],
  [
    `rescaled`,
    (s) => {
      ;(s.input as Input).faces[0].measurement.xHeight = 501
    },
  ],
  [
    `no-faces`,
    (s) => {
      s.input = { ...(s.input as Input), faces: [] }
    },
  ],
  [
    `duplicate-slot`,
    (s) => {
      const i = s.input as Input
      s.input = { ...i, faces: [...i.faces, ...i.faces] }
    },
  ],
  [
    `wrong-weight`,
    (s) => {
      ;(s.input as Input).faces[0].measurement.weight = 700
    },
  ],
]
const baseHistories = cases.map(([label, change]) => {
  const source = base()
  change(source)
  return { label, source }
})
const histories = baseHistories.flatMap((p) => [
  ...([false, true] as const).map((explicit) => ({
    label: p.label + (explicit ? `/explicit` : `/automatic`),
    source:
      explicit && p.source.input
        ? { ...p.source, input: base().input }
        : p.source,
    inputSources: explicit && p.source.input ? [p.source.input] : [],
  })),
])
const facts = (m: Source[`faces`][number][`measurement`]) => [
  m.weight,
  m.style,
  m.synthesis,
  m.resource,
  m.capHeight,
  m.xHeight,
  m.unitsPerEm,
  m.appearance?.metric,
  m.appearance?.meanGlyphWidth,
]
oracleProperty({
  id: `shared-prepared-input-view`,
  owns: [
    `src/typography/prepared-font-family.ts#resolvePreparedFontSources`,
    `src/typography/typography.ts#Typography.constructor`,
    `mcp/src/schema.ts`,
    `src/typography/project-inspection.ts`,
  ],
  law: {
    statement: `Every prepared input view reuses the ordinary registration and exact physical resources; inconsistent or registration-bearing input metadata stays unverified across contexts and widths.`,
    authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-29 one physical font resource plus strict measurement matching and structured-unverified decisions.`,
    limits: `24 finite automatic/explicit metadata histories through constructor/context/width and MCP proposal views; no native paint.`,
  },
  histories: {
    enumerated: histories,
    states: [`shared`, `missing`, `rejected`, `explicit override`],
  },
  label: (p) => p.label,
  model: (p) => {
    const s = p.source,
      matching = p.inputSources.filter(
        (i) => i.sourceFamily.toLowerCase() === s.sourceFamily.toLowerCase()
      ),
      i = matching.length ? matching[0] : s.input
    return {
      ready:
        matching.length <= 1 &&
        i?.status === `ready` &&
        i.sourceFamily.toLowerCase() === s.sourceFamily.toLowerCase() &&
        i.family === s.family &&
        i.css.trim() === `` &&
        i.faces.length === s.faces.length &&
        s.faces.every(
          (n) =>
            i.faces.filter(
              (f) =>
                f.provenance.family.toLowerCase() ===
                  s.sourceFamily.toLowerCase() &&
                f.provenance.instance === `static` &&
                f.provenance.resource === n.resource &&
                f.resource === n.resource &&
                f.provenance.weight === n.source.weight &&
                f.provenance.style === n.source.style &&
                f.measurement.family.toLowerCase() ===
                  s.sourceFamily.toLowerCase() &&
                JSON.stringify(facts(f.measurement)) ===
                  JSON.stringify(facts(n.measurement))
            ).length === 1
        ),
      family: s.family,
      faceFacts: JSON.stringify(
        s.faces
          .map((f) => [
            f.resource,
            f.source.weight,
            f.source.style,
            ...facts(f.measurement),
          ])
          .map((f) => JSON.stringify(f))
          .sort()
      ),
      sourceFamily: s.sourceFamily,
    }
  },
  reached: (p, _t, m) => [
    m.ready ? `shared` : p.source.input ? `rejected` : `missing`,
    ...(p.inputSources.length ? [`explicit override`] : []),
  ],
  driver: (p, observe) => {
    const before = structuredClone(p)
    try {
      const config = {
        bodyFontFamily: [`Body`],
        headerFontFamily: [`Body`],
        codeFontFamily: [`Body`],
        contexts: { article: { baseFontSize: `20px` } },
        responsive: {
          breakpoints: [{ minWidth: 640, options: { baseFontSize: `18.5px` } }],
        },
      } as const
      const measurements = {
        fonts: [original],
        preparedSources: [p.source],
        inputSources: p.inputSources,
      }
      const t = new Typography(config, measurements)
      const project = parseTypographyProject(
          JSON.parse(JSON.stringify({ config, measurements }))
        ),
        report = inspectTypographyProject(project),
        proposal = previewTypographyProject(project, {
          ...project.config,
          baseFontSize: `19px`,
        })
      observe(`bound`, {
        unchanged: isDeepStrictEqual(p, before),
        views: [t, t.context(`article`), t.atWidth(640)].map((x) => ({
          ordinary: x.fontFamily(),
          input: x.inputSourceStatus,
        })),
        agentInputs: [report, proposal.proposed].flatMap((r) =>
          [r.theme, r.contexts.article, r.theme.responsive![0].theme].map(
            (t) => t.inputSourceStatus
          )
        ),
      })
    } catch (error) {
      observe(`bound`, { error: String(error) })
    }
  },
  check: (_p, trace, m) => {
    const r = trace[0]?.value as {
        unchanged?: boolean
        error?: string
        views?: {
          ordinary: string
          input: {
            status: string
            family?: string
            reason?: string
            faces?: Input[`faces`]
          }[]
        }[]
        agentInputs?: {
          status: string
          family?: string
          reason?: string
          faces?: Input[`faces`]
        }[][]
      },
      fail = (s: string) => violation(`bound`, s, `shared input resource`)
    if (
      !r.unchanged ||
      r.error ||
      r.views?.length !== 3 ||
      r.agentInputs?.length !== 6
    )
      return fail(`Binding failed or mutated caller: ${r.error}`)
    for (const v of r.views) {
      if (v.ordinary !== JSON.stringify(m.family) || v.input.length !== 2)
        return fail(`Ordinary selection lost`)
    }
    for (const view of [...r.views.map((v) => v.input), ...r.agentInputs]) {
      if (view.length !== 2) return fail(`Input context was lost`)
      for (const i of view) {
        if (
          (i.status === `ready`) !== m.ready ||
          (m.ready ? i.family !== m.family : !i.reason?.trim())
        )
          return fail(
            `An extra resource/registration was accepted or a valid shared input rejected`
          )
        if (
          m.ready &&
          (!i.faces ||
            i.faces.some(
              (f) =>
                f.provenance.resource !== f.resource ||
                f.provenance.family.toLowerCase() !==
                  m.sourceFamily.toLowerCase() ||
                f.provenance.instance !== `static` ||
                f.measurement.family.toLowerCase() !==
                  m.sourceFamily.toLowerCase()
            ) ||
            JSON.stringify(
              i.faces
                .map((f) => [
                  f.resource,
                  f.provenance.weight,
                  f.provenance.style,
                  ...facts(f.measurement),
                ])
                .map((f) => JSON.stringify(f))
                .sort()
            ) !== m.faceFacts)
        )
          return fail(`Shared input face provenance/measurements lost`)
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `fork accepted`,
      law: `shared input resource`,
      history: { enumerated: 6 },
      corrupt: (trace: readonly Observation[]) => {
        const t = structuredClone(trace),
          r = t[0].value as {
            views: { input: { status: string; family: string }[] }[]
          }
        r.views[0].input[0] = { status: `ready`, family: `Ordinary` }
        return t
      },
    },
  ],
})
