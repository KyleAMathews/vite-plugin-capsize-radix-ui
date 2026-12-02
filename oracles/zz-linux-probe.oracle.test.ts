// Throwaway: per-box loading deltas for one family on this platform.
import fs from "node:fs"
import { afterAll, test } from "vitest"
import { codeAnchors } from "./code-font-inputs"
import * as current from "./css-lowering-current"
import type { LoweringModule } from "./css-lowering-baseline"
import { compile } from "./css-lowering-driver"
import { closeLoadingBrowser, faceFiles, receiveLoading, type LoadingObservation } from "./font-loading-driver"
import { webClass } from "./font-loading-model"
afterAll(closeLoadingBrowser)
test(`probe`, async () => {
  const out: string[] = []
  for (const family of (process.env.FAMILIES ?? `Arvo,Work Sans`).split(`,`)) {
    const options = { baseFontSize: `16px`, baseLineHeight: 1.5, headerLineHeight: 1.2, scaleRatio: 1.25, bodyFontFamily: [family, webClass(family)], headerFontFamily: [family, webClass(family)], codeFontFamily: [`Source Code Pro`, `monospace`], bodyWeight: 400, paragraphSeparation: { mode: `gap` }, profile: {} }
    const css = compile(current as unknown as LoweringModule, { options, history: { adapter: `radix`, className: `typography`, density: 1, normalization: `css` } } as never, codeAnchors).css
    const trace: LoadingObservation[] = []
    await receiveLoading({ family, order: [400, 700].filter((w) => faceFiles(family).has(w)) }, css, (_c, v) => trace.push(v as LoadingObservation))
    for (const [i, o] of trace.slice(1).entries()) {
      const a = trace[i].snapshot, b = o.snapshot
      out.push(`${family} ${trace[i].state}->${o.state} platform ${JSON.stringify(a.platform)}`)
      for (const k of [`blocks`, `controls`] as const) for (const x of a[k]) { const y = b[k].find((z) => z.id === x.id)!; out.push(`  ${x.id}: top ${x.top.toFixed(3)}->${y.top.toFixed(3)} h ${x.height.toFixed(3)}->${y.height.toFixed(3)} base ${x.baseline?.toFixed(3)}->${y.baseline?.toFixed(3)}`) }
      const wa = a.words.filter((w) => w.id.startsWith(`wrap`)), wb = b.words.filter((w) => w.id.startsWith(`wrap`))
      out.push(`  wrap word tops before ${[...new Set(wa.map((w) => w.top.toFixed(2)))].join(` `)} | after ${[...new Set(wb.map((w) => w.top.toFixed(2)))].join(` `)}`)
    }
  }
  fs.writeFileSync(`/tmp/linux-probe.txt`, out.join(`\n`))
}, 600000)
