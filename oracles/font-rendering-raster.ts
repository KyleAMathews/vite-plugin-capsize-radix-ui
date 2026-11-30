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
function decode(image: string) {
  if (
    typeof image !== `string` ||
    image.length > 2_000_000 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(image)
  )
    throw new Error(`Invalid bounded PNG data`)
  const png = PNG.sync.read(Buffer.from(image, `base64`))
  if (png.width !== 2800 || png.height !== 960)
    throw new Error(`Unexpected raster dimensions ${png.width}x${png.height}`)
  return png
}
/** Decode the actual screenshot in the checker. The ordinary CSS panel is a
 * same-browser raster reference; unhinted outlines do not predict exact pixels.
 * The PNG decoder and fixed black/white panel instrument are trusted here. */
export function readRasterPanels(image: string) {
  const png = decode(image)
  return [0, 1, 2].map((panel) => {
    const columns = new Uint8Array(png.width),
      rows = new Uint8Array(320)
    let pixels = 0
    for (let y = 0; y < 320; y++)
      for (let x = 0; x < png.width; x++) {
        const i = ((panel * 320 + y) * png.width + x) * 4
        if (Math.min(png.data[i], png.data[i + 1], png.data[i + 2]) < 245) {
          rows[y] = 1
          columns[x] = 1
          pixels++
        }
      }
    const extent = (a: Uint8Array) => {
      const start = a.findIndex((v) => v === 1)
      if (start < 0) return 0
      let end = a.length - 1
      while (!a[end]) end--
      return (end - start + 1) / 2
    }
    return { width: extent(columns), height: extent(rows), pixels }
  })
}
/** A bound calibration changes captured hot paint while retaining layout.
 * It either blanks the hot panel or adds a 12px shadow to its actual pixels. */
export function corruptRaster(image: string, blank: boolean) {
  const png = decode(image),
    original = new Uint8Array(png.data)
  for (let y = 0; y < 320; y++)
    for (let x = 0; x < png.width; x++) {
      const i = (y * png.width + x) * 4
      if (blank) {
        png.data[i] = png.data[i + 1] = png.data[i + 2] = png.data[i + 3] = 255
      } else if (
        x + 24 < png.width &&
        Math.min(original[i], original[i + 1], original[i + 2]) < 245
      ) {
        const target = i + 24 * 4
        png.data[target] = png.data[target + 1] = png.data[target + 2] = 0
        png.data[target + 3] = 255
      }
    }
  return PNG.sync.write(png).toString(`base64`)
}
