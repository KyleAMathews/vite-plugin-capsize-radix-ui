import { appearance, cases as codeCases } from "./utility-code-pilot-model.mjs"
import {
  nativeOrder,
  requestsFor,
  requestState,
  widthsFor,
} from "./utility-code-plan.mjs"
export { appearance }
// Emphasis keeps the font designer's sizing: strong, em and font-medium
// render at the em of the role's upright base face, and inline code inside
// them matches the emphasized face's lowercase at that em. Decision by Kyle Mathews (GitHub
// KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font
// designer's sizing; emphasis inherits the surrounding size, and only each
// role's base face is normalized.
export function prediction(anchors, h) {
  const face = (family, weight, style) => {
    const result = anchors.find(
      (f) => f.family === family && f.weight === weight && f.style === style
    )
    if (!result)
      throw Error(`Missing exact trusted face ` + [family, weight, style])
    return result
  }
  const exact = (request, weight, style) =>
    request.scope === `foreign` ||
    h.metadata === `all` ||
    (h.metadata === `partial` && weight === 400 && style === `normal`)
  return widthsFor(h).map((width) => ({
    width,
    roles: requestsFor(h).map((request) => {
      const role = requestState(width, request),
        source = face(role.family, role.weight, `normal`),
        base = face(role.family, role.baseWeight, `normal`),
        paths =
          request.paths === `short`
            ? codeCases.filter((c) => [`plain`, `nested`].includes(c.id))
            : codeCases
      return {
        id: request.id,
        request,
        area: request.scope,
        medium: request.medium,
        role,
        source,
        sourceExact: exact(request, role.weight, `normal`),
        line: role.nominal * role.leading,
        sourceVariants: [
          [`normal`, role.weight, `normal`],
          [`strong`, 700, `normal`],
          [`em`, role.weight, `italic`],
        ].map(([kind, weight, style]) => {
          const f = face(role.family, weight, style)
          return {
            kind,
            face: f,
            exact: exact(request, weight, style),
            physical: appearance(role.nominal, base),
          }
        }),
        cases: paths.map((c) => {
          const weight = c.path.includes(`strong`) ? 700 : role.weight,
            style = c.path.includes(`em`) ? `italic` : `normal`,
            reduced = c.path.filter((x) => x === `sub`).length,
            nominal = role.nominal * Math.pow(0.75, reduced),
            s = face(role.family, weight, style),
            code = face(`source-code-pro`, weight, style),
            physical =
              (((appearance(nominal, base) * s.xHeight) / s.unitsPerEm) *
                0.92 *
                code.unitsPerEm) /
              code.xHeight
          return {
            ...c,
            weight,
            style,
            reduced,
            nominal,
            source: s,
            code,
            exact: exact(request, weight, style),
            physical,
            advance: (physical * code.xAdvance) / code.unitsPerEm,
          }
        }),
      }
    }),
  }))
}
export const states = [
  `all`,
  `none`,
  `partial`,
  `pilot-retained`,
  `native-md`,
  `native-2xl`,
  `source-change-return`,
  `normal-medium`,
  `nested-code-emphasis-reduction`,
  `foreign-portal`,
  ...Object.keys({
    xs: 0,
    sm: 0,
    base: 0,
    lg: 0,
    xl: 0,
    "2xl": 0,
    "3xl": 0,
    "4xl": 0,
    "5xl": 0,
    "6xl": 0,
    "7xl": 0,
    "8xl": 0,
    "9xl": 0,
  }).map((n) => `step/` + n),
  ...[`sm`, `md`, `lg`, `xl`, `2xl`].flatMap((p) =>
    [`before`, `at`, `after`].map((b) => `prefix/` + p + `/` + b)
  ),
  ...nativeOrder
    .slice(0, -1)
    .map((n, i) => `adjacent/` + n + `+` + nativeOrder[i + 1]),
  `overlap/base`,
  `overlap/md`,
  `class-order/forward`,
  `class-order/reverse`,
  `sheet-order/outer-first`,
  `sheet-order/outer-last`,
  `nested-own-source`,
]
export function reached(h, trace) {
  const out = trace.find((e) => e.checkpoint === `received`)?.value
  if (out?.kind !== `returned`) return []
  const widths = out.frames.map((f) => f.width),
    first = out.frames[0],
    ids = new Set(first.specimens.map((s) => s.id)),
    tags = [h.metadata]
  if (!h.coverage) tags.push(`pilot-retained`)
  if (widths.includes(768)) tags.push(`native-md`)
  if (widths.includes(1536)) tags.push(`native-2xl`)
  if (
    widths[0] === widths.at(-1) &&
    widths.some((w) => w >= 960) &&
    widths.some((w) => w < 960)
  )
    tags.push(`source-change-return`)
  if (ids.has(`main-regular`) && ids.has(`main-medium`))
    tags.push(`normal-medium`)
  if (
    first.specimens.some((s) =>
      s.code.some((c) => c.id.endsWith(`/sub-after`))
    ) &&
    first.specimens.some((s) => s.code.some((c) => c.id.endsWith(`/combined`)))
  )
    tags.push(`nested-code-emphasis-reduction`)
  if (ids.has(`portal-regular`) && ids.has(`foreign-regular`))
    tags.push(`foreign-portal`)
  for (const id of ids)
    if (
      id.startsWith(`step/`) ||
      id.startsWith(`overlap/`) ||
      id.startsWith(`adjacent/`)
    )
      tags.push(id)
  for (const [p, t] of Object.entries({
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    "2xl": 1536,
  }))
    if (ids.has(`prefix/` + p)) {
      if (widths.includes(t - 1)) tags.push(`prefix/` + p + `/before`)
      if (widths.includes(t)) tags.push(`prefix/` + p + `/at`)
      if (widths.includes(t + 1)) tags.push(`prefix/` + p + `/after`)
    }
  if (h.coverage) {
    const overlap = first.specimens.find((s) => s.id === `overlap/base`),
      wanted =
        h.classOrder === `reverse` ? `text-sm text-xs` : `text-xs text-sm`
    if (overlap?.className === wanted) tags.push(`class-order/` + h.classOrder)
    const order = out.assetReceipt.styles.map((s) => s.id)
    if (order.indexOf(`active`) < order.indexOf(`foreign`))
      tags.push(`sheet-order/outer-first`)
    else if (order.indexOf(`foreign`) < order.indexOf(`active`))
      tags.push(`sheet-order/outer-last`)
    if (
      first.specimens.find((s) => s.id === `nested/inner`)?.parentId ===
      `nested/outer`
    )
      tags.push(`nested-own-source`)
  }
  return tags
}
