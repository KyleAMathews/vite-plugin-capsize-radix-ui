/**
 * Investigation probe (not an oracle): decompose a native-input paint
 * comparison at a fractional device pixel ratio. Reads the screenshots and
 * box geometry that native-input-driver writes with NATIVE_INPUT_CAPTURE, and
 * for one sample row reports, in device pixels from the row's top, where each
 * box lands and how each lane's ink is distributed row by row.
 *
 * DPR_PROBE_DIR=<capture dir> DPR_PROBE_KEY=radix-2 DPR_PROBE_OUT=<file>
 *   vitest run --config oracles/dpr-rows-probe.vitest.config.ts
 */
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { test } from "vitest"
import { compareLanes, paintComplete } from "./raster-alignment"

const require = createRequire(import.meta.url)
const { PNG } = require(`pngjs`) as {
  PNG: {
    sync: {
      read: (b: Buffer) => { width: number; height: number; data: Uint8Array }
    }
  }
}

test.skipIf(!process.env.DPR_PROBE_DIR)(`dpr rows probe`, () => {
  const dir = process.env.DPR_PROBE_DIR!,
    key = process.env.DPR_PROBE_KEY!
  const out: string[] = []
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(`.json`))) {
    const { dpr, geometry, boxes } = JSON.parse(
      fs.readFileSync(path.join(dir, file), `utf8`)
    )
    const png = PNG.sync.read(
      fs.readFileSync(path.join(dir, file.replace(/json$/, `png`)))
    )
    const g = geometry.find((r: { key: string }) => r.key === key)
    const b = boxes.find((r: { key: string }) => r.key === key)
    if (!g || !b) continue
    for (const band of [g.metricLines, null]) {
      const k = compareLanes(png, {
        rowTop: g.rowTop,
        rowHeight: g.rowHeight,
        ink: g.paintRect,
        lines: band,
        dpr,
      })
      const verdict = paintComplete(k, dpr) ? `complete` : `INCOMPLETE`
      out.push(
        `${file} band=${band ? `metric` : `all`} ${verdict} top ${k.actualTop * dpr - k.referenceTop * dpr} bottom ${k.actualBottom * dpr - k.referenceBottom * dpr} shiftY ${k.shiftY} actual ${k.actualTop * dpr}..${k.actualBottom * dpr} reference ${k.referenceTop * dpr}..${k.referenceBottom * dpr}`
      )
      if (band === null || paintComplete(k, dpr)) continue
      // Device-pixel positions, from the row's top.
      const dev = (y: number | null) =>
        y === null ? `-` : ((y - b.rowTop) * dpr).toFixed(3)
      const contentTop = b.inputTop + b.inputBorderTop + b.inputPaddingTop
      out.push(
        `  boxes (device px from row top; whole = on the device grid):`,
        `    row top ${(b.rowTop * dpr).toFixed(3)} (page)`,
        `    frame top ${dev(b.frameTop)}  border ${b.frameBorderTop * dpr}  padding ${b.framePaddingTop * dpr}`,
        `    input top ${dev(b.inputTop)}  margin ${b.inputMarginTop * dpr}  border ${b.inputBorderTop * dpr}  padding ${b.inputPaddingTop * dpr}  content top ${dev(contentTop)}  height ${b.inputHeight * dpr}`,
        `    cap offset ${b.offset}  line-height ${b.lineHeight}  font ${b.fontSize}`,
        `    input baseline (measured) ${dev(b.frameTop + g.baseline)}`,
        `    reference text top ${dev(b.referenceTop)}  reference baseline ${dev(b.referenceBaseline)}`,
        `    metric band ${(g.metricLines.ascent * dpr).toFixed(3)}..${(g.metricLines.descent * dpr).toFixed(3)} (row-relative)`
      )
      // Each lane's rows: darkest coverage (0-765) and dark-point count.
      const rowPixels = Math.round(g.rowHeight * dpr),
        origin = Math.round(g.rowTop * dpr)
      const lane = (n: number, y: number) => {
        let max = 0,
          dark = 0
        for (let x = 0; x < 280 * dpr; x++) {
          const i =
            ((origin + y) * png.width + Math.round((12 + n * 300) * dpr) + x) *
            4
          const a = 765 - png.data[i] - png.data[i + 1] - png.data[i + 2]
          max = Math.max(max, a)
          if (png.data[i] < 90 && png.data[i + 1] < 90 && png.data[i + 2] < 90)
            dark++
        }
        return { max, dark }
      }
      out.push(`  rows: y | actual max/dark | reference max/dark`)
      for (let y = 0; y < rowPixels; y++) {
        const a = lane(0, y),
          r = lane(1, y)
        if (a.max || r.max)
          out.push(
            `    ${String(y).padStart(3)} | ${String(a.max).padStart(3)}/${String(a.dark).padStart(3)} | ${String(r.max).padStart(3)}/${String(r.dark).padStart(3)}`
          )
      }
    }
  }
  fs.writeFileSync(
    process.env.DPR_PROBE_OUT ?? `/tmp/dpr-probe.txt`,
    out.join(`\n`)
  )
})
