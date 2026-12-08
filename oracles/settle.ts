/**
 * Measure only after every face the page now uses has loaded.
 * `document.fonts.ready` covers faces already requested; a family, weight or
 * style first used after it resolves (a new class, packet or breakpoint) can
 * still be loading, and the page then measures its fallback. Measured
 * 2026-12-08: a network face applied after the wait measured 111.7px
 * (fallback) instead of 146.9px in all three engines; a data: face does
 * this in WebKit only.
 *
 * `settle` forces style and layout (so the new face is requested), waits
 * until no FontFace is loading, then waits two animation frames. Drivers
 * whose functions run inside a page or sandbox inline the same steps
 * (`settleInPage` below is that code), since an imported helper doesn't
 * exist there.
 *
 * ```ts
 * await page.evaluate(() => (el.style.fontFamily = `Late`))
 * await settle(page) // → resolves once "Late" has loaded and painted
 * ```
 */
import type { Page } from "playwright"

/** The in-page steps, for a page.evaluate or an inlined copy. */
export async function settleInPage(): Promise<void> {
  for (let wait = 0; ; wait++) {
    document.documentElement.getBoundingClientRect()
    await document.fonts.ready
    if (![...document.fonts].some((face) => face.status === `loading`)) break
    if (wait === 100) throw new Error(`Fonts still loading after 100 waits`)
  }
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  )
}

/** Waits until every face the page uses has loaded, then two frames. */
export const settle = (page: Pick<Page, `evaluate`>): Promise<void> =>
  page.evaluate(settleInPage)
