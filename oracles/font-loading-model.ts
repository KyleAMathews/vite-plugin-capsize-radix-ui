/**
 * Movement cost between two loading snapshots, and the independent facts the
 * font-loading laws compare it with.
 *
 * ```ts
 * cost(fallback, loaded) // → { vertical: 3.1, horizontal: 0.07, rewrap: 9 }
 * better(a, b)           // → true when a moves less than b, vertical first
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-01: font loading is
 * an optimization problem. Vertical movement first; then the mean per-glyph
 * advance error; rewrapped lines break ties.
 */
import { entireMetricsCollection } from "@capsizecss/metrics/entireMetricsCollection"
import type { Snapshot } from "./font-loading-driver"

export interface Cost {
  /** Largest move of any block top, height or first baseline, or control top or height (px). */
  vertical: number
  /** Sum of per-word width changes over the loaded widths: mean per-glyph advance error. */
  horizontal: number
  /** Words of the wrapping paragraph that changed line. */
  rewrap: number
}

const lineOf = (s: Snapshot, prefix: string) => {
  const tops = s.words.filter((w) => w.id.startsWith(prefix + `-`))
  const rows = [...new Set(tops.map((w) => Math.round(w.top)))].sort(
    (a, b) => a - b
  )
  return new Map(tops.map((w) => [w.id, rows.indexOf(Math.round(w.top))]))
}

export function cost(before: Snapshot, after: Snapshot): Cost {
  // The wrapping paragraph's height follows its line count, which the
  // horizontal terms own; the vertical term keeps its top and first baseline.
  let vertical = 0
  for (const kind of [`blocks`, `controls`] as const)
    for (const a of before[kind]) {
      const b = after[kind].find((x) => x.id === a.id)
      if (!b)
        return { vertical: Infinity, horizontal: Infinity, rewrap: Infinity }
      vertical = Math.max(
        vertical,
        Math.abs(a.top - b.top),
        a.id === `wrap` ? 0 : Math.abs(a.height - b.height),
        a.baseline === null || b.baseline === null
          ? 0
          : Math.abs(a.baseline - b.baseline)
      )
    }
  let moved = 0,
    total = 0
  for (const a of before.words) {
    const b = after.words.find((x) => x.id === a.id)!
    moved += Math.abs(a.width - b.width)
    total += b.width
  }
  const la = lineOf(before, `wrap`),
    lb = lineOf(after, `wrap`)
  let rewrap = 0
  for (const [id, line] of la) if (lb.get(id) !== line) rewrap++
  return { vertical, horizontal: total ? moved / total : 0, rewrap }
}

/**
 * Tolerances. Vertical: one layout unit (1/64 px in Chromium and WebKit, 1/60
 * px in Firefox), so moving less than the measurement resolution is equal and
 * any measurable vertical move outranks every width gain. Horizontal: float
 * noise in summed widths.
 */
export const tolerance = { vertical: 0.02, horizontal: 0.002 }

/**
 * Vertical movement beyond rounding. Every box snaps to whole layout units on
 * its own, and a box's top is the sum of the boxes above it, so a box may move
 * one unit for itself and for each box above it. Returns the largest move
 * past that allowance (0 or less at the optimum) and the box.
 */
export function verticalExcess(before: Snapshot, after: Snapshot) {
  const boxes = [...before.blocks, ...before.controls].sort((a, b) => a.top - b.top)
  let worst = { excess: -Infinity, id: ``, move: 0 }
  for (const [rank, a] of boxes.entries()) {
    const b = [...after.blocks, ...after.controls].find((x) => x.id === a.id)
    if (!b) return { excess: Infinity, id: a.id, move: Infinity }
    const move = Math.max(
      Math.abs(a.top - b.top),
      a.id === `wrap` ? 0 : Math.abs(a.height - b.height),
      a.baseline === null || b.baseline === null ? 0 : Math.abs(a.baseline - b.baseline)
    )
    const excess = move - tolerance.vertical * (rank + 1)
    if (excess > worst.excess) worst = { excess, id: a.id, move }
  }
  return worst
}

/** Lexicographic: vertical, then horizontal, then rewrap. */
export function better(a: Cost, b: Cost) {
  if (a.vertical < b.vertical - tolerance.vertical) return true
  if (a.vertical > b.vertical + tolerance.vertical) return false
  if (a.horizontal < b.horizontal - tolerance.horizontal) return true
  if (a.horizontal > b.horizontal + tolerance.horizontal) return false
  return a.rewrap < b.rewrap
}

/** a is no worse than b within tolerance. */
export const noWorse = (a: Cost, b: Cost) => !better(b, a)

const camel = (s: string) =>
  s
    .replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) =>
      c ? c.toUpperCase() : ``
    )
    .replace(/^./, (c) => c.toLowerCase())

export type GenericClass = `serif` | `sans-serif` | `monospace`
/** A family's generic class from Capsize's published metrics (display and handwriting read as sans-serif). */
export function webClass(family: string): GenericClass {
  const category = (
    entireMetricsCollection as Record<string, { category?: string }>
  )[camel(family)]?.category
  if (!category) throw Error(`setup: no published category for ${family}`)
  return category === `serif` || category === `monospace`
    ? category
    : `sans-serif`
}

/**
 * Generic class of a local fallback font the platform reported. Independent of
 * the library: a fixed table of the system fonts the test platforms ship.
 */
const platformClasses: Record<string, GenericClass> = {
  Times: `serif`,
  "Times New Roman": `serif`,
  "Times New Roman PSMT": `serif`,
  Georgia: `serif`,
  "Liberation Serif": `serif`,
  "DejaVu Serif": `serif`,
  "DejaVu Serif Condensed": `serif`,
  "Noto Serif": `serif`,
  Cambria: `serif`,
  Palatino: `serif`,
  Baskerville: `serif`,
  "New York": `serif`,
  Arial: `sans-serif`,
  "Arial Narrow": `sans-serif`,
  Helvetica: `sans-serif`,
  "Helvetica Neue": `sans-serif`,
  Verdana: `sans-serif`,
  Tahoma: `sans-serif`,
  "Trebuchet MS": `sans-serif`,
  "Segoe UI": `sans-serif`,
  "Liberation Sans": `sans-serif`,
  "Liberation Sans Narrow": `sans-serif`,
  "DejaVu Sans": `sans-serif`,
  "DejaVu Sans Condensed": `sans-serif`,
  "Noto Sans": `sans-serif`,
  Roboto: `sans-serif`,
  Ubuntu: `sans-serif`,
  "Lucida Grande": `sans-serif`,
  ".AppleSystemUIFont": `sans-serif`,
  "SF Pro": `sans-serif`,
  Avenir: `sans-serif`,
  "Avenir Next": `sans-serif`,
  "Courier New": `monospace`,
  Courier: `monospace`,
  Menlo: `monospace`,
  Monaco: `monospace`,
  "SF Mono": `monospace`,
  Consolas: `monospace`,
  "Liberation Mono": `monospace`,
  "DejaVu Sans Mono": `monospace`,
}
export const platformClass = (name: string): GenericClass | undefined =>
  platformClasses[name]
