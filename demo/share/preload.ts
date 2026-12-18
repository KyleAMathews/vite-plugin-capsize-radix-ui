// Warms every web font face the demo can switch to, so picking another
// pairing or family shows its fonts at once instead of waiting on the network.
// It starts after the page's own fonts have loaded, when the browser is idle,
// loads the pairings' faces first, then every other family, a few at a time,
// and skips it all when the reader asked to save data.
import { pairings, type ShareFace, type ShareFonts } from "./fonts"

const parallel = 4

export function preloadFaces(fonts: ShareFonts) {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string }
    }
  ).connection
  if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? ``))
    return
  const paired = new Set(pairings.flatMap((p) => [p.body, p.heading]))
  const queue = [...fonts.faces].sort(
    (a, b) => Number(!paired.has(a.family)) - Number(!paired.has(b.family))
  )
  const next = (): Promise<void> => {
    const face = queue.shift()
    if (!face) return Promise.resolve()
    return load(face).then(next, next)
  }
  const start = () =>
    void Promise.all(Array.from({ length: parallel }, next))
  const idle = (
    window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void
    }
  ).requestIdleCallback
  document.fonts.ready.then(() =>
    idle ? idle(start, { timeout: 3000 }) : setTimeout(start, 500)
  )
}

/** Loads one face through its own @font-face rule, so the browser caches it under that rule. */
const load = (face: ShareFace) =>
  document.fonts.load(
    `${face.style} ${face.weight} 16px ${JSON.stringify(face.family)}`
  )
