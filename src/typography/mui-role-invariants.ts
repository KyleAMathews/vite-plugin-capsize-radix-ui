type Styles = Record<string, unknown>
const record = (value: unknown): value is Styles =>
  !!value &&
  typeof value === `object` &&
  (Object.getPrototypeOf(value) === Object.prototype ||
    Object.getPrototypeOf(value) === null)

/** Keep base expressions on their original element; trim only equal query copies. */
export function createMuiRolePruner(snapshots: readonly Styles[]) {
  const values = new Map<string, Set<unknown>>()
  let opaque = false
  function scan(style: Styles) {
    for (const [key, value] of Object.entries(style)) {
      if (key.startsWith(`--`)) {
        const found = values.get(key) ?? new Set()
        found.add(value)
        values.set(key, found)
      }
      if (record(value)) {
        // Layers group declarations without adding a condition. Scalar native
        // roles have no nested query; keep conditional or unknown rules opaque.
        if (key.startsWith(`@`) && !key.startsWith(`@layer `)) opaque = true
        scan(value)
      } else if (
        (value !== null && typeof value === `object`) ||
        typeof value === `function`
      )
        opaque = true
    }
  }
  snapshots.forEach(scan)
  const invariant = new Set(
    [...values]
      .filter(([, seen]) => seen.size === 1 && typeof [...seen][0] === `string`)
      .map(([name]) => name)
  )
  function prune(base: unknown, patch: Styles): Styles {
    if (opaque) return patch
    const witness = record(base) ? base : {}
    return Object.fromEntries(
      Object.entries(patch).flatMap(([key, value]) => {
        if (
          invariant.has(key) &&
          Object.prototype.hasOwnProperty.call(witness, key) &&
          witness[key] === value
        )
          return []
        return [[key, record(value) ? prune(witness[key], value) : value]]
      })
    )
  }
  return prune
}
