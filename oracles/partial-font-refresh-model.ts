export type PartialFontHistory = {
  font: `playfair-display` | `work-sans`
  order: `selected-first` | `unrelated-first` | `unrelated-fails`
  dispose: boolean
  lateAdd?: boolean
  attachDuring?: boolean
}

// This model predicts resource states from delivery order, not browser event
// scheduling or production's subscriptions. Equal authored controls owe equal
// correction once their selected face is loaded; disposal owes no correction.
export function partialFontModel(h: PartialFontHistory) {
  const resources = {
    "selected-first": { unrelated: `loading`, ready: `pending` },
    "unrelated-first": { unrelated: `loaded`, ready: `fulfilled` },
    "unrelated-fails": { unrelated: `error`, ready: `fulfilled` },
  } as const
  return {
    tolerance: 0.01,
    ...resources[h.order],
    disposed: h.dispose,
    lateAdd: Boolean(h.lateAdd),
    attachDuring: Boolean(h.attachDuring),
  }
}
