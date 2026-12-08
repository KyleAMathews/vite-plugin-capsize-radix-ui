import { createRequire } from "node:module"
const require = createRequire(import.meta.url)
interface Raster {
  width: number
  height: number
  data: Uint8Array
}
const { PNG } = require(`pngjs`) as {
  PNG: { sync: { read(bytes: Buffer): Raster; write(png: Raster): Buffer } }
}
/**
 * The device pixel ratio the rendering oracle renders at: ORACLE_DPR, else 2.
 * The page is 1400x480 CSS px with three 160px panels, so the raster is
 * 1400·dpr x 480·dpr device px and extents are divided by dpr.
 */
export const renderingDpr = (env = process.env): number =>
  Number(env.ORACLE_DPR || 2)
const rows = (panel: number, dpr: number) => [
  Math.round(panel * 160 * dpr),
  Math.round((panel + 1) * 160 * dpr),
]
function decode(image: string, dpr: number) {
  if (
    typeof image !== `string` ||
    image.length > 2_000_000 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(image)
  )
    throw new Error(`Invalid bounded PNG data`)
  const png = PNG.sync.read(Buffer.from(image, `base64`))
  if (
    png.width !== Math.round(1400 * dpr) ||
    png.height !== Math.round(480 * dpr)
  )
    throw new Error(`Unexpected raster dimensions ${png.width}x${png.height}`)
  return png
}
/** Decode the actual screenshot in the checker. The ordinary CSS panel is a
 * same-browser raster reference; unhinted outlines do not predict exact pixels.
 * The PNG decoder and fixed black/white panel instrument are trusted here. */
export function readRasterPanels(image: string, dpr = renderingDpr()) {
  const png = decode(image, dpr)
  return [0, 1, 2].map((panel) => {
    const [top, bottom] = rows(panel, dpr)
    const columns = new Uint8Array(png.width),
      panelRows = new Uint8Array(bottom - top)
    let pixels = 0
    for (let y = 0; y < bottom - top; y++)
      for (let x = 0; x < png.width; x++) {
        const i = ((top + y) * png.width + x) * 4
        if (Math.min(png.data[i], png.data[i + 1], png.data[i + 2]) < 245) {
          panelRows[y] = 1
          columns[x] = 1
          pixels++
        }
      }
    const extent = (a: Uint8Array) => {
      const start = a.findIndex((v) => v === 1)
      if (start < 0) return 0
      let end = a.length - 1
      while (!a[end]) end--
      return (end - start + 1) / dpr
    }
    return { width: extent(columns), height: extent(panelRows), pixels }
  })
}
/** A bound calibration changes captured hot paint while retaining layout.
 * It either blanks the hot panel or adds a 12px shadow to its actual pixels. */
export function corruptRaster(
  image: string,
  blank: boolean,
  dpr = renderingDpr()
) {
  const png = decode(image, dpr),
    original = new Uint8Array(png.data)
  for (let y = 0; y < rows(0, dpr)[1]; y++)
    for (let x = 0; x < png.width; x++) {
      const i = (y * png.width + x) * 4
      if (blank) {
        png.data[i] = png.data[i + 1] = png.data[i + 2] = png.data[i + 3] = 255
      } else if (
        x + Math.round(12 * dpr) < png.width &&
        Math.min(original[i], original[i + 1], original[i + 2]) < 245
      ) {
        const target = i + Math.round(12 * dpr) * 4
        png.data[target] = png.data[target + 1] = png.data[target + 2] = 0
        png.data[target + 3] = 255
      }
    }
  return PNG.sync.write(png).toString(`base64`)
}
