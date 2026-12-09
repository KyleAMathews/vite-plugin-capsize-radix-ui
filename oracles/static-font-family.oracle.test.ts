/**
 * This oracle owns the optional prepared-family handoff at the returned result
 * and its reception by ordinary Typography. Every supplied static face shares
 * one CSS alias with its exact final bytes and measurements, while its embedded
 * private identity and original provenance remain distinct.
 *
 * ```ts
 * await prepareStaticFontFamily(fourFaces, { strategy: 'experimental-upm-v1' })
 * // → one CSS family and exact 400/700 normal/italic assets and measurements
 * await prepareStaticFontFamily([regular], { strategy: 'experimental-upm-v1' })
 * // → supplied face only; Typography reports unprovided variants unverified
 * await prepareStaticFontFamily(duplicateSlot, { strategy: 'experimental-upm-v1' })
 * // → unverified with the original requests and a reason
 * ```
 * Picking one single-face private label cannot make another file's bold anchor
 * available under it. The CSS alias binds the supplied set; per-slot anchors
 * identify its final resources; source provenance identifies the originals.
 * For every supported set, all supplied slots retain exact final resources,
 * independent final-byte measurements and original provenance. For every set,
 * family identity is stable under order and changes with the resource/face set.
 * For every invocation, input entries, bytes and nested descriptors are captured
 * before suspension without helper mutation. For every invalid group or failed
 * member, the whole result is visibly unverified with its original requests.
 * For every ready set, unchanged Typography selects only supplied slots and
 * applies the final residual once, including mixed original-code receiving.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28: exact-resource,
 * family, final-byte, once-only and visible-unverified laws in the overnight plan.
 *
 * A pure input model reads fixture outlines independently and uses direct
 * appearance ratios. Enumerated singleton and four-face groups reach three
 * resources, aliases, immediate caller mutation and invalid members. The driver
 * hashes and parses returned bytes, compares reordered/different sets, and
 * records actual Typography status, ratios and code roles. Corrupted traces and
 * authored production faults challenge the comparisons. Alias spelling and
 * result order are free. The evidence does not certify missing scripts/weights,
 * network loading, native paint, licensing, subsets, variables or collections.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { isDeepStrictEqual } from "node:util"
import { prepareStaticFontFamily } from "../src/typography/static-font-family"
import { Typography } from "../src/typography/typography"
import type { FontSourceAsset } from "../src/typography/font-source-build"
import type { CodeFontAnchor } from "../src/typography/code-roles"
import { digest, outlines, sourceInputs } from "./static-font-asset-model"
import {
  invalidPlans,
  model,
  original,
  slot,
  validPlans,
  type Input,
  type Plan,
} from "./static-font-family-model"

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28: docs/overnight-plan-20261128.md slice1, exact-resource/family/final-byte/once-only/visible-unverified handoff.`
const assets = (inputs: readonly Input[]): FontSourceAsset[] =>
  inputs.map(({ base64, ...a }) => ({
    ...a,
    bytes: base64 === undefined ? undefined : Buffer.from(base64, `base64`),
    descriptors: a.descriptors
      ? {
          ...a.descriptors,
          unicodeRanges: a.descriptors.unicodeRanges?.map((r) => ({ ...r })),
        }
      : undefined,
  }))
type Result = Extract<
  Awaited<ReturnType<typeof prepareStaticFontFamily>>,
  { status: `ready` }
>
type Face = Result[`faces`][number]
type SeenFace = Omit<Face, `asset`> & {
  asset: Omit<Face[`asset`], `bytes`>
  hash: string
  bytes: number
  independent: ReturnType<typeof outlines>
}
type Seen = {
  status: string
  strategy?: string
  family?: string
  faces?: SeenFace[]
  measurements?: CodeFontAnchor[]
  requested?: ReturnType<typeof original>[]
  reason?: string
  immutable?: boolean
  repeat?: string
  other?: string
  subset?: string
  error?: string
  engine?: {
    statuses: Typography[`normalizationStatus`]
    ratios: Record<string, string>
    code: ReturnType<Typography[`codeRole`]>[]
    authoredSize: string
    authoredLeading: number | `normal`
  }
}

// Inputs and options are mutated immediately after the call has returned its
// promise, before preparation's first continuation. No timing assumptions enter.
async function drive(
  h: Plan,
  observe: (at: string, value: unknown) => void,
  compareSets = false
) {
  const input = assets(h.assets)
  const before = JSON.stringify(input)
  const options = { strategy: h.strategy as `experimental-upm-v1` }
  try {
    const pending = prepareStaticFontFamily(input, options)
    if (h.mutate) {
      for (const a of input) {
        a.bytes?.fill(0)
        a.family = `Mutated`
        a.weight = 1
        a.style = `italic`
        a.resource = `sha256:mutated`
        a.instance = `variable`
        if (a.descriptors) {
          a.descriptors.display = `block`
          a.descriptors.unicodeRanges?.forEach((r) => {
            r.start = 1000
            r.end = 1001
          })
          a.descriptors = { sizeAdjust: 9 }
        }
      }
      input.splice(0, input.length)
      Object.assign(options, { strategy: `mutated` })
    }
    const result = await pending
    const immutable = h.mutate || before === JSON.stringify(input)
    if (result.status !== `ready`) {
      observe(`result`, {
        status: result.status,
        reason: result.reason,
        requested: result.requested,
        immutable,
      })
      return
    }
    let identities = {}
    if (compareSets) {
      const repeat = await prepareStaticFontFamily(
        assets([...h.assets].reverse()),
        { strategy: `experimental-upm-v1` }
      )
      const otherInput = sourceInputs.find(
        (f) => f.resource !== h.assets[0].resource
      )!
      const other = await prepareStaticFontFamily(assets([otherInput]), {
        strategy: `experimental-upm-v1`,
      })
      const subset = await prepareStaticFontFamily(
        assets(h.assets.length === 1 ? h.assets : h.assets.slice(0, -1)),
        { strategy: `experimental-upm-v1` }
      )
      identities = {
        repeat: repeat.status === `ready` ? repeat.family : null,
        other: other.status === `ready` ? other.family : null,
        subset: subset.status === `ready` ? subset.family : null,
      }
    }
    const originalCode = h.assets.map((a): CodeFontAnchor => {
      const f = outlines(Buffer.from(a.base64!, `base64`))
      return {
        family: `Original code`,
        weight: a.weight,
        style: a.style,
        synthesis: `none`,
        resource: a.resource,
        capHeight: f.capHeight,
        xHeight: f.xHeight,
        unitsPerEm: f.unitsPerEm,
        appearance: {
          metric: `latin-prose-ui-v1`,
          meanGlyphWidth: f.width,
        },
      }
    })
    const theme = new Typography(
      {
        bodyFontFamily: [result.family],
        headerFontFamily: [result.family],
        codeFontFamily: [`Original code`],
        baseFontSize: `19px`,
        baseLineHeight: 1.625,
      },
      { fonts: [...result.measurements, ...originalCode] }
    )
    const observeFace = (f: (typeof result.faces)[number]): SeenFace => {
      const { bytes, ...asset } = f.asset
      return {
        ...f,
        asset,
        hash: digest(bytes),
        bytes: bytes.length,
        independent: outlines(bytes),
      }
    }
    const faces = result.faces.map(observeFace)
    observe(`result`, {
      ...result,
      block:
        result.block.status === `ready`
          ? { ...result.block, faces: result.block.faces.map(observeFace) }
          : result.block,
      faces,
      immutable,
      ...identities,
      engine: {
        statuses: theme.normalizationStatus,
        ratios: theme.fontStyle(),
        code: h.assets.map((a) =>
          theme.codeRole({ weight: a.weight, style: a.style })
        ),
        authoredSize: theme.options.baseFontSize,
        authoredLeading: theme.options.baseLineHeight,
      },
    })
  } catch (error) {
    observe(`result`, { error: String(error) })
  }
}
const driveIdentity = (
  h: Plan,
  observe: (at: string, value: unknown) => void
) => drive(h, observe, true)

const seen = (trace: readonly { value: unknown }[]) => trace[0]?.value as Seen
const fail = (message: string, law: string) => violation(`result`, message, law)
const corrupt =
  (change: (o: Seen) => Seen) =>
  (trace: readonly { checkpoint: string; value: unknown }[]) =>
    trace.map((t) => ({ ...t, value: change(t.value as Seen) }))
// Optional fields may be omitted or present as undefined. Neither that choice
// nor record key insertion order changes a returned descriptor or anchor.
function definedData(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(definedData)
  if (value !== null && typeof value === `object`)
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, definedData(v)])
    )
  return value
}
const same = (a: unknown, b: unknown) =>
  isDeepStrictEqual(definedData(a), definedData(b))
const sameRequests = (actual: unknown[] | undefined, expected: unknown[]) => {
  if (!actual || actual.length !== expected.length) return false
  const remaining = [...actual]
  return expected.every((request) => {
    const index = remaining.findIndex((a) => same(a, request))
    if (index < 0) return false
    remaining.splice(index, 1)
    return true
  })
}
const label = (h: Plan) =>
  `${h.assets.map((a) => `${a.family}/${slot(a)}/${a.resource.slice(-8)}/${a.base64 ? `bytes` : `missing`}/${a.instance}/${a.descriptors?.unicodeRanges ? `ranges` : a.descriptors ? `descriptor` : `bare`}`).join(`;`) || `empty`}/${h.strategy}/${h.mutate ? `mutate` : `unchanged`}`
const fourIndex = validPlans.findIndex((h) => h.assets.length === 4)
const nonInterIndex = validPlans.findIndex(
  (h) => h.assets[0].resource !== sourceInputs[0].resource
)

oracleProperty({
  id: `static-font-family-visible-unverified`,
  work: { ratio: 1.62 },
  owns: [`src/typography/static-font-family.ts`],
  law: {
    statement: `Every invalid group or failed per-face preparation returns a whole-group unverified result with its original requested identities and a nonempty reason.`,
    authority,
    limits: `Empty/mixed/duplicate groups and missing/hash/mismatched/variable/collection members; malformed binary validation belongs to the single-face helper.`,
  },
  histories: { enumerated: invalidPlans },
  model,
  label,
  driver: drive,
  check: (_h, trace, m) => {
    const o = seen(trace)
    return !m.ready &&
      o?.status === `unverified` &&
      typeof o.reason === `string` &&
      !!o.reason.trim() &&
      sameRequests(
        o.requested,
        m.faces.map((f) => f.requested)
      )
      ? pass
      : fail(`invalid group certified or request lost`, `visible unverified`)
  },
  calibrations: [
    {
      name: `partial family certified`,
      law: `visible unverified`,
      history: { enumerated: 5 },
      corrupt: corrupt((o) => ({ ...o, status: `ready` })),
    },
  ],
})

oracleProperty({
  id: `static-font-family-exact-handoff`,
  owns: [`src/typography/static-font-family.ts`],
  law: {
    statement: `Every ready family retains every supplied slot with its exact final resource and measurement, distinct embedded identity and original source provenance.`,
    authority,
    limits: `Selected static Latin TrueType resources; no missing weight/script or byte-transform/backend certification.`,
  },
  histories: { enumerated: validPlans, states: [`singleton`, `four faces`] },
  reached: (h) => [h.assets.length === 1 ? `singleton` : `four faces`],
  model,
  label,
  driver: drive,
  check: (_h, trace, m) => {
    const o = seen(trace)
    if (
      o?.status !== `ready` ||
      o.strategy !== `experimental-upm-v1` ||
      o.faces?.length !== m.faces.length ||
      o.measurements?.length !== m.faces.length
    )
      return fail(
        `prepared face missing: ${JSON.stringify({ status: o?.status, reason: o?.reason, error: o?.error, count: o?.faces?.length })}`,
        `exact handoff`
      )
    for (const expected of m.faces) {
      const f = o.faces.find((f) => slot(f.asset) === slot(expected.requested))
      const a = f?.measurement
      const listed = o.measurements?.filter(
        (a) => slot(a) === slot(expected.requested)
      )
      if (
        !f ||
        !a ||
        listed?.length !== 1 ||
        !same(a, listed[0]) ||
        f.asset.family !== o.family ||
        a.family !== o.family ||
        a.resource !== f.hash ||
        f.asset.resource !== f.hash ||
        a.weight !== expected.requested.weight ||
        a.style !== expected.requested.style ||
        a.synthesis !== `none`
      )
        return fail(`aliased final resource/face borrowed`, `exact handoff`)
      if (!f.provenance)
        return fail(`source provenance missing`, `exact handoff`)
      const { embeddedFamily, postscriptName, ...provenance } = f.provenance
      if (
        !same(provenance, expected.requested) ||
        embeddedFamily !== expected.metrics?.familyName ||
        postscriptName !== expected.metrics?.postscriptName ||
        f.embeddedFamily !== f.independent.familyName ||
        f.embeddedFamily === o.family
      )
        return fail(`source or embedded identity lost`, `exact handoff`)
      if (
        a.unitsPerEm !== expected.upm ||
        a.unitsPerEm !== f.independent.unitsPerEm ||
        a.capHeight !== expected.metrics?.capHeight ||
        a.capHeight !== f.independent.capHeight ||
        a.xHeight !== expected.metrics?.xHeight ||
        a.xHeight !== f.independent.xHeight ||
        a.appearance?.metric !== `latin-prose-ui-v1` ||
        !Number.isFinite(a.appearance.meanGlyphWidth) ||
        Math.abs(a.appearance.meanGlyphWidth - f.independent.width) > 1e-9 ||
        !Number.isFinite(f.residualCorrection) ||
        Math.abs(f.residualCorrection - f.independent.correction) > 1e-12 ||
        f.byteCounts?.original !== expected.size ||
        f.byteCounts?.prepared !== f.bytes
      )
        return fail(
          `final measurement or font byte count differs`,
          `exact handoff`
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `dropped bold face`,
      law: `exact handoff`,
      history: { enumerated: fourIndex },
      corrupt: corrupt((o) => ({ ...o, faces: o.faces!.slice(0, 1) })),
    },
    {
      name: `wrong aliased anchor`,
      law: `exact handoff`,
      history: { enumerated: fourIndex },
      corrupt: corrupt((o) => ({
        ...o,
        measurements: o.measurements!.map((a, i) =>
          i ? a : { ...a, resource: `sha256:wrong` }
        ),
      })),
    },
  ],
})

oracleProperty({
  id: `static-font-family-set-identity`,
  owns: [`src/typography/static-font-family.ts`],
  law: {
    statement: `For every ready resource/face set, the nonempty private CSS family is stable under input order and distinct from different resource/face sets.`,
    authority,
    limits: `Finite selected sets; private alias spelling, result order and authored label casing are free.`,
  },
  histories: { enumerated: validPlans },
  model,
  label,
  driver: driveIdentity,
  check: (_h, trace, m) => {
    const o = seen(trace)
    return o?.status === `ready` &&
      !!o.family?.trim() &&
      o.family === o.repeat &&
      !!o.other &&
      o.family !== o.other &&
      !!o.subset &&
      (m.faces.length === 1 ? o.family === o.subset : o.family !== o.subset)
      ? pass
      : fail(`CSS alias does not identify the supplied set`, `set identity`)
  },
  calibrations: [
    {
      name: `colliding family alias`,
      law: `set identity`,
      history: { enumerated: fourIndex },
      corrupt: corrupt((o) => ({ ...o, other: o.family })),
    },
  ],
})

oracleProperty({
  id: `static-font-family-invocation-snapshot`,
  owns: [`src/typography/static-font-family.ts`],
  law: {
    statement: `For every invocation, the helper leaves caller input unchanged and returns the captured entries, bytes, options and nested descriptors despite immediate caller mutation.`,
    authority,
    limits: `Ordinary typed asset records, Uint8Array bytes and descriptor arrays; hostile accessors/proxies are outside this handoff.`,
  },
  histories: { enumerated: validPlans, states: [`mutate`, `unchanged`] },
  reached: (h) => [h.mutate ? `mutate` : `unchanged`],
  model,
  label,
  driver: drive,
  check: (_h, trace, m) => {
    const o = seen(trace)
    if (
      o?.status !== `ready` ||
      !o.immutable ||
      o.faces?.length !== m.faces.length
    )
      return fail(`invocation data changed`, `invocation snapshot`)
    return m.faces.every((e) => {
      const f = o.faces!.find((f) => slot(f.asset) === slot(e.requested))
      return (
        f?.provenance.resource === e.requested.resource &&
        f?.provenance.family === e.requested.family &&
        same(f.asset.descriptors, e.descriptors)
      )
    })
      ? pass
      : fail(`captured entry/bytes/descriptors lost`, `invocation snapshot`)
  },
  calibrations: [
    {
      name: `borrowed caller descriptors`,
      law: `invocation snapshot`,
      history: { enumerated: 1 },
      corrupt: corrupt((o) => ({
        ...o,
        faces: o.faces!.map((f) => ({
          ...f,
          asset: { ...f.asset, descriptors: { display: `block` } },
        })),
      })),
    },
  ],
})

oracleProperty({
  id: `static-font-family-engine-receiving`,
  owns: [`src/typography/static-font-family.ts`],
  law: {
    statement: `Every ready family works with unchanged Typography exact weight/style receiving; the upright base slot's supplied final residual applies once and sets every slot's em, since emphasis keeps the font designer's sizing; unprovided slots remain unverified, and original-code correction preserves each slot's source geometry at that em and authored sizing.`,
    authority: `${authority} Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font designer's sizing; emphasis inherits the surrounding size, and only each role's base face is normalized.`,
    limits: `Real Node engine at19px/1.625 leading, four supplied slots or singleton; no browser paint/platform claim.`,
  },
  histories: {
    enumerated: validPlans,
    states: [`missing variants`, `complete`],
  },
  reached: (h) => [h.assets.length === 1 ? `missing variants` : `complete`],
  model,
  label,
  driver: drive,
  check: (_h, trace, m) => {
    const o = seen(trace)
    const e = o?.engine
    if (
      o?.status !== `ready` ||
      !e ||
      e.authoredSize !== `19px` ||
      e.authoredLeading !== 1.625 ||
      e.ratios[`font-size-adjust`] !== `none`
    )
      return fail(`ordinary engine receiving unavailable`, `engine receiving`)
    for (const role of e.statuses) {
      if (role.family !== o.family)
        return fail(`wrong engine family`, `engine receiving`)
      for (const face of role.faces) {
        const supplied = o.faces!.find((f) => slot(f.asset) === slot(face))
        if (
          face.status !== (supplied ? `ready` : `unverified`) ||
          face.resource !== (supplied?.hash ?? null)
        )
          return fail(`engine borrowed an unsupplied slot`, `engine receiving`)
      }
    }
    // Emphasis keeps the font designer's sizing: the upright 400 slot's
    // correction sets the em of every slot (decision by Kyle Mathews, GitHub
    // KyleAMathews, 2026-12-08). Without that slot no em is normalized.
    const baseSlot = o.faces!.find(
      (f) => f.asset.weight === 400 && f.asset.style === `normal`
    )
    const baseCorrection = baseSlot?.independent.correction
    for (const expected of m.faces) {
      const f = o.faces!.find(
        (f) => slot(f.asset) === slot(expected.requested)
      )!
      const name =
        f.asset.weight === 400
          ? f.asset.style === `normal`
            ? `normal`
            : `italic`
          : f.asset.style === `normal`
            ? `bold`
            : `bold-italic`
      const ratio = Number(e.ratios[`--type-font-${name}-ratio`])
      if (
        !Number.isFinite(ratio) ||
        Math.abs(ratio - (baseCorrection ?? 1)) > 1e-12
      )
        return fail(
          `final residual was omitted or applied twice`,
          `engine receiving`
        )
      const code = e.code.find((c) => {
        const r = c as { source?: CodeFontAnchor }
        return r.source && slot(r.source) === slot(expected.requested)
      }) as {
        status: string
        source: CodeFontAnchor
        code: CodeFontAnchor
        physicalFontSize: number
        xHeight: number
      }
      if (baseCorrection === undefined) {
        if (code?.status === `ready`)
          return fail(
            `code certified without the base slot's em`,
            `engine receiving`
          )
        continue
      }
      const x =
        (19 * 0.92 * baseCorrection * f.independent.xHeight) /
        f.independent.unitsPerEm
      const physical =
        (x * expected.metrics!.unitsPerEm) / expected.metrics!.xHeight
      if (
        code?.status !== `ready` ||
        code.source.resource !== f.hash ||
        code.code.resource !== expected.requested.resource ||
        !Number.isFinite(code.xHeight) ||
        !Number.isFinite(code.physicalFontSize) ||
        Math.abs(code.xHeight - x) > 1e-10 ||
        Math.abs(code.physicalFontSize - physical) > 1e-10
      )
        return fail(
          `mixed source/code face or correction differs`,
          `engine receiving`
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `original source correction applied again`,
      law: `engine receiving`,
      history: { enumerated: nonInterIndex },
      corrupt: corrupt((o) => ({
        ...o,
        engine: {
          ...o.engine!,
          ratios: { ...o.engine!.ratios, [`--type-font-normal-ratio`]: `1.5` },
        },
      })),
    },
  ],
})
