import { model, type History } from "./surface-input-model"
import { literalSize } from "./font-size-grid-model"
const steps = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2]
const ancestorColor = `rgb(9, 83, 137)`
const generics = new Set([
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
const stack = (names: readonly string[]) =>
  names
    .map((n) => (generics.has(n.toLowerCase()) ? n : JSON.stringify(n)))
    .join(`, `)
const weight = (n: number | string) =>
  n === `normal` ? 400 : n === `bold` ? 700 : Number(n)
export function plan(h: History) {
  const m = model(h),
    // Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: only the
    // plain-CSS adapter supplies typography.js's default when the body color
    // is omitted. Authored inherit and host adapters inherit the host color.
    bodyColor =
      m.adapter === `css` && m.authoredBodyColor === undefined
        ? `hsla(0,0%,0%,0.8)`
        : m.o.bodyColor === `inherit`
          ? ancestorColor
          : m.o.bodyColor,
    headingColor = m.o.headerColor === `inherit` ? bodyColor : m.o.headerColor
  const role = (
    id: string,
    kind: string,
    context: string,
    heading: boolean,
    step: number,
    nativeSize?: number
  ) => ({
    id,
    kind,
    context,
    heading,
    step,
    nativeSize,
    // Every role's reference size is written as a snapped literal (the
    // `--type-reference-size` of block and native rules); the browser's
    // font-size is that literal times the face scale, so the clean reference
    // declares the literal, not the raw scale value.
    size: literalSize(m.size(step)),
    line: heading ? m.heading(step) : m.body(step),
    family: stack(heading ? m.o.headerFontFamily : m.o.bodyFontFamily),
    families: heading ? m.o.headerFontFamily : m.o.bodyFontFamily,
    weight: weight(heading ? m.o.headerWeight : m.o.bodyWeight),
    color: heading ? headingColor : bodyColor,
  })
  const targets = [role(`plain`, `plain`, `root`, false, 0)]
  // h6 is typography.js's scale(-1.5/5), or Radix's token step -1/4 with the
  // Radix adapter. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12:
  // the default scale is typography.js's; Radix's token steps apply only with
  // the Radix adapter.
  const h6 = m.adapter === `radix` ? -0.25 : -1.5 / 5
  for (const context of [`flow`, `prose`]) {
    targets.push(
      role(context + `-body`, `bare-body`, context, false, 0),
      role(context + `-h6`, `bare-h6`, context, true, h6)
    )
    if (m.adapter === `radix`)
      for (let n = 1; n <= 9; n++)
        targets.push(
          role(
            context + `-native-body-` + n,
            `native-body`,
            context,
            false,
            steps[n - 1],
            n
          ),
          role(
            context + `-native-heading-` + n,
            `native-heading`,
            context,
            true,
            steps[n - 1],
            n
          )
        )
  }
  targets.push({
    id: `outside`,
    kind: `outside`,
    context: `outside`,
    heading: false,
    step: 0,
    nativeSize: undefined,
    size: 27,
    line: 27 * 2.3,
    family: `monospace`,
    families: [`monospace`],
    weight: 400,
    color: ancestorColor,
  })
  return { scope: m.scope, adapter: m.adapter, targets }
}

/**
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-04: a role that
 * renders the default system font stack (it names no font) has no font file
 * to predict glyph advances from: the OS picks the font. The surface laws keep
 * every other check for it and skip the predicted advances and the exact-face
 * samples. The stack starts with -apple-system (decision of 2026-12-03).
 */
const predictsAdvance = (families: readonly string[]) =>
  !generics.has(families[0].toLowerCase()) &&
  families[0].toLowerCase() !== `-apple-system`
/**
 * Whether two computed font-family values name the same families. For the
 * default system stack the live family carries the library's exact-face
 * family, Chromium writes BlinkMacSystemFont as system-ui and Firefox drops
 * the Apple keywords (decisions of 2026-12-03), so those names are ignored.
 */
const sameFamily = (families: readonly string[], a: string, b: string) => {
  if (predictsAdvance(families)) return a === b
  const names = (family: string) =>
    family
      .split(`,`)
      .map((n) => n.trim().replace(/^["']|["']$/g, ``))
      .filter(
        (n) =>
          ![
            `Typography system`,
            `-apple-system`,
            `BlinkMacSystemFont`,
            `system-ui`,
          ].includes(n)
      )
      .join(`,`)
  return names(a) === names(b)
}
export { generics, ancestorColor, predictsAdvance, sameFamily }
