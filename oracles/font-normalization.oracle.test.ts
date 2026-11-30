/**
 * Current sizing authority: Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-11-23: the 5:3 x-height/visible-width score replaces x-height equality;
 * line height, profile reserves, provenance and spacing retain their laws.
 *
 * This oracle owns exact face identification at Typography.normalizationStatus.
 * A measured record is evidence for its family, requested weight and style;
 * absence does not describe the browser's complete available face catalog.
 *
 * ```ts
 * new Typography(options,{fonts:exactFaces}).normalizationStatus
 * // → ready identities for each supplied source/bold/italic face
 * new Typography(options,{fonts:onlyWeight400}).normalizationStatus
 * // → requested700 remains unverified, even with nearby400 evidence
 * ```
 * A browser can have a700 file that the evidence array does not contain.
 * Selecting400 from that array would claim the wrong measurement. For every
 * requested face, ready means exactly one matching family/weight/style record
 * with a nonblank resource and positive finite metrics and versioned appearance widths; otherwise its resource
 * is null and the role stays unverified. Family matching ignores case.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: measurements must
 * match the selected face; missing evidence remains visible and unverified.
 * This status does not select fonts, certify provider identities or promise
 * exact sizing for missing evidence. Rendered scaling belongs to geometry and
 * receiving integration oracles. The independent model uses presence/fault
 * inputs to predict each reported face; it does not call the selector.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography, type CodeFontAnchor } from "../src/typography"
const faults = [
  `none`,
  `missing`,
  `width-missing`,
  `width-zero`,
  `width-nan`,
  `width-version`,
  `duplicate`,
  `resource`,
  `cap`,
  `x`,
  `units`,
  `units-zero`,
  `overflow`,
  `underflow`,
  `weight`,
  `style`,
  `family`,
] as const
const arbitrary = fc.record({
  fault: fc.constantFrom(...faults),
  bad: fc.integer({ min: 0, max: 3 }),
  caseFold: fc.boolean(),
  cap: fc.integer({ min: 1, max: 4096 }),
  x: fc.integer({ min: 1, max: 4096 }),
  units: fc.integer({ min: 1, max: 4096 }),
  resource: fc.string({ unit: `binary`, maxLength: 8 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const requested = [
  { weight: 400, style: `normal` },
  { weight: 400, style: `italic` },
  { weight: 700, style: `normal` },
  { weight: 700, style: `italic` },
] as const
function input(h: H) {
  const fonts: CodeFontAnchor[] = requested.map((face, index) => ({
    family: `Probe`,
    ...face,
    synthesis: face.style === `italic` ? `oblique` : `none`,
    capHeight: h.cap,
    xHeight: h.x,
    appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: 500 },
    unitsPerEm: h.units,
    resource: `sha256:${index}:${h.resource}`,
  }))
  const f = fonts[h.bad]
  switch (h.fault) {
    case `width-missing`:
      f.appearance = undefined
      break
    case `width-zero`:
      f.appearance!.meanGlyphWidth = 0
      break
    case `width-nan`:
      f.appearance!.meanGlyphWidth = NaN
      break
    case `width-version`:
      f.appearance!.metric = `other` as `latin-prose-ui-v1`
      break
    case `missing`:
      fonts.splice(h.bad, 1)
      break
    case `duplicate`:
      fonts.push({ ...f, resource: `sha256:other` })
      break
    case `resource`:
      f.resource = ` \t`
      break
    case `cap`:
      f.capHeight = 0
      break
    case `x`:
      f.xHeight = NaN
      break
    case `units`:
      f.unitsPerEm = Infinity
      break
    case `units-zero`:
      f.unitsPerEm = 0
      break
    case `overflow`:
      f.unitsPerEm = Number.MAX_VALUE
      f.xHeight = Number.MIN_VALUE
      f.appearance!.meanGlyphWidth = Number.MIN_VALUE
      break
    case `underflow`:
      f.unitsPerEm = Number.MIN_VALUE
      f.xHeight = Number.MAX_VALUE
      f.appearance!.meanGlyphWidth = Number.MAX_VALUE
      break
    case `weight`:
      f.weight = 300
      break
    case `style`:
      f.style = f.style === `normal` ? `italic` : `normal`
      break
    case `family`:
      f.family = `Other`
      break
  }
  return fonts
}
const witness = (h: H): H => ({
  ...h,
  fault: `none`,
  bad: 2,
  caseFold: true,
  cap: 702,
  x: 414,
  units: 1000,
  resource: `fixture`,
})
const faceIndex = (weight: number, style: string) =>
  requested.findIndex((f) => f.weight === weight && f.style === style)
oracleProperty({
  id: `font-normalization-identity`,
  owns: [
    `src/typography/typography.ts#Typography.normalizationStatus`,
    `src/typography/font-normalization.ts#selectFontAnchor`,
  ],
  law: {
    statement: `For every requested face, ready retains its unique exact valid measurement identity; absent, ambiguous or invalid evidence stays unverified without borrowing a nearby weight.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22: exact measurement matching and visible unverified evidence.`,
    limits: `Static400/700 normal/italic roles; positive design units1..4096, explicit invalid-premise controls. Rendering, variable instances and font catalog selection are outside this report.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261122],
    bases: 1,
    states: [...faults, `case-fold`, ...requested.map((_, i) => `face-${i}`)],
    constructed: [
      ...faults.map((fault) => ({
        name: `premise ${fault}`,
        enters: [fault],
        build: (h: H): H => ({ ...witness(h), fault }),
      })),
      ...requested.map((_, bad) => ({
        name: `face ${bad}`,
        enters: [`face-${bad}`],
        build: (h: H): H => ({ ...witness(h), bad, fault: `missing` }),
      })),
      { name: `case folding`, enters: [`case-fold`], build: witness },
    ],
  },
  model: (h) => ({
    unavailable: new Set(
      h.fault === `none`
        ? []
        : h.fault === `style`
          ? [h.bad, h.bad ^ 1]
          : [h.bad]
    ),
  }),
  reached: (h) => [
    h.fault,
    `face-${h.bad}`,
    ...(h.caseFold ? [`case-fold`] : []),
  ],
  driver: (h, observe) => {
    try {
      const t = new Typography(
        {
          bodyFontFamily: [h.caseFold ? `PROBE` : `Probe`],
          headerFontFamily: [`Probe`],
          bodyWeight: 400,
          headerWeight: 700,
        },
        { fonts: input(h) }
      )
      observe(`identity`, { ok: true, status: t.normalizationStatus })
    } catch (error) {
      observe(`identity`, { ok: false, error: String(error) })
    }
  },
  check: (h, trace, m) => {
    const o = trace[0]?.value as
      | { ok: boolean; status: Typography[`normalizationStatus`] }
      | undefined
    const fail = (s: string) => violation(`identity`, s, `exact face identity`)
    if (!o?.ok || !Array.isArray(o.status) || o.status.length !== 2)
      return fail(`valid identity inspection failed`)
    for (const [index, role] of o.status.entries()) {
      if (
        !role ||
        role.family.toLowerCase() !== `probe` ||
        role.role !== (index ? `heading` : `body`) ||
        !Array.isArray(role.faces) ||
        role.faces.length !== 4
      )
        return fail(`role provenance differs`)
      let known = true
      for (const [i, face] of role.faces.entries()) {
        const weight = index ? 700 : i < 2 ? 400 : 700,
          style = i % 2 ? `italic` : `normal`,
          source = faceIndex(weight, style),
          ready = !m.unavailable.has(source)
        if (!ready) known = false
        if (
          face.weight !== weight ||
          face.style !== style ||
          face.status !== (ready ? `ready` : `unverified`) ||
          face.resource !== (ready ? `sha256:${source}:${h.resource}` : null)
        )
          return fail(`wrong selected face or missing premise hidden`)
      }
      if (role.status !== (known ? `ready` : `unverified`))
        return fail(`role completeness differs`)
    }
    return pass
  },
  calibrations: [
    {
      name: `borrow nearby weight`,
      law: `exact face identity`,
      history: { constructed: `premise missing` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as object),
            status: (
              o.value as { status: Typography[`normalizationStatus`] }
            ).status.map((r) => ({
              ...r,
              status: `ready`,
              faces: r.faces.map((f) => ({
                ...f,
                status: `ready`,
                resource: `borrowed`,
              })),
            })),
          },
        })),
    },
  ],
})
