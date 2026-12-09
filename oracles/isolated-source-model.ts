import { codeAnchors } from "./code-font-inputs"
import { physical } from "./apparent-size-model"
import {
  sourceTokenWidths,
  sourceTokenFamilies,
  sourceTokenModel,
} from "./source-token-model"
export interface IsolatedSourceHistory {
  producer: `core` | `packet` | `shadcn`
  metadata: `all` | `none` | `partial`
}
export const isolatedSourceHistories: IsolatedSourceHistory[] = (
  [`core`, `packet`, `shadcn`] as const
).flatMap((producer) =>
  ([`all`, `none`, `partial`] as const).map((metadata) => ({
    producer,
    metadata,
  }))
)
export const isolatedSourceSamples = [
  { id: `body-bare`, tag: `p`, role: `body`, alias: false },
  { id: `body-alias`, tag: `p`, role: `body`, alias: true },
  { id: `heading-alias`, tag: `h1`, role: `heading`, alias: true },
  { id: `dt-bare`, tag: `dt`, role: `bold-body`, alias: false },
  { id: `dt-alias`, tag: `dt`, role: `bold-body`, alias: true },
  { id: `th-bare`, tag: `th`, role: `bold-body`, alias: false },
  { id: `th-alias`, tag: `th`, role: `bold-body`, alias: true },
] as const
// Shadcn receives only existing semantic prose roles. Radix token aliases are
// not requested from this producer. The authored h1 role uses scaleRatio2.
export const shadcnSourceSamples = [
  isolatedSourceSamples[0],
  { id: `heading-bare`, tag: `h1`, role: `heading`, alias: false },
  isolatedSourceSamples[3],
  isolatedSourceSamples[5],
] as const
export const isolatedSourceSamplesFor = (h: IsolatedSourceHistory) =>
  h.producer === `shadcn` ? shadcnSourceSamples : isolatedSourceSamples
export const isolatedSourceStates = [
  `core`,
  `packet`,
  `all`,
  `none`,
  `partial`,
  `bare-th-dt`,
  `standalone-public-alias`,
  `source-swap-return`,
  `shadcn`,
  `standalone-semantic-source`,
] as const
export const isolatedSourceReached = (h: IsolatedSourceHistory) =>
  h.producer === `shadcn`
    ? [
        h.producer,
        h.metadata,
        `bare-th-dt`,
        `standalone-semantic-source`,
        `source-swap-return`,
      ]
    : [
        h.producer,
        h.metadata,
        `bare-th-dt`,
        `standalone-public-alias`,
        `source-swap-return`,
      ]
// Authored reference sizes and source outlines; never read generated CSS, token
// objects, private variables, computed font-size or the other production arm.
export function isolatedSourceModel(h: IsolatedSourceHistory) {
  const confidence = sourceTokenModel({
    foreign: `radix`,
    order: `mui-first`,
    metadata: h.metadata,
  })
  return sourceTokenWidths.map((width, phase) => {
    const changed = width >= 640,
      base = changed ? 18 : 16
    return {
      width,
      normalization: confidence[phase].normalization,
      samples: isolatedSourceSamplesFor(h).map((sample) => {
        const heading = sample.role === `heading`,
          family =
            sourceTokenFamilies[heading ? (changed ? 0 : 1) : changed ? 1 : 0],
          weight =
            sample.role === `bold-body`
              ? 700
              : heading
                ? changed
                  ? 400
                  : 700
                : changed
                  ? 700
                  : 400,
          face = codeAnchors.find(
            (f) =>
              f.family === family && f.weight === weight && f.style === `normal`
          )!,
          exact =
            h.metadata === `all` ||
            (h.metadata === `partial` && weight === 400),
          nominal = base * (sample.alias || heading ? 2 : 1)
        if (!face)
          throw Error(`Missing trusted isolated source ${family}/${weight}`)
        // Bold dt/th are emphasis: they keep the font designer's sizing and
        // render at the body base face's em (decision by Kyle Mathews, GitHub
        // KyleAMathews, 2026-12-08).
        const baseWeight =
            sample.role === `bold-body` ? (changed ? 700 : 400) : weight,
          baseFace = codeAnchors.find(
            (f) =>
              f.family === family &&
              f.weight === baseWeight &&
              f.style === `normal`
          )!,
          baseExact =
            h.metadata === `all` ||
            (h.metadata === `partial` && baseWeight === 400)
        return {
          id: sample.id,
          family,
          weight,
          style: `normal`,
          expectedEm: baseExact ? physical(nominal, baseFace) : null,
          line: exact
            ? nominal * (sample.alias ? 1.625 : heading ? 1.2 : 1.5)
            : null,
          advance: face.advances.Agypqj,
          unitsPerEm: face.unitsPerEm,
        }
      }),
    }
  })
}
