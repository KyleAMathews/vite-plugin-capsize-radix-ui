import type { CodeFontAnchor } from "../src/typography/code-roles"
import postcss from "postcss"

// These are controlled source measurements, not a claim about loaded files.
// The browser receiver will supply real files to the same identity/size rules.
export type FaceSource = {
  family: string
  weight: number
  style: `normal` | `italic`
  resource: string
  instance: `static` | `variable` | `collection`
}
export type ReadyBinding = {
  status: `ready`
  sourceFamily: string
  family: string
  faces: {
    source: FaceSource
    resource: string
    measurement: CodeFontAnchor
  }[]
}
export type Binding =
  | ReadyBinding
  | {
      status: `unverified`
      sourceFamily: string
      reason: string
      requested: FaceSource[]
    }
export const names = {
  body: `Body Face`,
  heading: `Heading Face`,
  code: `Code Face`,
}
const key = (weight: number, style: string) => `${weight}/${style}`
const lower = (text: string) => text.toLowerCase()
export const scale = (face: CodeFontAnchor) =>
  (1118 / 2048 / (face.xHeight / face.unitsPerEm)) ** (5 / 8) *
  (214949 /
    (238 * 2048) /
    (face.appearance!.meanGlyphWidth / face.unitsPerEm)) **
    (3 / 8)

export type History = {
  fault:
    | `absent`
    | `valid`
    | `subset`
    | `duplicate`
    | `borrowed`
    | `wrong-style`
    | `wrong-family`
    | `empty`
    | `variable`
    | `bad-metrics`
    | `collision`
    | `same-alias`
    | `rejected`
    | `orphan-oblique`
    | `infinite-metrics`
    | `invalid-original`
    | `generic-alias`
    | `metric-conflict`
  synthetic: boolean
  metric?: `capHeight` | `xHeight` | `unitsPerEm` | `meanGlyphWidth`
  reverse?: boolean
}
export const histories: History[] = [
  `absent`,
  `valid`,
  `subset`,
  `duplicate`,
  `borrowed`,
  `wrong-style`,
  `wrong-family`,
  `empty`,
  `variable`,
  `bad-metrics`,
  `collision`,
  `same-alias`,
  `rejected`,
  `orphan-oblique`,
  `infinite-metrics`,
  `invalid-original`,
  `generic-alias`,
].flatMap((fault) =>
  [false, true].map((synthetic) => ({
    fault: fault as History[`fault`],
    synthetic,
  }))
)

for (const metric of [
  `capHeight`,
  `xHeight`,
  `unitsPerEm`,
  `meanGlyphWidth`,
] as const)
  for (const reverse of [false, true])
    for (const synthetic of [false, true])
      histories.push({ fault: `metric-conflict`, metric, reverse, synthetic })

export function inputs(history: History) {
  const fonts: CodeFontAnchor[] = []
  const preparedSources: Binding[] = []
  for (const [index, family] of Object.values(names).entries()) {
    const real: CodeFontAnchor[] = [400, 700].flatMap((weight) =>
      ([`normal`, `italic`] as const).map((style) => ({
        family,
        weight,
        style,
        synthesis: `none` as const,
        resource: `original:${index}/${weight}/${style}`,
        capHeight: 700 + index * 10,
        xHeight: 414 + index * 35 + (style === `italic` ? 3 : 0),
        unitsPerEm: 1000,
        appearance: {
          metric: `latin-prose-ui-v1` as const,
          meanGlyphWidth: 402 + index * 27,
        },
      }))
    )
    const sourceFaces = history.synthetic
      ? real.filter((font) => font.style === `normal`)
      : real
    fonts.push(...sourceFaces)
    if (history.synthetic)
      fonts.push(
        ...sourceFaces.map((font) => ({
          ...font,
          style: `italic` as const,
          synthesis: `oblique` as const,
          // Synthetic visible width can differ; do not copy the normal anchor.
          appearance: {
            ...font.appearance!,
            meanGlyphWidth: font.appearance!.meanGlyphWidth + 19,
          },
        }))
      )
    const alias = `Private ${family}`
    preparedSources.push({
      status: `ready`,
      sourceFamily: family,
      family: alias,
      faces: sourceFaces.map((font) => {
        const resource = `final:${index}/${font.weight}/${font.style}`
        return {
          source: {
            family,
            weight: font.weight,
            style: font.style,
            resource: font.resource,
            instance: `static`,
          },
          resource,
          measurement: {
            ...font,
            appearance: { ...font.appearance! },
            family: alias,
            resource,
            unitsPerEm: 813 + index * 61,
          },
        }
      }),
    })
  }
  const body = preparedSources[0] as ReadyBinding
  const heading = preparedSources[1] as ReadyBinding
  // Fault labels construct inputs only; the model reads their actual relations.
  switch (history.fault) {
    case `absent`:
      preparedSources.length = 0
      break
    case `valid`:
      break
    case `subset`:
      body.faces = body.faces.filter((f) => f.source.weight === 400)
      break
    case `duplicate`:
      preparedSources.push(structuredClone(body))
      break
    case `borrowed`:
      body.faces[0].measurement.resource = `another final resource`
      break
    case `wrong-style`:
      body.faces[0].measurement.style = `italic`
      break
    case `wrong-family`:
      body.faces[0].source.family = names.heading
      break
    case `empty`:
      body.faces = []
      break
    case `variable`:
      body.faces[0].source.instance = `variable`
      break
    case `bad-metrics`:
      body.faces[0].measurement.xHeight = 0
      break
    case `collision`:
      heading.family = body.family
      heading.faces.forEach((f) => {
        f.measurement.family = body.family
      })
      break
    case `same-alias`:
    case `metric-conflict`:
      preparedSources[1] = {
        ...structuredClone(body),
        sourceFamily: names.heading,
        faces: body.faces.map((f) => ({
          ...structuredClone(f),
          source: { ...f.source, family: names.heading },
        })),
      }
      if (history.fault === `metric-conflict`) {
        const final = (preparedSources[1] as ReadyBinding).faces[0].measurement
        if (history.metric === `meanGlyphWidth`)
          final.appearance!.meanGlyphWidth += 37
        else final[history.metric!] += 37
        if (history.reverse) preparedSources.reverse()
      }
      break
    case `rejected`:
      preparedSources[0] = {
        status: `unverified`,
        sourceFamily: names.body,
        reason: `Source preparation unavailable`,
        requested: body.faces.map((f) => f.source),
      }
      break
    case `orphan-oblique`: {
      const face = fonts.find(
        (f) =>
          f.family === names.body && f.style === `italic` && f.weight === 400
      )!
      face.resource = `different original source`
      break
    }
    case `infinite-metrics`:
      body.faces[0].measurement.appearance!.meanGlyphWidth = Infinity
      break
    case `invalid-original`:
      body.faces[0].measurement.appearance!.meanGlyphWidth = Infinity
      fonts.find(
        (f) =>
          f.family === names.body && f.style === `normal` && f.weight === 400
      )!.appearance!.meanGlyphWidth = Infinity
      break
    case `generic-alias`:
      body.family = `serif`
      body.faces.forEach((face) => {
        face.measurement.family = `serif`
      })
      break
  }
  return { fonts, preparedSources }
}

/** Independent relation model: unique logical owner and consistent final slots. */
export function model(input: ReturnType<typeof inputs>) {
  // A registration is a relation from CSS alias/slot to one final resource and
  // one measured geometry. The projection keeps measurement facts explicit;
  // input order and authored labels cannot change this relation.
  const registrations = new Map<string, Set<string>>()
  for (const source of input.preparedSources) {
    if (source.status !== `ready`) continue
    for (const face of source.faces) {
      const k = JSON.stringify([
        lower(source.family),
        face.source.weight,
        face.source.style,
      ])
      const records = registrations.get(k) ?? new Set<string>()
      const m = face.measurement
      records.add(
        JSON.stringify([
          face.resource,
          m.capHeight,
          m.xHeight,
          m.unitsPerEm,
          m.appearance?.metric,
          m.appearance?.meanGlyphWidth,
        ])
      )
      registrations.set(k, records)
    }
  }
  const usable = input.preparedSources.filter(
    (source): source is ReadyBinding => {
      if (source.status !== `ready`) return false
      const sameName = input.preparedSources.filter(
        (s) => lower(s.sourceFamily) === lower(source.sourceFamily)
      )
      const slots = source.faces.map((face) =>
        key(face.source.weight, face.source.style)
      )
      const local =
        source.sourceFamily.trim() &&
        source.family.trim() &&
        sameName.length === 1 &&
        slots.length > 0 &&
        new Set(slots).size === slots.length &&
        source.faces.every(
          ({ source: original, resource, measurement: final }) =>
            lower(original.family) === lower(source.sourceFamily) &&
            original.instance === `static` &&
            original.resource.trim() &&
            Number.isFinite(original.weight) &&
            original.weight >= 1 &&
            original.weight <= 1000 &&
            final.weight === original.weight &&
            final.style === original.style &&
            final.synthesis === `none` &&
            lower(final.family) === lower(source.family) &&
            resource.trim() &&
            final.resource === resource &&
            final.appearance?.metric === `latin-prose-ui-v1` &&
            [
              final.capHeight,
              final.xHeight,
              final.unitsPerEm,
              final.appearance.meanGlyphWidth,
            ].every((v) => Number.isFinite(v) && v > 0) &&
            Number.isFinite(scale(final)) &&
            scale(final) > 0
        )
      const conflict = source.faces.some(
        (face) =>
          (registrations.get(
            JSON.stringify([
              lower(source.family),
              face.source.weight,
              face.source.style,
            ])
          )?.size ?? 0) > 1
      )
      return Boolean(local) && !conflict
    }
  )
  const fonts = input.fonts.filter(
    (font) =>
      !usable.some(
        (source) => lower(source.sourceFamily) === lower(font.family)
      )
  )
  for (const source of usable) {
    fonts.push(
      ...source.faces.map((face) => ({
        ...face.measurement,
        family: source.sourceFamily,
      }))
    )
    for (const original of input.fonts.filter(
      (font) =>
        lower(font.family) === lower(source.sourceFamily) &&
        font.synthesis === `oblique` &&
        font.style === `italic`
    )) {
      const parent = source.faces.find(
        (face) =>
          face.source.resource === original.resource &&
          face.source.weight === original.weight &&
          face.source.style === `normal`
      )
      if (
        parent &&
        !source.faces.some(
          (face) =>
            face.source.weight === original.weight &&
            face.source.style === `italic`
        )
      )
        fonts.push({
          ...original,
          family: source.sourceFamily,
          resource: parent.resource,
          unitsPerEm: parent.measurement.unitsPerEm,
        })
    }
  }
  return { fonts, usable }
}

// Parse the public resolved family helper semantically. Quoting, escapes and
// identifier whitespace may differ; a quoted named "serif" is not the generic.
export const genericFamilies = new Set([
  `serif`,
  `sans-serif`,
  `monospace`,
  `cursive`,
  `fantasy`,
  `system-ui`,
  `ui-serif`,
  `ui-sans-serif`,
  `ui-monospace`,
  `ui-rounded`,
  `emoji`,
  `math`,
  `fangsong`,
])
export function familyNames(value: string) {
  return postcss.list.comma(value).map((part) => {
    const quoted = part.startsWith(`"`) || part.startsWith(`'`)
    const text = quoted ? part.slice(1, -1) : part.replace(/\s+/g, ` `)
    const name = text
      .replace(
        /\\([0-9a-f]{1,6})(?:[\t\n\r\f ]|$)?|\\([^\n\r\f])/gi,
        (_all, hex: string, escaped: string) => {
          if (!hex) return escaped
          const point = parseInt(hex, 16)
          return String.fromCodePoint(
            point > 0 &&
              point <= 0x10ffff &&
              !(point >= 0xd800 && point <= 0xdfff)
              ? point
              : 0xfffd
          )
        }
      )
      .toLowerCase()
    return { name, generic: !quoted && genericFamilies.has(name) }
  })
}
