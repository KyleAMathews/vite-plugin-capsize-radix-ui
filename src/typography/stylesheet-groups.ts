type Style = Record<string, string>
type Rule = [selector: string, style: Style]
type Rules = Record<string, Style>

// Equal custom-property values can share their original matching elements.
// The established ratio partition also permits equal values across owner runs.
const closedRatios = new Set(
  [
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
  ].map((name) => `--type-sub-code-` + name + `-ratio`)
)
const supported = new Set([`:scope`, `:is`, `:where`, `:not`])

// The scalar producer's current candidate selectors use this restricted
// grammar. Unknown/escaped/attribute/nesting syntax stays in separate rules;
// this is not an arbitrary-CSS compatibility parser.
function selectorFeatures(selector: string): string | undefined {
  if (
    !selector.startsWith(`:scope`) ||
    /[^a-zA-Z0-9_:.,()\s>*+~-]/.test(selector)
  )
    return undefined
  const features = [...new Set(selector.match(/::?[\w-]+/g) ?? [])].sort()
  return features.every((feature) => supported.has(feature))
    ? features.join(`,`)
    : undefined
}
function serialize(entries: Rule[]): string {
  return entries
    .map(
      ([selector, style]) =>
        selector +
        ` {\n` +
        Object.entries(style)
          .map(([property, value]) => `  ` + property + `: ` + value + `;`)
          .join(`\n`) +
        `\n}`
    )
    .join(`\n\n`)
}

/** Factor a generated flat snapshot without moving declarations to ancestors. */
export function serializeStylesheetRules(rules: Rules): string {
  const entries = Object.entries(rules)
  const features = entries.map(([selector]) => selectorFeatures(selector))
  const groups = new Map<string, { indices: number[]; style: Style }>()
  const properties = new Set(
    entries.flatMap(([, style]) =>
      Object.keys(style).filter((property) => property.startsWith(`--`))
    )
  )
  for (const property of properties) {
    const indices = entries.flatMap(([, style], index) =>
      Object.prototype.hasOwnProperty.call(style, property) ? [index] : []
    )
    // Moving a declaration to its first owner must not cross a different
    // value of that property, including owners with unsupported selectors.
    // Existing source/code ratios retain their established partition proof.
    const partitions = new Map<string, number[]>()
    let previousValue: string | undefined
    let run = -1
    for (const index of indices) {
      const value = entries[index][1][property]
      if (value !== previousValue) run++
      previousValue = value
      const feature = features[index]
      if (feature === undefined) continue
      const key = JSON.stringify([
        feature,
        value,
        closedRatios.has(property) ? 0 : run,
      ])
      const partition = partitions.get(key) ?? []
      partition.push(index)
      partitions.set(key, partition)
    }
    for (const partition of partitions.values()) {
      if (partition.length < 2) continue
      const key = partition.join(`,`)
      const group = groups.get(key) ?? { indices: partition, style: {} }
      group.style[property] = entries[partition[0]][1][property]
      groups.set(key, group)
    }
  }
  const original = serialize(entries)
  if (!groups.size) return original
  const remaining: Rule[] = entries.map(([selector, style]) => [
    selector,
    { ...style },
  ])
  const insertions: Rule[][] = entries.map(() => [])
  for (const { indices, style } of groups.values()) {
    // Ordinary comma branches keep their original specificity and declarations
    // still resolve var() on each original matching element.
    insertions[indices[0]].push([
      indices.map((i) => entries[i][0]).join(`,\n`),
      style,
    ])
    for (const index of indices)
      for (const property of Object.keys(style))
        delete remaining[index][1][property]
  }
  const grouped = serialize(
    remaining.flatMap(([selector, style], index): Rule[] => [
      ...insertions[index],
      ...(Object.keys(style).length || !Object.keys(entries[index][1]).length
        ? [[selector, style] as Rule]
        : []),
    ])
  )
  return grouped.length < original.length ? grouped : original
}
