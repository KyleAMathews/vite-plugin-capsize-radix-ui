import type { Page } from "playwright"

/** Exercise cleanup-error reporting after releasing the actual browser resource. */
export async function closeReceivedPage(page: Page): Promise<void> {
  await page.close()
  if (
    [`dual-failure`, `unverified-and-close`].includes(
      process.env.ORACLE_DRIVER_FAULT ?? ``
    )
  )
    throw Error(`injected close failure`)
}
