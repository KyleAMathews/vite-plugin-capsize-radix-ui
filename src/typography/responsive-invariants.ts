import type { StyleRules } from "./typography"
type Footprint = [selector: string, value: string][]
const footprints = (rules: StyleRules) => {
  const result = new Map<string, Footprint>()
  for (const [selector, style] of Object.entries(rules))
    for (const [property, value] of Object.entries(style)) {
      if (!property.startsWith(`--`)) continue
      const entries = result.get(property) ?? []
      entries.push([selector, value])
      result.set(property, entries)
    }
  return result
}
/** Keep each complete constant custom-property footprint on its original base elements. */
export function omitRepeatedCustomProperties(
  snapshots: readonly StyleRules[]
): StyleRules[] {
  if (snapshots.length < 2) return [...snapshots]
  const collected = snapshots.map(footprints)
  const invariant = new Set(
    [...collected[0]]
      .filter(([property, base]) =>
        collected.slice(1).every((properties) => {
          const patch = properties.get(property)
          return (
            patch?.length === base.length &&
            base.every(
              ([selector, value], index) =>
                patch[index][0] === selector && patch[index][1] === value
            )
          )
        })
      )
      .map(([property]) => property)
  )
  return snapshots.map((rules, index) =>
    index === 0
      ? rules
      : Object.fromEntries(
          Object.entries(rules).flatMap(([selector, style]) => {
            const remaining = Object.fromEntries(
              Object.entries(style).filter(
                ([property]) => !invariant.has(property)
              )
            )
            return Object.keys(remaining).length || !Object.keys(style).length
              ? [[selector, remaining]]
              : []
          })
        )
  )
}
