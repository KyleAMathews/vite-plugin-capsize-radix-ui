import { codeAnchors } from "./code-font-inputs"
import {
  nativeInheritanceConfig,
  nativeInheritanceFrames,
  nativeInheritanceTargets,
  type NativeInheritanceHistory,
} from "./native-inheritance-plan"

const face = (family: string, weight: number, style: `normal` | `italic`) => {
  const found = codeAnchors.filter(
    (f) => f.family === family && f.weight === weight && f.style === style
  )
  if (
    found.length !== 1 ||
    found[0].synthesis !== `none` ||
    !found[0].appearance ||
    !found[0].resource
  )
    throw Error(
      `Trusted native inheritance face is missing or ambiguous: ${family}/${weight}/${style}`
    )
  const input = found[0]
  if (
    !/^sha256:[a-f0-9]{64}$/.test(input.resource) ||
    ![
      input.xHeight,
      input.unitsPerEm,
      input.appearance!.meanGlyphWidth,
      input.advances.Agypqj,
    ].every((value) => Number.isFinite(value) && value > 0)
  )
    throw Error(
      `Trusted native inheritance face has incomplete numeric/resource evidence: ${family}/${weight}/${style}`
    )
  return input
}
// Direct powers reconstruct the approved 5:3 appearance score without importing
// the production normalizer or reading any emitted/computed sizing property.
const physical = (reference: number, input: ReturnType<typeof face>) =>
  (reference *
    Math.pow(1118 / 2048, 5 / 8) *
    Math.pow(214949 / 238 / 2048, 3 / 8) *
    input.unitsPerEm) /
  (Math.pow(input.xHeight, 5 / 8) *
    Math.pow(input.appearance!.meanGlyphWidth, 3 / 8))

export function nativeInheritanceModel(h: NativeInheritanceHistory) {
  return nativeInheritanceFrames.map((frame) => {
    const config = nativeInheritanceConfig(h, frame.version)
    // Each field chooses its maximal eligible authored (minimum,index). This
    // is independent of Typography's scalar snapshot construction and CSS.
    const patches = config.responsive.breakpoints
    const selected = <K extends keyof typeof config>(
      key: K
    ): (typeof config)[K] => {
      let value = config[key],
        minimum = -Infinity,
        ordinal = -1
      patches.forEach((patch, index) => {
        const own = patch.options as Partial<typeof config>
        if (
          patch.minWidth <= frame.width &&
          own[key] !== undefined &&
          (patch.minWidth > minimum ||
            (patch.minWidth === minimum && index > ordinal))
        ) {
          value = own[key] as (typeof config)[K]
          minimum = patch.minWidth
          ordinal = index
        }
      })
      return value
    }
    const base = Number.parseFloat(selected(`baseFontSize`))
    const ratio = selected(`scaleRatio`)
    const targets = nativeInheritanceTargets.flatMap((target) => {
      const heading = target.role === `heading`
      const family = selected(
        heading ? `headerFontFamily` : `bodyFontFamily`
      )[0]
      const weight = [`strong`, `b`, `strong-em`].includes(target.parent)
        ? config.boldWeight
        : selected(heading ? `headerWeight` : `bodyWeight`)
      // A native inherit tag adds no slant. An authored Em/code root merger
      // explicitly supplies slant; this is public component composition.
      const style =
        target.merger || [`em`, `strong-em`].includes(target.parent)
          ? `italic`
          : `normal`
      const source = face(family, weight, style)
      const code = face(h.code, weight, style)
      const reference = base * (heading ? ratio : 1)
      const sourceEm = physical(reference, source)
      const codeEm =
        (((sourceEm * source.xHeight) / source.unitsPerEm) *
          0.92 *
          code.unitsPerEm) /
        code.xHeight
      const expected = (
        id: string,
        selectedFace: ReturnType<typeof face>,
        em: number
      ) => ({
        id,
        family: selectedFace.family,
        weight,
        style,
        resource: selectedFace.resource,
        advance: (em * selectedFace.advances.Agypqj) / selectedFace.unitsPerEm,
        // The existing general integration allowance applies to whole-run
        // geometry. It is not adjusted from a candidate's observations.
        allowance: 0.1,
        nominal: reference,
        idealEm: em, // diagnostic; CSS font-size itself is not an oracle gate
      })
      return [
        expected(
          target.id,
          target.context === `code` ? code : source,
          target.context === `code` ? codeEm : sourceEm
        ),
        expected(
          target.id + `/continuation`,
          code,
          codeEm * Math.pow(0.75, h.depth)
        ),
      ]
    })
    return {
      ...frame,
      targets,
      lines: {
        body: base * selected(`baseLineHeight`),
        heading: base * ratio * selected(`headerLineHeight`),
      },
    }
  })
}
