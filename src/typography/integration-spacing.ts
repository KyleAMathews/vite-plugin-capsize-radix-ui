/** Host spacing is scaled uniformly: native 16px becomes one normalized body size. */
export function integrationSpacingUnit(rhythm: number, density = 1): number {
  return (rhythm * density) / 16
}

/** Preserve Radix Themes' native nonlinear scale. */
export function radixSpacing(
  rhythm: number,
  density = 1
): Record<string, string> {
  const unit = integrationSpacingUnit(rhythm, density)
  return Object.fromEntries(
    [4, 8, 12, 16, 24, 32, 40, 48, 64].map((px, i) => [
      `--space-${i + 1}`,
      `${px * unit}px`,
    ])
  )
}

/** Shared app spacing and prose relationships, in reference CSS pixels. */
export function typographySpacing(
  rhythm: number,
  blockMarginBottom: number,
  density = 1
): Record<string, string> {
  return {
    ...Object.fromEntries(
      Object.entries(radixSpacing(rhythm, density)).map(([name, value]) => [
        name.replace(`--space-`, `--type-space-`),
        value,
      ])
    ),
    "--type-rhythm": `${rhythm}px`,
    "--type-block-gap": `${rhythm * blockMarginBottom}px`,
    "--type-list-item-gap": `${(rhythm * blockMarginBottom) / 2}px`,
    "--type-list-indent": `${1.5 * rhythm}px`,
    "--type-blockquote-inset": `${1.5 * rhythm}px`,
  }
}
