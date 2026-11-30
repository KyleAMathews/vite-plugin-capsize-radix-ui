// Controlled source facts and canonical parent/slot relation shared by metadata
// and MCP receivers. No production resolver or test registration is imported.
import type { CodeFontAnchor } from "../src/typography/code-roles"
const anchor = (
  family: string,
  resource: string,
  weight = 400
): CodeFontAnchor => ({
  family,
  resource,
  weight,
  style: `normal`,
  synthesis: `none`,
  capHeight: 700,
  xHeight: 500,
  unitsPerEm: 1000,
  appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: 450 },
})
type F = {
  source: {
    family: string
    resource: string
    weight: number
    style: `normal`
    instance: `static`
  }
  resource: string
  measurement: CodeFontAnchor
  metrics?: { ascent: number; descent: number; lineGap: number }
}
type B = {
  status: `ready` | `unverified`
  sourceFamily: string
  family: string
  geometry: string
  faces: F[]
  reason?: string
  requested?: F[`source`][]
}
type S = {
  status: `ready`
  sourceFamily: string
  family: string
  faces: F[]
  block?: B
}
export const original = anchor(`Body`, `raw`)
function sources() {
  const normal = {
    source: {
      family: `Body`,
      resource: `raw`,
      weight: 400,
      style: `normal` as const,
      instance: `static` as const,
    },
    resource: `ordinary`,
    measurement: anchor(`Ordinary`, `ordinary`),
  }
  return [
    {
      status: `ready` as const,
      sourceFamily: `Body`,
      family: `Ordinary`,
      faces: [normal],
      block: {
        status: `ready` as const,
        sourceFamily: `Body`,
        family: `Block`,
        geometry: `symmetric-block-v1`,
        faces: [
          {
            source: { ...normal.source, resource: `ordinary` },
            resource: `ordinary`,
            measurement: anchor(`Block`, `ordinary`),
            metrics: { ascent: 1, descent: 1, lineGap: 0 },
          },
        ],
      },
    },
  ]
}
const cases: [string, (s: S[]) => void][] = [
  [`valid`, () => undefined],
  [
    `missing`,
    (s) => {
      delete s[0].block
    },
  ],
  [
    `unverified`,
    (s) => {
      s[0].block!.status = `unverified`
      s[0].block!.reason = `Missing bytes`
      s[0].block!.requested = []
    },
  ],
  [
    `unverified-wrong-owner`,
    (s) => {
      s[0].block!.status = `unverified`
      s[0].block!.sourceFamily = `Unrelated`
      s[0].block!.reason = `Missing bytes`
      s[0].block!.requested = []
    },
  ],
  [
    `wrong-parent`,
    (s) => {
      s[0].block!.faces[0].source.resource = `borrowed`
    },
  ],
  [
    `wrong-owner`,
    (s) => {
      s[0].block!.sourceFamily = `Other`
    },
  ],
  [
    `wrong-geometry`,
    (s) => {
      s[0].block!.geometry = `other`
    },
  ],
  [
    `wrong-resource`,
    (s) => {
      s[0].block!.faces[0].measurement.resource = `different`
    },
  ],
  [
    `rescaled`,
    (s) => {
      s[0].block!.faces[0].measurement.xHeight = 501
    },
  ],
  [
    `wrong-registration`,
    (s) => {
      s[0].block!.faces[0].measurement.family = `Other`
    },
  ],
  [
    `empty-alias`,
    (s) => {
      s[0].block!.family = ``
    },
  ],
  [
    `ordinary-alias`,
    (s) => {
      s[0].block!.family = `Ordinary`
      s[0].block!.faces[0].measurement.family = `Ordinary`
    },
  ],
  [
    `missing-face`,
    (s) => {
      s[0].block!.faces = []
    },
  ],
  [
    `duplicate-face`,
    (s) => {
      s[0].block!.faces.push(structuredClone(s[0].block!.faces[0]))
    },
  ],
  [
    `extra-face`,
    (s) => {
      const f = structuredClone(s[0].block!.faces[0])
      f.source.weight = 700
      f.measurement.weight = 700
      s[0].block!.faces.push(f)
    },
  ],
  [
    `shared-alias-valid`,
    (s) => {
      const other = structuredClone(s[0])
      other.sourceFamily = `Other`
      for (const f of other.faces) f.source.family = `Other`
      other.block!.sourceFamily = `Other`
      for (const f of other.block!.faces) f.source.family = `Other`
      s.push(other)
    },
  ],
  [
    `shared-alias-conflict`,
    (s) => {
      const other = structuredClone(s[0])
      other.sourceFamily = `Other`
      other.faces[0].source.family = `Other`
      other.block!.sourceFamily = `Other`
      other.block!.faces[0].source.family = `Other`
      other.block!.faces[0].resource = `conflict`
      other.block!.faces[0].measurement.resource = `conflict`
      s.push(other)
    },
  ],
]
// Independently ordered real slots distinguish reconciliation from positional zip.
function addSecond(s: S[]) {
  s[0].faces.push({
    source: {
      family: `Body`,
      resource: `raw-bold`,
      weight: 700,
      style: `normal`,
      instance: `static`,
    },
    resource: `ordinary-bold`,
    measurement: anchor(`Ordinary`, `ordinary-bold`, 700),
  })
  s[0].block!.faces.unshift({
    source: {
      family: `Body`,
      resource: `ordinary-bold`,
      weight: 700,
      style: `normal`,
      instance: `static`,
    },
    resource: `ordinary-bold`,
    measurement: anchor(`Block`, `ordinary-bold`, 700),
    metrics: { ascent: 1, descent: 1, lineGap: 0 },
  })
}
cases.push(
  [`independent-slot-order`, addSecond],
  [
    `equal-count-duplicate`,
    (s) => {
      addSecond(s)
      s[0].block!.faces[0] = structuredClone(s[0].block!.faces[1])
    },
  ],
  [
    `equal-count-replaced-slot`,
    (s) => {
      addSecond(s)
      s[0].block!.faces[0].source.weight = 900
      s[0].block!.faces[0].measurement.weight = 900
    },
  ],
  [
    `folded-labels`,
    (s) => {
      const b = s[0].block!
      b.sourceFamily = `body`
      b.family = `bLoCk`
      b.faces[0].source.family = `BODY`
      b.faces[0].measurement.family = `BLOCK`
    },
  ]
)
cases.push([
  `shared-resource-conflicting-sizing`,
  (s) => {
    const other = structuredClone(s[0])
    other.sourceFamily = `Other`
    other.family = `OrdinaryOther`
    const normal = other.faces[0]
    normal.source.family = `Other`
    normal.source.resource = `raw-other`
    normal.resource = `ordinary-other`
    normal.measurement = {
      ...normal.measurement,
      family: other.family,
      resource: normal.resource,
      capHeight: 500,
      xHeight: 700,
    }
    const block = other.block!
    block.sourceFamily = `Other`
    block.faces[0].source.family = `Other`
    block.faces[0].source.resource = normal.resource
    block.faces[0].measurement = {
      ...block.faces[0].measurement,
      capHeight: 500,
      xHeight: 700,
    }
    s.push(other)
  },
])
export const histories = cases.map(([label, change]) => {
  const s: S[] = sources()
  change(s)
  return { label, sources: s }
})
const sizing = (m: CodeFontAnchor) => [
  m.weight,
  m.style,
  m.synthesis,
  m.capHeight,
  m.xHeight,
  m.unitsPerEm,
  m.appearance?.metric,
  m.appearance?.meanGlyphWidth,
]
const canonical = (rows: unknown[]) =>
  JSON.stringify(rows.map((r) => JSON.stringify(r)).sort())
export function model(h: (typeof histories)[number]) {
  const ordinaryAliases = new Set(h.sources.map((s) => s.family.toLowerCase()))
  return h.sources.map((s) => {
    const b = s.block
    const wanted = canonical(
      s.faces.map((f) => [
        f.source.family.toLowerCase(),
        f.resource,
        ...sizing(f.measurement),
      ])
    )
    const got = b
      ? canonical(
          b.faces.map((f) => [
            f.source.family.toLowerCase(),
            f.source.resource,
            f.measurement.weight,
            f.measurement.style,
            f.measurement.synthesis,
            f.measurement.capHeight,
            f.measurement.xHeight,
            f.measurement.unitsPerEm,
            f.measurement.appearance?.metric,
            f.measurement.appearance?.meanGlyphWidth,
          ])
        )
      : ``
    const aliasesGood = b?.faces.every(
      (f) =>
        f.measurement.family.toLowerCase() === b.family.toLowerCase() &&
        f.measurement.resource === f.resource &&
        f.resource.length > 0 &&
        f.source.weight === f.measurement.weight &&
        f.source.style === f.measurement.style &&
        f.source.instance === `static` &&
        f.resource === f.source.resource &&
        !!f.metrics &&
        Number.isFinite(f.metrics.ascent) &&
        f.metrics.ascent > 0 &&
        f.metrics.ascent === f.metrics.descent &&
        f.metrics.lineGap === 0
    )
    const others = h.sources.flatMap((o) =>
      o === s || o.block?.family.toLowerCase() !== b?.family.toLowerCase()
        ? []
        : o.block!.faces
    )
    const noConflict =
      !b ||
      b.faces.every((f) =>
        others.every(
          (o) =>
            o.source.weight !== f.source.weight ||
            o.source.style !== f.source.style ||
            (o.resource === f.resource &&
              JSON.stringify(sizing(o.measurement)) ===
                JSON.stringify(sizing(f.measurement)))
        )
      )
    return {
      sourceFamily: s.sourceFamily,
      ready:
        !!b &&
        b.status === `ready` &&
        b.geometry === `symmetric-block-v1` &&
        b.sourceFamily.toLowerCase() === s.sourceFamily.toLowerCase() &&
        b.family.trim().length > 0 &&
        !ordinaryAliases.has(b.family.toLowerCase()) &&
        wanted === got &&
        !!aliasesGood &&
        noConflict,
      family: b?.family,
    }
  })
}
