/**
 * Optional block-source metadata survives strict project parsing, inspection and
 * proposals without becoming a theme option or changing ordinary normalization.
 * This receives existing exact-source/read-only inspection promises through MCP.
 *
 * parseTypographyProject({config,measurements:{preparedSources:[ordinaryWithBlock]}})
 * // → the same valid project, including separate block resource metadata
 * inspectTypographyProject(project) // → block readiness by exact ordinary parent
 * previewTypographyProject(project,next) // → source facts preserved in both reports
 *
 * Losing block metadata at an agent boundary would make SSR and preview disagree.
 * For every supported block-source project, parsing and context/width/proposal
 * inspection preserve its supplied evidence; inconsistent block sources remain
 * visibly unverified without changing caller data. Unsupported geometry kinds
 * produce a validation error. Existing Kyle Mathews (KyleAMathews) November23/29
 * exact-source, structured-unverified and read-only MCP/binding decisions apply.
 *
 * The canonical input relation is shared with the test-free binding model.
 * Histories preserve valid and inconsistent source data; unverified envelopes
 * use the actual public union shape. The driver calls the real schema and
 * inspection entry points and records source statuses/warnings at six views.
 * Limits: JSON source/config metadata only; no live font download or browser paint.
 */
import { isDeepStrictEqual } from "node:util"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { parseTypographyProject } from "../mcp/src/schema"
import {
  inspectTypographyProject,
  previewTypographyProject,
  type TypographyProject,
} from "../src/typography/project-inspection"
import { histories, model, original } from "./block-font-binding-model"
const plans = histories.map((h) => ({
  history: h,
  project: {
    config: {
      bodyFontFamily: [`Body`],
      headerFontFamily: [`Body`],
      codeFontFamily: [`Body`],
      contexts: { article: { baseFontSize: `20px` } },
      responsive: {
        breakpoints: [{ minWidth: 640, options: { baseFontSize: `22px` } }],
      },
    },
    measurements: {
      fonts: [original],
      preparedSources: h.sources.map((source) => ({
        ...source,
        ...(source.block?.status === `unverified`
          ? {
              block: {
                status: `unverified`,
                sourceFamily: source.block.sourceFamily,
                reason: source.block.reason,
                requested: source.block.requested,
              },
            }
          : {}),
      })),
    },
  },
}))
const canonical = (values: unknown[]) =>
  JSON.stringify(values.map((value) => JSON.stringify(value)).sort())
const faceFacts = (faces: unknown[]) =>
  canonical(
    faces.map((value) => {
      const f = value as {
          source: {
            family: string
            weight: number
            style: string
            instance: string
            resource: string
          }
          resource: string
          metrics?: { ascent: number; descent: number; lineGap: number }
          measurement: {
            family: string
            weight: number
            style: string
            synthesis: string
            resource: string
            capHeight: number
            xHeight: number
            unitsPerEm: number
            appearance?: { metric: string; meanGlyphWidth: number }
          }
        },
        p = f.source,
        m = f.measurement
      return [
        p.family.toLowerCase(),
        p.weight,
        p.style,
        p.instance,
        p.resource,
        f.resource,
        m.family.toLowerCase(),
        m.weight,
        m.style,
        m.synthesis,
        m.resource,
        m.capHeight,
        m.xHeight,
        m.unitsPerEm,
        m.appearance?.metric,
        m.appearance?.meanGlyphWidth,
        f.metrics?.ascent,
        f.metrics?.descent,
        f.metrics?.lineGap,
      ]
    })
  )
const requestedFacts = (faces: unknown[]) =>
  canonical(
    faces.map((value) => {
      const f = value as {
        family: string
        weight: number
        style: string
        instance: string
        resource: string
      }
      return [f.family.toLowerCase(), f.weight, f.style, f.instance, f.resource]
    })
  )
type Status = {
  status: string
  sourceFamily: string
  family?: string
  geometry?: string
  faces?: unknown[]
  reason?: string
  requested?: unknown[]
}
type Reading = {
  parseError?: string
  roundtrip?: boolean
  statuses?: (Status[] | undefined)[]
  warnings?: { code: string; sourceFamily?: string }[]
  immutable?: boolean
  error?: string
}
oracleProperty({
  id: `prepared-block-agent-transport`,
  owns: [
    `mcp/src/schema.ts`,
    `src/typography/project-inspection.ts`,
    `src/typography/prepared-font-family.ts#resolvePreparedFontSources`,
  ],
  law: {
    statement: `For every supported JSON block-source project, strict parsing and read-only context/responsive/proposal inspection preserve supplied source facts and expose inconsistent blocks as unverified; unsupported block geometry is rejected with a validation error.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23/29 exact-source/structured-unverified/read-only MCP and production block-variant handoff.`,
    limits: `Finite JSON config/source metadata; no live download, browser CSS/geometry or paint claim.`,
  },
  histories: {
    enumerated: plans,
    states: [
      `ready block`,
      `unverified block`,
      `rejected geometry`,
      `proposal contexts`,
    ],
  },
  label: (p) => p.history.label,
  model: (p) => ({
    sources: model(p.history).map((expected, i) => {
      const source = p.history.sources[i],
        block = source.block
      return {
        ...expected,
        faces: expected.ready ? faceFacts(block!.faces) : undefined,
        reason: block?.status === `unverified` ? block.reason : undefined,
        requested: requestedFacts(
          block?.status === `unverified`
            ? (block.requested ?? [])
            : source.faces.map((f) => ({ ...f.source, resource: f.resource }))
        ),
      }
    }),
    parse: p.history.sources.every(
      (s) =>
        !s.block ||
        s.block.status !== `ready` ||
        s.block.geometry === `symmetric-block-v1`
    ),
    warning: !!p.history.sources[0].block && !model(p.history)[0].ready,
  }),
  reached: (_p, trace, e) => [
    ...(!e.parse
      ? [`rejected geometry`]
      : e.sources.some((s) => s.ready)
        ? [`ready block`]
        : [`unverified block`]),
    ...((trace[0]?.value as Reading)?.statuses?.length === 6
      ? [`proposal contexts`]
      : []),
  ],
  driver: (p, observe) => {
    const before = JSON.stringify(p.project)
    try {
      let parsed: TypographyProject
      try {
        parsed = parseTypographyProject(JSON.parse(before))
      } catch (e) {
        observe(`transported`, {
          parseError: String(e),
          immutable: JSON.stringify(p.project) === before,
        })
        return
      }
      const report = inspectTypographyProject(parsed),
        preview = previewTypographyProject(parsed, {
          ...parsed.config,
          baseFontSize: `19px`,
        }),
        reports = [report, preview.proposed]
      observe(`transported`, {
        roundtrip: isDeepStrictEqual(parsed, JSON.parse(before)),
        statuses: reports.flatMap((r) =>
          [r.theme, r.contexts.article, r.theme.responsive![0].theme].map(
            (t) =>
              (t as unknown as { blockSourceStatus?: unknown })
                .blockSourceStatus
          )
        ),
        warnings: report.warnings,
        immutable: JSON.stringify(p.project) === before,
      })
    } catch (e) {
      observe(`transported`, {
        error: String(e),
        immutable: JSON.stringify(p.project) === before,
      })
    }
  },
  check: (_p, trace, e) => {
    const r = trace[0]?.value as Reading | undefined,
      fail = (m: string) =>
        violation(`transported`, m, `block metadata transport`)
    if (!r?.immutable || r.error)
      return fail(`Inspection changed input or failed: ${r?.error}`)
    if (!e.parse)
      return r.parseError?.includes(`block`)
        ? pass
        : fail(`Unsupported block geometry was accepted`)
    if (
      r.parseError ||
      !r.roundtrip ||
      r.statuses?.length !== 6 ||
      r.statuses.some((s) => !Array.isArray(s))
    )
      return fail(`Valid block metadata was rejected/lost: ${r.parseError}`)
    for (const view of r.statuses)
      for (const source of e.sources) {
        const got = view!.find(
          (s) =>
            s.sourceFamily.toLowerCase() === source.sourceFamily.toLowerCase()
        )
        if (
          !got ||
          (got.status === `ready`) !== source.ready ||
          (source.ready && got.family !== source.family)
        )
          return fail(`Wrong block source status`)
        if (source.ready) {
          if (
            got.geometry !== `symmetric-block-v1` ||
            !Array.isArray(got.faces) ||
            faceFacts(got.faces) !== source.faces
          )
            return fail(
              `Block face resources, parent provenance or sizing were lost`
            )
        } else if (
          !got.reason?.trim() ||
          (source.reason !== undefined && got.reason !== source.reason) ||
          !Array.isArray(got.requested) ||
          requestedFacts(got.requested) !== source.requested
        )
          return fail(`Unverified block reason or parent requests were lost`)
      }
    const warned =
      r.warnings?.some(
        (w) =>
          w.code === `prepared-block-unverified` && w.sourceFamily === `Body`
      ) ?? false
    if (warned !== e.warning)
      return fail(`Missing or spurious block diagnostic`)
    return pass
  },
  calibrations: [
    {
      name: `agent face resource replaced`,
      law: `block metadata transport`,
      history: { enumerated: 0 },
      corrupt: (trace: readonly Observation[]) => {
        const copy = structuredClone(trace)
        const r = copy[0].value as Reading
        ;(r.statuses![3]![0].faces![0] as { resource: string }).resource =
          `forged-agent-resource`
        return copy
      },
    },
    {
      name: `unverified parent requests erased`,
      law: `block metadata transport`,
      history: { enumerated: 4 },
      corrupt: (trace: readonly Observation[]) => {
        const copy = structuredClone(trace)
        const r = copy[0].value as Reading
        r.statuses![3]![0].requested = []
        return copy
      },
    },

    {
      name: `block facts dropped from proposals`,
      law: `block metadata transport`,
      history: { enumerated: 0 },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((e) => ({
          ...e,
          value: { ...(e.value as Reading), statuses: [] },
        })),
    },
  ],
})
