import { enginePremise, textAdvance } from "./platform-text"
import type { CDPSession } from "playwright"
import type { plan } from "./surface-target-model"
import { predictsAdvance } from "./surface-target-model"
import type { fontsFor, observeFixture } from "./surface-inputs"
type Node = {
  nodeName: string
  nodeId: number
  attributes?: string[]
  children?: Node[]
  contentDocument?: Node
  shadowRoots?: Node[]
}
const documentFor = (node: Node, name: string): Node | undefined => {
  const index = node.attributes?.indexOf(`name`) ?? -1
  if (
    node.nodeName === `IFRAME` &&
    index >= 0 &&
    node.attributes?.[index + 1] === name
  )
    return node.contentDocument
  for (const child of [
    ...(node.children ?? []),
    ...(node.shadowRoots ?? []),
    ...(node.contentDocument ? [node.contentDocument] : []),
  ]) {
    const found = documentFor(child, name)
    if (found) return found
  }
}
export type FontSample = {
  id: string
  family: string
  weight: number
  sourceSHA256: string
  postscriptName: string
  predictedAdvance: number
  /** Allowed |observed - predicted| under this platform's advance premise. */
  advanceAllowance: number
  observedAdvance: number
  fonts: {
    familyName: string
    postScriptName: string
    isCustomFont: boolean
    glyphCount: number
  }[]
}
export async function selectedFonts(
  cdp: CDPSession,
  name: string,
  p: ReturnType<typeof plan>,
  inputs: ReturnType<typeof fontsFor>,
  observed: ReturnType<typeof observeFixture>
): Promise<FontSample[]> {
  const { root } = await cdp.send(`DOM.getDocument`, {
      depth: -1,
      pierce: true,
    }),
    doc = documentFor(root, name)
  if (!doc) throw Error(`Missing receiving document ` + name)
  const faces = new Set<string>(),
    samples: FontSample[] = []
  for (const target of p.targets) {
    const family = target.families[0],
      key = family + `/` + target.weight
    if (!predictsAdvance(target.families) || faces.has(key)) continue
    faces.add(key)
    const font = inputs.find(
      (f) => f.family === family && f.weight === target.weight
    )
    if (!font) throw Error(`Missing exact input font ` + key)
    const { nodeId } = await cdp.send(`DOM.querySelector`, {
        nodeId: doc.nodeId,
        selector: `[data-target="${target.id}"] [data-line="${target.id}-first"]`,
      }),
      { fonts } = await cdp.send(`CSS.getPlatformFontsForNode`, { nodeId })
    const sample = observed.targets.find((t) => t.id === target.id)
    if (!sample) throw Error(`Missing receiving target ` + target.id)
    samples.push({
      id: target.id,
      family,
      weight: target.weight,
      sourceSHA256: font.sha256,
      postscriptName: font.postscriptName,
      // macOS: the exact advance within 0.05px. Linux Chrome: the floored-size
      // advance with 1/64px per rendered glyph (oracles/platform-text.ts).
      // The samples come from CDP, so the measured engine is Chromium.
      ...(enginePremise(`chromium`) === `exact-size`
        ? {
            predictedAdvance: (target.size * font.advance) / font.unitsPerEm,
            advanceAllowance: 0.05,
          }
        : (({ expected, allowance }) => ({
            predictedAdvance: expected,
            advanceAllowance: allowance,
          }))(
            textAdvance(
              target.size,
              font.advance,
              font.unitsPerEm,
              fonts.reduce((n, f) => n + f.glyphCount, 0),
              2,
              enginePremise(`chromium`)
            )
          )),
      observedAdvance: sample.advance,
      fonts,
    })
  }
  return samples
}
export const hasGlyphEvidence = (sample: FontSample) =>
  sample.fonts.length > 0 &&
  sample.fonts.every((f) => Number.isFinite(f.glyphCount) && f.glyphCount > 0)
export const exactSelection = (sample: FontSample) =>
  hasGlyphEvidence(sample) &&
  sample.fonts.length === 1 &&
  sample.fonts[0].isCustomFont &&
  sample.fonts[0].postScriptName === sample.postscriptName
export const healthyCleanSelection = (sample: FontSample) =>
  exactSelection(sample) &&
  Number.isFinite(sample.observedAdvance) &&
  Math.abs(sample.observedAdvance - sample.predictedAdvance) <=
    sample.advanceAllowance
