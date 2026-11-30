/** A length expression whose dependency is retained until a context is selected. */
export interface Quantity {
  readonly basis: `body` | `role` | `rhythm` | `px`
  readonly value: number
}

/** Multiples of the selected context's familiar reference body size. */
export function bodySize(value = 1): Quantity {
  return { basis: `body`, value }
}

/** Multiples of the selected role's reference size, before font normalization. */
export function roleSize(value = 1): Quantity {
  return { basis: `role`, value }
}

/** General spacing: multiples of the context's normalized body size. */
export function rhythm(value = 1): Quantity {
  return { basis: `rhythm`, value }
}

/** Fixed CSS pixels, independent of text size and line height. */
export function px(value: number): Quantity {
  return { basis: `px`, value }
}

export function resolveQuantity(
  quantity: Quantity,
  bases: { body: number; role: number; rhythm: number | null }
): number | null {
  const basis = { ...bases, px: 1 }[quantity.basis]
  return basis === null ? null : quantity.value * basis
}
