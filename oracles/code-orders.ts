// All distinct orderings of two substitution boundaries, one emphasis change,
// and the compiler-owned reduced role. Every receiving scene mounts all orders.
const singleOrders = ([`strong`, `em`] as const).flatMap((emphasis) =>
  Array.from({ length: 4 }, (_, reducedAt) =>
    Array.from({ length: 4 }, (_, emphasisAt) => ({ reducedAt, emphasisAt }))
      .filter(({ reducedAt, emphasisAt }) => reducedAt !== emphasisAt)
      .map(({ reducedAt, emphasisAt }) => ({
        id: `${emphasis === `em` ? `italic` : `strong`}-order-${reducedAt}-${emphasisAt}`,
        emphasis,
        steps: Array.from({ length: 4 }, (_, i) =>
          i === reducedAt ? `reduce` : i === emphasisAt ? emphasis : `code`
        ),
      }))
  ).flat()
)

// Both emphasis changes can cross either substitution/reduction boundary.
const permutations = (items: string[]): string[][] =>
  items.length === 0
    ? [[]]
    : items.flatMap((item, i) =>
        permutations(items.filter((_, j) => j !== i)).map((rest) => [
          item,
          ...rest,
        ])
      )
const combinedOrders = [
  ...new Set(
    permutations([`code`, `code`, `strong`, `em`, `reduce`]).map((steps) =>
      JSON.stringify(steps)
    )
  ),
].map((key, i) => ({
  id: `both-order-${i}`,
  emphasis: `strong-em` as const,
  steps: JSON.parse(key) as string[],
}))
export const nativeCodeOrders = [
  ...new Set(
    permutations([`code`, `code`, `native`, `reduce`]).map((steps) =>
      JSON.stringify(steps)
    )
  ),
].map((key, i) => ({
  id: `native-order-${i}`,
  emphasis: `native` as const,
  steps: JSON.parse(key) as string[],
}))
export const codeOrders = [...singleOrders, ...combinedOrders]
