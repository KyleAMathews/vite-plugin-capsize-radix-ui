import { radixButtonSourceQueries } from "./native-control-source"
type CodeCaptureRules = Record<string, Record<string, string>>
const captureVariants = [
  `normal`,
  `bold`,
  `italic`,
  `bold-italic`,
  `regular`,
  `regular-italic`,
  `light`,
  `light-italic`,
  `medium`,
  `medium-italic`,
  `button`,
  `button-italic`,
  `button-bold`,
  `button-bold-italic`,
] as const
const pixelLength = /^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?px$/i

// A scalar source capture still computes as a registered length on its original
// matching element. Only its reference operand becomes a small local binding.
// Relative1em reductions, weight aliases and incomplete blocks stay untouched.
function bindCodeCaptures(rules: CodeCaptureRules): CodeCaptureRules {
  return Object.fromEntries(
    Object.entries(rules).map(([selector, original]) => {
      if (selector.startsWith(`@`)) return [selector, original]
      const captures = captureVariants.map(
        (name) => original[`--type-code-${name}-size`]
      )
      if (captures.some((value) => value === undefined))
        return [selector, original]
      let reference = original[`--type-reference-size`]
      if (
        !reference ||
        !pixelLength.test(reference) ||
        !captures.every((value) => pixelLength.test(value)) ||
        !captureVariants.every((name) =>
          Number.isFinite(Number(original[`--type-source-code-${name}-ratio`]))
        )
      ) {
        const matches = captures.map((value, index) =>
          value.match(
            new RegExp(
              `^calc\\(([-+0-9.eE]+px) \\* var\\(--type-source-code-${captureVariants[index]}-ratio\\)\\)$`
            )
          )
        )
        if (
          !matches.every(Boolean) ||
          !matches.every((match) => match![1] === matches[0]![1])
        )
          return [selector, original]
        reference = matches[0]![1]
      }
      return [
        selector,
        {
          ...original,
          "--type-code-capture-reference": reference,
          ...Object.fromEntries(
            captureVariants.map((name) => [
              `--type-code-${name}-size`,
              `calc(var(--type-code-capture-reference) * var(--type-source-code-${name}-ratio))`,
            ])
          ),
        },
      ]
    })
  )
}

import { omitRepeatedCustomProperties } from "./responsive-invariants"
import type { Typography, StylesheetOptions } from "./typography"
import { unnestedRules } from "./stylesheet-shape"
import { scalarStylesheet, themeStyleHookKeys } from "./internal-symbols"
import { scopeStyles } from "./scope-styles"
import { serializeStylesheetRules } from "./stylesheet-groups"
import { portableBlockStylesheet, blockFontFamilies } from "./portable-block"

export { scalarStylesheet }

/**
 * The theme's selector rules, read through its public toJSON() as before faces
 * joined the JSON, so a subclass that overrides toJSON still shapes toString().
 * The `@font-face N` keys and the nested at-rule keys (the engine-conditional
 * rules written with the faces) are dropped: the emitters write faces and
 * their rules themselves.
 */
const selectorRules = (theme: Typography, options: StylesheetOptions) => {
  const sheet = unnestedRules(theme.toJSON(options)),
    // typography.js hook rules: toString() writes them after the theme's own.
    hooks =
      theme[themeStyleHookKeys]?.get(options.scope ?? `.typography`) ??
      new Set<string>()
  return Object.fromEntries(
    Object.entries(sheet).filter(
      ([key]) => !key.startsWith(`@font-face `) && !hooks.has(key)
    )
  )
}

function renderSnapshot(
  theme: Typography,
  rules: CodeCaptureRules,
  portable: string,
  options?: StylesheetOptions
) {
  if (!Object.keys(rules).length) return ``
  return scopeStyles(
    options?.scope ?? `.typography`,
    [
      serializeStylesheetRules(rules),
      portable,
      options?.adapter === `radix` ? radixButtonSourceQueries(theme) : ``,
    ]
      .filter(Boolean)
      .join(`\n\n`)
  )
}

/** Serialize one scalar snapshot; callers own responsive scheduling. */
export function renderScalarStylesheet(
  theme: Typography,
  options?: StylesheetOptions
) {
  const portable = portableBlockStylesheet(
    theme,
    bindCodeCaptures(selectorRules(theme, { ...options, scope: `:scope` }))
  )
  return renderSnapshot(theme, portable.rules, portable.css, options)
}

/** Serialize a complete responsive sequence; constant fields stay on base elements. */
export function renderStylesheetSnapshots(
  themes: readonly Typography[],
  options?: StylesheetOptions
) {
  const force = themes.some((theme) => theme[blockFontFamilies]() !== undefined)
  const portable = themes.map((theme) =>
    portableBlockStylesheet(
      theme,
      bindCodeCaptures(selectorRules(theme, { ...options, scope: `:scope` })),
      force
    )
  )
  return omitRepeatedCustomProperties(portable.map((p) => p.rules)).map(
    (rules, index) =>
      renderSnapshot(themes[index], rules, portable[index].css, options)
  )
}
