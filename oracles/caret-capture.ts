import type { Locator, Page } from "playwright"
import { createRequire } from "node:module"

type Pixels = { width: number; height: number; data: Buffer }
const { PNG } = createRequire(import.meta.url)(`pngjs`)

// Gecko's drawSnapshot transport omits the native caret. Its compositor stream
// includes it. A changing corner marker proves a frame belongs to this request;
// neither a delay nor FontFace.status is evidence that a frame has been painted.
// The marker is outside the cropped editor, including the JPEG block boundary.
export async function createCaretCapture(page: Page, engine: string) {
  if (engine !== `firefox`)
    return {
      capture: async (input: Locator): Promise<Pixels> =>
        PNG.sync.read(await input.screenshot({ caret: `initial` })),
      close: async () => {},
    }

  const viewport = page.viewportSize()
  if (!viewport) throw Error(`caret compositor requires a fixed viewport`)
  await page.evaluate(() => {
    const marker = document.createElement(`div`)
    marker.id = `oracle-caret-frame-marker`
    marker.style.cssText = `position:fixed;left:0;top:0;width:16px;height:16px;z-index:2147483647;pointer-events:none;background:black`
    document.documentElement.append(marker)
  })
  let sequence = 0
  let pending:
    | {
        color: number[]
        rect: { x: number; y: number; width: number; height: number }
        resolve: (pixels: Pixels) => void
        reject: (error: unknown) => void
      }
    | undefined
  let frames = Promise.resolve()
  await page.screencast.start({
    size: viewport,
    quality: 100,
    onFrame(frame) {
      const request = pending
      if (!request) return
      frames = frames.then(async () => {
        if (pending !== request) return
        try {
          const result = await page.evaluate(
            async ({ base64, color, rect, viewport }) => {
              const image = await createImageBitmap(
                await (await fetch(`data:image/jpeg;base64,${base64}`)).blob()
              )
              try {
                if (
                  image.width !== viewport.width ||
                  image.height !== viewport.height
                )
                  throw Error(`caret compositor changed viewport scale`)
                const canvas = new OffscreenCanvas(image.width, image.height)
                const context = canvas.getContext(`2d`)!
                context.drawImage(image, 0, 0)
                const marker = context.getImageData(8, 8, 1, 1).data
                if (color.some((value, i) => Math.abs(marker[i] - value) > 8))
                  return null
                const x = Math.floor(rect.x),
                  y = Math.floor(rect.y)
                const width = Math.ceil(rect.x + rect.width) - x
                const height = Math.ceil(rect.y + rect.height) - y
                if (x < 32 && y < 32)
                  throw Error(`caret editor overlaps frame marker`)
                const pixels = context.getImageData(x, y, width, height)
                let binary = ``
                for (const byte of pixels.data)
                  binary += String.fromCharCode(byte)
                return { width, height, base64: btoa(binary) }
              } finally {
                image.close()
              }
            },
            {
              base64: frame.data.toString(`base64`),
              color: request.color,
              rect: request.rect,
              viewport,
            }
          )
          if (result && pending === request) {
            pending = undefined
            request.resolve({
              ...result,
              data: Buffer.from(result.base64, `base64`),
            })
          }
        } catch (error) {
          if (pending === request) {
            pending = undefined
            request.reject(error)
          }
        }
      })
    },
  })
  return {
    async capture(input: Locator): Promise<Pixels> {
      if (pending) throw Error(`overlapping caret frame requests`)
      const rect = await input.boundingBox()
      if (!rect) throw Error(`caret editor has no viewport`)
      const color = ++sequence % 2 ? [255, 0, 255] : [0, 255, 255]
      let timer: ReturnType<typeof setTimeout> | undefined
      try {
        return await new Promise<Pixels>((resolve, reject) => {
          pending = { color, rect, resolve, reject }
          timer = setTimeout(() => {
            pending = undefined
            reject(Error(`caret compositor frame deadline`))
          }, 10000)
          void page
            .evaluate((color) => {
              document.getElementById(
                `oracle-caret-frame-marker`
              )!.style.background = `rgb(${color.join(`,`)})`
            }, color)
            .catch(reject)
        })
      } finally {
        clearTimeout(timer)
        pending = undefined
      }
    },
    async close() {
      const errors: unknown[] = []
      try {
        await page.screencast.stop()
      } catch (error) {
        errors.push(error)
      }
      try {
        await frames
      } catch (error) {
        errors.push(error)
      }
      try {
        await page.evaluate(() =>
          document.getElementById(`oracle-caret-frame-marker`)?.remove()
        )
      } catch (error) {
        errors.push(error)
      }
      if (errors.length)
        throw new AggregateError(errors, `caret capture cleanup`)
    },
  }
}

export function darkerPixels(hidden: Pixels, shown: Pixels) {
  if (hidden.width !== shown.width || hidden.height !== shown.height)
    throw Error(`caret capture changed frame`)
  let changed = 0
  for (let i = 0; i < hidden.data.length; i += 4)
    if (
      shown.data[i] + shown.data[i + 1] + shown.data[i + 2] <
      hidden.data[i] + hidden.data[i + 1] + hidden.data[i + 2]
    )
      changed++
  return changed
}
