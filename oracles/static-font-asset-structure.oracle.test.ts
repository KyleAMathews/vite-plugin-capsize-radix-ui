/**
 * This oracle strengthens the selected static artifact's mandatory TrueType
 * source validity at the returned preparation result. Valid checksums alone do
 * not make contradictory glyph/metric/loca counts a supported source.
 *
 * ```ts
 * await prepareStaticFontAsset(metrics65535Glyphs518, selected) // → unverified, original requested identity
 * await prepareStaticFontAsset(consistentLongLocaSource, selected) // → ready
 * ```
 * For every constructed source, mandatory head/hhea/maxp/OS2 formats and lengths,
 * horizontal metrics and glyph-location relationships must hold before ready.
 * OpenType head/hhea/maxp/hmtx/loca/glyf/OS2 structures and Kyle Mathews's selected
 * malformed-source rejection decision,2026-11-28, supply these source premises.
 * An independent source constructor repairs checksums after each field/length
 * edit. The model reads the actual parsed source facts recorded before the API
 * call, never an expected result selected by a fault label or production helper.
 * Short/long loca, exact/zero/above metric counts, length boundaries and supported
 * OS2 extension witnesses separate mandatory structure from unreadable bytes.
 * Empty optional tables occupy no bytes: placing one before or after occupied
 * entries must not change readiness, even when its offset is inside glyph data.
 * This is not a complete validator of glyph instructions, optional tables,
 * hinting, browser paint or unknown future font formats.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { prepareStaticFontAsset } from "../src/typography/static-font-asset"
import {
  digest,
  sourceInputs,
  sourceMetricCounts,
} from "./static-font-asset-model"
import {
  structuralFacts,
  structurallySupported,
  structureSource,
} from "./static-font-asset-structure-model"
import type {
  StructuralFacts,
  StructureEdit,
  StructurePlan,
} from "./static-font-asset-structure-model"
type StructuralInput = StructuralFacts & {
  requested: {
    family: string
    weight: number
    style: string
    instance: string
    resource: string
  }
}
const variants: {
  label: string
  edits: StructureEdit[]
  lengths: StructurePlan[`lengths`]
}[] = [
  { label: `original`, edits: [], lengths: [] },
  ...[0, 1, 65535].map((value) => ({
    label: `metrics-${value}`,
    edits: [{ table: `hhea`, offset: 34, bytes: 2 as const, value }],
    lengths: [],
  })),
  ...[24, 26, 28, 30].map((offset) => ({
    label: `hhea-reserved-${offset}`,
    edits: [{ table: `hhea`, offset, bytes: 2 as const, value: 1 }],
    lengths: [],
  })),
  ...[
    { table: `head`, offset: 0, bytes: 4 as const, value: 0x20000 },
    { table: `head`, offset: 52, bytes: 2 as const, value: 1 },
    { table: `head`, offset: 50, bytes: 2 as const, value: 2 },
    { table: `hhea`, offset: 0, bytes: 4 as const, value: 0x20000 },
    { table: `hhea`, offset: 32, bytes: 2 as const, value: 1 },
    { table: `maxp`, offset: 0, bytes: 4 as const, value: 0x20000 },
    { table: `maxp`, offset: 4, bytes: 2 as const, value: 0 },
    { table: `OS/2`, offset: 0, bytes: 2 as const, value: 5 },
    { table: `OS/2`, offset: 0, bytes: 2 as const, value: 6 },
  ].map((e) => ({
    label: `${e.table}-${e.offset}-${e.value}`,
    edits: [e],
    lengths: [],
  })),
  {
    label: `os2-v5-complete`,
    edits: [{ table: `OS/2`, offset: 0, bytes: 2, value: 5 }],
    lengths: [{ table: `OS/2`, length: 100 }],
  },
  { label: `hmtx-short`, edits: [], lengths: [{ table: `hmtx`, length: 3 }] },
  { label: `loca-short`, edits: [], lengths: [{ table: `loca`, length: 2 }] },
  { label: `maxp-short`, edits: [], lengths: [{ table: `maxp`, length: 6 }] },
]
const structuralPlans: StructurePlan[] = sourceInputs
  .filter((f) => f.weight === 400 && f.style === `normal`)
  .flatMap((source) =>
    [false, true].flatMap((longLoca) => {
      const { glyphs, metrics } = sourceMetricCounts(
          Buffer.from(source.base64, `base64`)
        ),
        size = longLoca ? 4 : 2
      const lengths = 4 * metrics + 2 * (glyphs - metrics)
      const neighboring: typeof variants = [
        ...[glyphs, glyphs + 1].map((value) => ({
          label: `metrics-glyph-boundary-${value}`,
          edits: [{ table: `hhea`, offset: 34, bytes: 2 as const, value }],
          lengths: [],
        })),
        {
          label: `hmtx-exact-required`,
          edits: [],
          lengths: [{ table: `hmtx`, length: lengths }],
        },
        {
          label: `hmtx-one-byte-short`,
          edits: [],
          lengths: [{ table: `hmtx`, length: lengths - 1 }],
        },
        {
          label: `loca-one-byte-short`,
          edits: [],
          lengths: [{ table: `loca`, length: (glyphs + 1) * size - 1 }],
        },
        {
          label: `loca-beyond-glyf`,
          edits: [
            {
              table: `loca`,
              offset: glyphs * size,
              bytes: longLoca ? 4 : 2,
              value: longLoca ? 0xffffffff : 65535,
            },
          ],
          lengths: [],
        },
        {
          label: `loca-descending-end`,
          edits: [
            {
              table: `loca`,
              offset: glyphs * size,
              bytes: longLoca ? 4 : 2,
              value: 0,
            },
          ],
          lengths: [],
        },
      ]
      return [...variants, ...neighboring].map((v) => ({
        ...v,
        ...source,
        longLoca,
      }))
    })
  )

// Append valid neighbors without changing prior history or calibration indices.
const plans: StructurePlan[] = [
  ...structuralPlans,
  ...structuralPlans
    .filter((p) => !p.edits.length && !p.lengths.length)
    .flatMap((p) =>
      [`AAAA`, `zzzz`].flatMap((tag) =>
        ([`start`, `interior`, `end`] as const).map((point) => ({
          ...p,
          label: `empty-optional-${tag}-${point}`,
          emptyTable: { tag, point },
        }))
      )
    ),
]
oracleProperty({
  id: `static-font-asset-mandatory-structure`,
  owns: [`src/typography/static-font-asset.ts`],
  law: {
    statement: `A ready selected TrueType artifact requires consistent mandatory source versions, format fields, glyph/metric counts, table lengths and loca/glyf offsets; contradictory source premises remain unverified with original identity.`,
    authority: `OpenType head/hhea/maxp/hmtx/loca/glyf/OS2 structures; Kyle Mathews (GitHub KyleAMathews),2026-11-28 selected malformed-source rejection.`,
    limits: `Mandatory selected TrueType premises and finite source edits, not a complete font validator, optional-table or hint interpreter.`,
  },
  histories: {
    enumerated: plans,
    states: [
      `supported`,
      `contradictory`,
      `short-loca`,
      `long-loca`,
      `reported-metrics-overflow`,
      `empty-before-glyphs`,
      `empty-after-glyphs`,
      `empty-inside-glyphs`,
    ],
  },
  label: (h) => `${h.family}-${h.longLoca ? `long` : `short`}-${h.label}`,
  model: (_h, trace) => {
    const f = trace.find((t) => t.checkpoint === `source`)?.value as
      | StructuralInput
      | undefined
    return { facts: f, valid: f ? structurallySupported(f) : undefined }
  },
  reached: (h, _trace, m) => [
    m.valid ? `supported` : `contradictory`,
    h.longLoca ? `long-loca` : `short-loca`,
    ...(m.facts?.metrics === 65535 ? [`reported-metrics-overflow`] : []),
    ...(m.facts?.emptyTables.some((t) => t.beforeGlyphs)
      ? [`empty-before-glyphs`]
      : []),
    ...(m.facts?.emptyTables.some((t) => !t.beforeGlyphs)
      ? [`empty-after-glyphs`]
      : []),
    ...(m.facts?.emptyTables.some((t) => t.insideGlyphs)
      ? [`empty-inside-glyphs`]
      : []),
  ],
  driver: async (h, observe) => {
    try {
      const bytes = await structureSource(h)
      const resource = digest(bytes)
      const requested = {
        family: h.family,
        weight: 400,
        style: `normal` as const,
        instance: `static` as const,
        resource,
      }
      observe(`source`, { ...structuralFacts(bytes), requested })
      const result = await prepareStaticFontAsset(
        { ...requested, bytes },
        { strategy: `experimental-upm-v1` }
      )
      observe(
        `result`,
        result.status === `ready` ? { status: result.status } : result
      )
    } catch (error) {
      observe(`result`, { error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    if (!m.facts?.checksummed)
      return violation(
        `source`,
        `constructed source checksum setup failed`,
        `source fixture setup`
      )
    const o = trace.find((t) => t.checkpoint === `result`)?.value as {
      status?: string
      requested?: {
        family: string
        weight: number
        style: string
        instance: string
        resource: string
      }
      reason?: string
    }
    if (m.valid)
      return o?.status === `ready`
        ? pass
        : violation(
            `result`,
            `valid nearby source refused`,
            `mandatory source structure`
          )
    return o?.status === `unverified` &&
      !!o.reason &&
      !!o.requested &&
      Object.entries(m.facts.requested).every(([k, v]) =>
        Object.is(o.requested![k as keyof typeof o.requested], v)
      )
      ? pass
      : violation(
          `result`,
          `contradictory mandatory source certified`,
          `mandatory source structure`
        )
  },
  calibrations: [
    {
      name: `malformed count certified`,
      law: `mandatory source structure`,
      history: { enumerated: 3 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `result` ? { ...t, value: { status: `ready` } } : t
        ),
    },
  ],
})
