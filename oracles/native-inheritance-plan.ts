export const nativeInheritanceHistories: readonly NativeInheritanceHistory[] = (
  [`ssr`, `csr`] as const
).flatMap((receiver) =>
  ([`viewport`, `container`] as const).flatMap((axis) =>
    [false, true].flatMap((reverse) =>
      ([`source-code-pro`, `space-mono`] as const).flatMap((code) =>
        ([16, 18.5] as const).flatMap((base) =>
          ([0, 3] as const).map((depth) => ({
            receiver,
            axis,
            reverse,
            code,
            base,
            depth,
          }))
        )
      )
    )
  )
)

export type NativeInheritanceHistory = {
  receiver: `ssr` | `csr`
  axis: `viewport` | `container`
  reverse: boolean
  code: `source-code-pro` | `space-mono`
  base: 16 | 18.5
  depth: 0 | 3
}
export type NativeInheritanceTarget = {
  id: string
  role: `body` | `heading`
  context: `body` | `code`
  parent: `plain` | `em` | `strong` | `b` | `strong-em`
  tag: `em` | `i` | `strong` | `b` | `code`
  merger?: `code-on-em` | `em-on-code`
}
export const nativeInheritanceTargets: readonly NativeInheritanceTarget[] = [
  ...([`body`, `heading`] as const).flatMap((role) =>
    ([`body`, `code`] as const).flatMap((context) =>
      ([`plain`, `em`, `strong`, `b`, `strong-em`] as const).flatMap((parent) =>
        ([`em`, `i`, `strong`, `b`] as const).map((tag) => ({
          id: `${role}/${context}/${parent}/${tag}`,
          role,
          context,
          parent,
          tag,
        }))
      )
    )
  ),
  ...([`body`, `heading`] as const).flatMap((role) =>
    ([`plain`, `em`] as const).flatMap((parent) =>
      ([`code-on-em`, `em-on-code`] as const).map((merger) => ({
        id: `${role}/merger/${parent}/${merger}`,
        role,
        context: `code` as const,
        parent,
        tag: merger === `code-on-em` ? (`em` as const) : (`code` as const),
        merger,
      }))
    )
  ),
]
export const nativeInheritanceFrames = [
  ...[599, 600, 601, 899, 900, 901, 899, 601, 600, 599].map((width) => ({
    version: 0 as const,
    width,
  })),
  { version: 1 as const, width: 599 },
  { version: 1 as const, width: 900 },
  { version: 1 as const, width: 599 },
  { version: 0 as const, width: 599 },
]
// These are authored inputs, not expected observations or production defaults.
export function nativeInheritanceConfig(
  h: NativeInheritanceHistory,
  version: 0 | 1
) {
  const families = h.reverse
    ? [`literata`, `josefin-sans`]
    : [`josefin-sans`, `literata`]
  const base = h.base + version * 0.5
  return {
    baseFontSize: `${base}px`,
    scaleRatio: 2,
    baseLineHeight: 1.45,
    headerLineHeight: 1.1,
    bodyFontFamily: [families[0]],
    headerFontFamily: [families[1]],
    codeFontFamily: [h.code],
    bodyWeight: 400,
    headerWeight: 700,
    boldWeight: 700,
    profile: h.depth
      ? { above: 1.9, below: 0.68, bleed: 0.75 }
      : { above: 1.3, below: 0.3, bleed: 2 },
    responsive: {
      ...(h.axis === `container` ? { container: `article` } : {}),
      breakpoints: [
        {
          minWidth: 600,
          options: {
            baseFontSize: `${base + 2}px`,
            bodyFontFamily: [families[1]],
            headerFontFamily: [families[0]],
            bodyWeight: 700,
            headerWeight: 400,
          },
        },
        {
          minWidth: 900,
          options: { scaleRatio: 1.5, bodyWeight: 400, headerWeight: 700 },
        },
      ],
    },
  }
}
export function nativeInheritanceParentTags(
  parent: NativeInheritanceTarget[`parent`]
) {
  return parent === `plain`
    ? []
    : parent === `strong-em`
      ? [`strong`, `em`]
      : [parent]
}
