/**
 * The default font: the system font stack, sized to Inter's x-height.
 *
 * ```ts
 * new Typography({}).fontFamily()
 * // → -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, …
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03: a theme that
 * names no font gets the system font stack, still matching Inter's size. The
 * stack is GitHub's (Primer) system stack with the Linux and Android entries
 * of the WordPress / systemfontstack.com stack. It has no `system-ui`, which
 * selects CJK UI fonts on Windows in CJK locales. The browser picks the font,
 * so `font-size-adjust` scales whichever it picks to Inter's x-height; sizes
 * are Inter's (scale 1).
 */
import { systemFaceFamily, systemFaces } from "./fallback-faces"
import { interXRatio } from "./font-normalization"

export const systemFontStack: readonly string[] = [
  `-apple-system`,
  `BlinkMacSystemFont`,
  `Segoe UI`,
  `Roboto`,
  `Noto Sans`,
  `Ubuntu`,
  `Cantarell`,
  `Helvetica Neue`,
  `Helvetica`,
  `Liberation Sans`,
  `Arial`,
  `sans-serif`,
  `Apple Color Emoji`,
  `Segoe UI Emoji`,
  `Noto Color Emoji`,
]

/** Keywords that must stay unquoted to select the system font. */
export const systemFontKeywords = new Set([
  `-apple-system`,
  `blinkmacsystemfont`,
])

/** font-size-adjust that gives any system font Inter's x-height. */
export const systemFontSizeAdjust = `ex-height ${interXRatio.toFixed(6)}`

/** Whether a role's families are the system stack (default or written out). */
export const isSystemStack = (names: readonly string[]) =>
  names.length === systemFontStack.length &&
  names.every((n, i) => n.toLowerCase() === systemFontStack[i].toLowerCase())

const quoted = (names: readonly string[]) =>
  names
    .map((n) =>
      systemFontKeywords.has(n.toLowerCase()) || n === `sans-serif`
        ? n
        : JSON.stringify(n)
    )
    .join(`, `)

/**
 * The font-family a system role renders: the stack with the library's exact
 * faces after the Apple keywords. Decision 2026-12-03 (option B2): Firefox,
 * whose font-size-adjust rounds to whole pixels, renders without the Apple
 * keywords and without font-size-adjust, so every face it uses is exact; on
 * macOS it shows Helvetica Neue instead of SF Pro.
 */
export function systemFamily(engine: `default` | `firefox` = `default`) {
  const [apple, blink, ...rest] = systemFontStack
  return quoted([
    ...(engine === `firefox` ? [] : [apple, blink]),
    systemFaceFamily,
    ...rest,
  ])
}

/** Inherited custom properties the system roles read; Firefox overrides them. */
export const systemFamilyProperty = `--type-system-family`
export const systemAdjustProperty = `--type-system-size-adjust`
export const systemFamilyValue = `var(${systemFamilyProperty}, ${systemFamily()})`
export const systemAdjustValue = `var(${systemAdjustProperty}, ${systemFontSizeAdjust})`

/** The system faces and the Firefox override (an engine test: -moz-appearance). */
export function systemFontStyles() {
  return [
    systemFaces(),
    `@supports (-moz-appearance: none) {\n  :root {\n    ${systemFamilyProperty}: ${systemFamily(`firefox`)};\n    ${systemAdjustProperty}: none;\n  }\n}`,
  ].join(`\n`)
}
