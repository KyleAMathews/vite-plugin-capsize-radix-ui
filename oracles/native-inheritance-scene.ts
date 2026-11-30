import type * as ReactTypes from "react"
import type * as MuiTypes from "@mui/material"
import type * as RadixTypes from "@radix-ui/themes"
export interface NativeInheritanceHost {
  React: typeof ReactTypes
  MText: ReactTypes.ComponentType<
    MuiTypes.TypographyProps & {
      component: ReactTypes.ElementType
      [key: `data-${string}`]: string | undefined
    }
  >
  Code: typeof RadixTypes.Code
  Em: typeof RadixTypes.Em
}
import {
  nativeInheritanceTargets,
  nativeInheritanceParentTags,
  type NativeInheritanceHistory,
} from "./native-inheritance-plan"

export const inheritanceText = `Agypqj`
export const inheritanceShape = {
  letterSpacing: `normal`,
  wordSpacing: `normal`,
  textTransform: `none`,
  fontStretch: `normal`,
  fontKerning: `normal`,
  fontVariantLigatures: `normal`,
  fontVariant: `normal`,
  fontFeatureSettings: `normal`,
  fontVariationSettings: `normal`,
  fontOpticalSizing: `none`,
  fontSynthesis: `none`,
  direction: `ltr`,
  writingMode: `horizontal-tb`,
} satisfies ReactTypes.CSSProperties
// This is host-only scene construction. No production typography calculation,
// expected face, expected advance or semantic judgment belongs here.
export function inheritanceScene(
  host: NativeInheritanceHost,
  h: NativeInheritanceHistory,
  rootProps: Record<string, unknown>
) {
  const { React, MText, Code, Em } = host,
    el = React.createElement
  const leaf = (id: string, target: string, part: string) =>
    el(
      `span`,
      {
        "data-inheritance-sample": id,
        "data-target": target,
        "data-part": part,
        style: inheritanceShape,
      },
      inheritanceText
    )
  const targets = nativeInheritanceTargets.map((t) => {
    let continuation: ReactTypes.ReactElement = el(
      `code`,
      null,
      leaf(t.id + `/continuation`, t.id, `continuation`)
    )
    for (let n = 0; n < h.depth; n++)
      continuation = el(`sub`, { style: { fontSize: `75%` } }, continuation)
    let target: ReactTypes.ReactElement = el(
      MText,
      { variant: `inherit`, component: t.tag, "data-native-target": t.id },
      leaf(t.id, t.id, `primary`),
      ` `,
      continuation
    )
    if (t.merger === `code-on-em`) target = el(Code, { asChild: true }, target)
    if (t.merger === `em-on-code`) target = el(Em, { asChild: true }, target)
    if (t.context === `code` && !t.merger) target = el(`code`, null, target)
    for (const tag of [...nativeInheritanceParentTags(t.parent)].reverse())
      target = el(tag, null, target)
    return el(
      MText,
      {
        key: t.id,
        variant: t.role === `body` ? `body1` : `h1`,
        component: t.role === `body` ? `p` : `h1`,
        "data-source-role": t.role,
      },
      target
    )
  })
  const lines = [`body`, `heading`].map((role) =>
    el(
      MText,
      {
        key: `line-` + role,
        variant: role === `body` ? `body1` : `h1`,
        component: role === `body` ? `p` : `h1`,
        "data-line-role": role,
      },
      ...[0, 1].flatMap((index) => [
        index ? el(`br`, { key: `br` }) : null,
        el(
          `span`,
          {
            "data-line-marker": role + `-` + index,
            key: index,
            style: inheritanceShape,
          },
          inheritanceText
        ),
      ])
    )
  )
  return el(
    `div`,
    { ...rootProps, "data-inheritance-root": `` },
    ...targets,
    ...lines
  )
}
export const inheritanceMuiCases = [
  ...nativeInheritanceTargets.map((t) => ({
    variant: `inherit`,
    component: t.tag,
  })),
  { variant: `body1`, component: `p` },
  { variant: `h1`, component: `h1` },
]
