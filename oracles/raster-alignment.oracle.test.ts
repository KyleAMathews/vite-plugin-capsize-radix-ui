/**
 * The raster comparisons align by up to one device pixel row or column, and
 * no further. Synthetic rasters exercise the exact comparison code the paint
 * and rendering laws use: native-input's lane comparison and verdict
 * (`compareLanes`, `paintComplete`) and font-rendering's panel height
 * allowance (`readRasterPanels`, `panelHeightTolerance`).
 *
 * ```ts
 * // actual lane = reference shifted down one device row at 1.25x → complete
 * // actual lane = reference shifted down two device rows → incomplete
 * ```
 */
import { createRequire } from "node:module"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { compareLanes, paintComplete, type Raster } from "./raster-alignment"
import { readRasterPanels, panelHeightTolerance } from "./font-rendering-raster"

const require = createRequire(import.meta.url)
const { PNG } = require(`pngjs`) as {
  PNG: {
    new (o: { width: number; height: number }): Raster
    sync: { write(png: Raster): Buffer }
  }
}

const ratios = [1, 1.25, 1.5, 2] as const
type Ratio = (typeof ratios)[number]

/** A white raster `width` x `height` device px. */
const blank = (width: number, height: number): Raster => {
  const png = new PNG({ width, height })
  png.data.fill(255)
  return png
}
const fill = (
  r: Raster,
  x0: number,
  y0: number,
  w: number,
  h: number,
  value = 0
) => {
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++) {
      if (x < 0 || y < 0 || x >= r.width || y >= r.height) continue
      const i = (y * r.width + x) * 4
      r.data[i] = r.data[i + 1] = r.data[i + 2] = value
      r.data[i + 3] = 255
    }
}

/**
 * A glyph-like mark: a stem, a bar and an antialiased (mid-grey) edge, so
 * dark-point counts and ink mass both depend on its position.
 */
const glyph = (r: Raster, x: number, y: number, dpr: number) => {
  const u = Math.max(1, Math.round(2 * dpr))
  fill(r, x, y, 3 * u, 12 * u)
  fill(r, x, y, 10 * u, 2 * u)
  fill(r, x + 6 * u, y + 5 * u, 2 * u, 7 * u)
  fill(r, x + 10 * u, y, 1, 2 * u, 128)
  fill(r, x, y + 12 * u, 3 * u, 1, 128)
}

type PaintCase = {
  kind: `paint`
  name: string
  dpr: Ratio
  dx: number
  dy: number
  /** Device rows removed from the top of the actual mark (an editor clip). */
  clip: number
  /** Judge only a band whose top edge cuts the reference mark's first row. */
  band: boolean
  complete: boolean
}
type PanelCase = {
  kind: `panel`
  name: string
  dpr: Ratio
  /** Device rows the second line of the actual panel moves down. */
  rows: number
  tolerance: number
  allowed: boolean
}
type History = PaintCase | PanelCase

const paintCases: PaintCase[] = ratios.flatMap((dpr) => [
  ...(
    [
      [`aligned`, 0, 0, 0, false, true],
      [`one row down`, 0, 1, 0, false, true],
      [`one row up`, 0, -1, 0, false, true],
      [`one column right`, 1, 0, 0, false, true],
      [`one row and column`, 1, 1, 0, false, true],
      [`one row up at a band edge`, 0, -1, 0, true, true],
      [`two rows down`, 0, 2, 0, false, false],
      [`two columns right`, 2, 0, 0, false, false],
      [`clipped top`, 0, 0, Math.round(8 * dpr), false, false],
    ] as const
  ).map(([name, dx, dy, clip, band, complete]) => ({
    kind: `paint` as const,
    name,
    dpr,
    dx,
    dy,
    clip,
    band,
    complete,
  })),
])

// Panel tolerance: the platform's painted-height tolerance (1px here) plus one
// device row for the second line. The largest allowed whole-row move is
// floor(tolerance·dpr + 1); one more row is a misplacement.
const panelCases: PanelCase[] = ratios.flatMap((dpr) => {
  const allowed = Math.floor(1 * dpr + 1 + 1e-9)
  return [
    { rows: 0, allowed: true },
    { rows: allowed, allowed: true },
    { rows: allowed + 1, allowed: false },
  ].map(({ rows, allowed }) => ({
    kind: `panel` as const,
    name: `second line ${rows} rows down`,
    dpr,
    rows,
    tolerance: 1,
    allowed,
  }))
})
const cases: History[] = [...paintCases, ...panelCases]

/** Run the comparison the law uses on one synthetic case. */
function judge(h: History): { verdict: boolean; detail: unknown } {
  const dpr = h.dpr
  if (h.kind === `paint`) {
    const rowHeight = 40
    const r = blank(Math.round(620 * dpr), Math.round(rowHeight * dpr))
    const x = Math.round(40 * dpr),
      y = Math.round(10 * dpr)
    glyph(r, Math.round(312 * dpr) + x, y, dpr)
    glyph(r, Math.round(12 * dpr) + x + h.dx, y + h.dy, dpr)
    if (h.clip)
      fill(
        r,
        Math.round(12 * dpr),
        0,
        Math.round(280 * dpr),
        y + h.dy + h.clip,
        255
      )
    const k = compareLanes(r, {
      rowTop: 0,
      rowHeight,
      ink: { left: 40, right: 70, top: 10, bottom: 40 },
      // The band's top edge is the reference mark's first row, so ink moved up
      // one row loses that row in the actual lane unless the lanes are aligned.
      lines: h.band
        ? { ascent: (y - 0.5) / dpr, descent: rowHeight - 2 }
        : null,
      dpr,
    })
    return { verdict: paintComplete(k, dpr), detail: k }
  }
  const panel = (shift: number) => {
    const r = blank(Math.round(1400 * dpr), Math.round(480 * dpr))
    for (const [top, extra] of [
      [0, 0],
      [Math.round(320 * dpr), 0],
    ] as const) {
      fill(r, 20, top + 20, 200, Math.round(9 * dpr))
      fill(
        r,
        20,
        top + 20 + Math.round(25 * dpr) + (top ? 0 : shift) + extra,
        200,
        Math.round(9 * dpr)
      )
    }
    return PNG.sync.write(r).toString(`base64`)
  }
  const [actual, , plain] = readRasterPanels(panel(h.rows), dpr)
  const limit = panelHeightTolerance(
    h.tolerance,
    Math.min(actual.lines, plain.lines),
    dpr
  )
  return {
    verdict: Math.abs(actual.height - plain.height) <= limit + 1e-9,
    detail: { actual, plain, limit },
  }
}

const expectedOf = (h: History) => (h.kind === `paint` ? h.complete : h.allowed)

oracleProperty({
  id: `raster-alignment`,
  owns: [
    `oracles/raster-alignment.ts#compareLanes`,
    `oracles/raster-alignment.ts#paintComplete`,
    `oracles/raster-alignment.ts#withinDeviceRows`,
    `oracles/font-rendering-raster.ts#panelHeightTolerance`,
  ],
  law: {
    statement: `Raster comparisons accept the same ink moved by at most one device pixel row or column (per line, for multi-line panels) and reject a larger move or a clip.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: raster comparisons align by up to one device pixel row or column; at fractional device pixel ratios, text snaps to the device grid from different fractional positions.`,
    limits: `Synthetic black marks with one antialiased edge at 1x, 1.25x, 1.5x and 2x; native-input lane comparison and verdict, font-rendering two-line panel height at a 1px platform tolerance. Not the Linux 2px tolerance or real glyph rasters.`,
  },
  histories: { enumerated: cases, states: [`paint`, `panel`] },
  reached: (h) => [h.kind],
  model: (h) => ({ expected: expectedOf(h) }),
  driver: async (h, observe) => {
    observe(`judged`, judge(h))
  },
  check: (h, trace) => {
    const v = trace[0]?.value as { verdict: boolean; detail: unknown }
    return v && v.verdict === expectedOf(h)
      ? pass
      : violation(
          `judged`,
          `${h.kind} ${h.name} at ${h.dpr}x: judged ${v?.verdict}, expected ${expectedOf(h)} ${JSON.stringify(v?.detail)}`,
          `alignment`
        )
  },
  calibrations: [
    [
      `two-row paint shift accepted`,
      paintCases.findIndex((h) => h.name === `two rows down` && h.dpr === 1.25),
    ],
    [
      `clip accepted`,
      paintCases.findIndex((h) => h.name === `clipped top` && h.dpr === 2),
    ],
    [
      `panel misplacement accepted`,
      paintCases.length +
        panelCases.findIndex((h) => !h.allowed && h.dpr === 1.5),
    ],
    [
      `band-edge shift rejected`,
      paintCases.findIndex(
        (h) => h.name === `one row up at a band edge` && h.dpr === 1.25
      ),
    ],
  ].map(([name, index]) => ({
    name: name as string,
    law: `alignment`,
    history: { enumerated: index as number },
    corrupt: (trace: readonly { value: unknown }[]) =>
      trace.map((o) => {
        const v = o.value as { verdict: boolean }
        return { ...o, value: { ...v, verdict: !v.verdict } }
      }),
  })),
})
