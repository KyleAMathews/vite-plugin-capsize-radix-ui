/**
 * The settle helper measures a face first used after `document.fonts.ready`
 * as loaded, in every engine. A network face applied after the wait is
 * still loading when the page measures it, so it measures in its fallback
 * (111.7px instead of 146.9px, fidelity audit 2026-12-08); `settle` waits
 * for it. The reference is the same text in a page where the face was
 * loaded before the wait.
 *
 * ```ts
 * span.style.fontFamily = `Late, serif` // after fonts.ready
 * await settle(page) // → width equals the preloaded width
 * ```
 */
import fs from "node:fs"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import type { Browser, Page } from "playwright"
import { launchReceivingBrowser } from "./browser-launch"
import { settle } from "./settle"
import { standardsDocument } from "./standards-document"

const dist = `prototype/dist`
const manifest = JSON.parse(
  fs.readFileSync(`${dist}/manifest.json`, `utf8`)
) as {
  fonts: {
    id: string
    faces: { weight: number; style: string; file: string }[]
  }[]
}
const faceFile = (id: string) =>
  `${dist}/${manifest.fonts.find((f) => f.id === id)!.faces[0].file}`
// WebKit runs on macOS only: Safari has no Linux build, and Playwright's
// Linux WebKit needs system libraries (GTK 4) that some Linux hosts lack, so
// its result would depend on which host a shard lands on.
const engines = (
  process.platform === `linux`
    ? ([`chromium`, `firefox`] as const)
    : ([`chromium`, `firefox`, `webkit`] as const)
) as readonly (`chromium` | `firefox` | `webkit`)[]
const families = [`space-mono`, `inter`] as const
type History = {
  engine: (typeof engines)[number]
  font: (typeof families)[number]
}
const cases: History[] = engines.flatMap((engine) =>
  families.map((font) => ({ engine, font }))
)
const text = `Hamburgefonstiv`

const browsers = new Map<string, Promise<Browser>>()
afterAll(async () => {
  for (const browser of browsers.values()) await (await browser).close()
})

// The face is served over the network, after a delay, so it can't be
// decoded synchronously the way a data: URL is in Chromium and Firefox.
async function page(h: History, preload: boolean): Promise<Page> {
  if (!browsers.has(h.engine))
    browsers.set(h.engine, launchReceivingBrowser(h.engine))
  const p = await (await browsers.get(h.engine)!).newPage()
  const body = fs.readFileSync(faceFile(h.font))
  await p.route(`http://fonts.test/**`, (route) =>
    setTimeout(
      () => void route.fulfill({ body, contentType: `font/woff2` }),
      300
    )
  )
  await p.setContent(
    standardsDocument(
      `<style>@font-face{font-family:Late;src:url(http://fonts.test/late.woff2)}#s{font:16px serif;white-space:pre}${preload ? `#s{font-family:Late,serif}` : ``}</style><span id="s">${text}</span>`
    )
  )
  return p
}

oracleProperty({
  id: `font-settle`,
  owns: [`oracles/settle.ts#settle`, `oracles/settle.ts#settleInPage`],
  law: {
    statement: `A face first used after the font wait is measured loaded once the page settles, in every engine.`,
    authority: `Fidelity audit, 2026-12-08 (instrument): measure only after every face the page uses has loaded.`,
    limits: `One network-served face per family (Space Mono, Inter) applied by a style change after document.fonts.ready; width of one run at 16px; Chromium, Firefox, and WebKit except on Linux.`,
  },
  histories: { enumerated: cases, states: [...engines] },
  reached: (h) => [h.engine],
  model: () => ({ equal: true }),
  driver: async (h, observe) => {
    const reference = await page(h, true)
    let preloaded: number
    try {
      await settle(reference)
      preloaded = await reference.evaluate(
        () => document.getElementById(`s`)!.getBoundingClientRect().width
      )
    } finally {
      await reference.close()
    }
    const late = await page(h, false)
    try {
      const unsettled = await late.evaluate(async () => {
        await document.fonts.ready
        const s = document.getElementById(`s`)!
        s.style.fontFamily = `Late, serif`
        return s.getBoundingClientRect().width
      })
      await settle(late)
      const settled = await late.evaluate(
        () => document.getElementById(`s`)!.getBoundingClientRect().width
      )
      observe(`settled`, { preloaded, unsettled, settled })
    } finally {
      await late.close()
    }
  },
  check: (h, trace) => {
    const v = trace[0]?.value as
      | { preloaded: number; unsettled: number; settled: number }
      | undefined
    return v && Math.abs(v.settled - v.preloaded) <= 0.01
      ? pass
      : violation(
          `settled`,
          `${h.engine}/${h.font}: settled ${v?.settled} vs preloaded ${v?.preloaded} (unsettled ${v?.unsettled})`,
          `settle`
        )
  },
  calibrations: engines.map((engine) => ({
    name: `measured before the face loads in ${engine}`,
    law: `settle`,
    history: { enumerated: cases.findIndex((h) => h.engine === engine) },
    corrupt: (trace: readonly { value: unknown }[]) =>
      trace.map((o) => {
        const v = o.value as { unsettled: number }
        return { ...o, value: { ...v, settled: v.unsettled } }
      }),
  })),
})
