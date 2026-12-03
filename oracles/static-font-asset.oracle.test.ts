/**
 * This oracle owns selected experimental static asset preparation at its returned
 * result. Source resource/face verification, preserved glyph/advance/shaping/hint
 * payloads, private naming, Inter vertical metrics, and final-byte measurement
 * remain separate from the byte-preserving source compiler and browser paint.
 *
 * ```ts
 * await prepareStaticFontAsset(source, { strategy: 'experimental-upm-v1' })
 * // → private WOFF2 asset, exact final-resource measurement and residual correction
 * await prepareStaticFontAsset(wrongWeight, { strategy: 'experimental-upm-v1' })
 * // → unverified with original requested identity and a reason
 * ```
 * A source already scaled to Inter appearance still needs its own final-byte
 * measurement: integer UPM leaves a residual and private naming changes its hash.
 * For every supported source, preparation preserves its original input and all
 * non-metadata table payloads, and binds returned evidence to the served bytes.
 * For every unsupported or mismatched premise, it returns visibly unverified.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28: selected optional
 * asset preparation under the exact-resource, final-byte and once-only laws in
 * docs/overnight-plan-20261128.md and asset-followup/README.md.
 *
 * The model independently decodes SFNT artifacts and parses source outlines. Its
 * direct-ratio appearance equation and fixed Inter metric ratios predict integer
 * UPM, measurements and preserved data without importing production helpers.
 * Finite generated source/fault combinations include hash, parser, static-face,
 * authored-alias and descriptor boundaries. Corrupted observations calibrate
 * each law; authored source mutants exercise actual preparation decisions.
 * This does not certify native paint, hint execution, pixels, platform support,
 * licensing permission, variable fonts or collections. Serialization order is free.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { prepareStaticFontAsset } from "../src/typography/static-font-asset"
import type { FontSourceAsset } from "../src/typography/font-source-build"
import {
  sourceWithLocaleNames,
  uniqueNames,
} from "./static-font-asset-structure-model"
import {
  decode,
  digest,
  names,
  outlines,
  sourceInputs,
  tables,
} from "./static-font-asset-model"

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28: docs/overnight-plan-20261128.md slice1 and asset-followup/README.md handoff boundary.`
const faults = [
  `none`,
  `missing`,
  `hash`,
  `malformed`,
  `truncated`,
  `variable`,
  `collection`,
  `weight`,
  `weight-zero`,
  `weight-high`,
  `weight-nan`,
  `style`,
  `blank-family`,
  `prior-adjustment`,
  `prior-metrics`,
  `strategy`,
  `actual-collection`,
  `actual-variable`,
  `name-format`,
  `head-upm-low`,
  `head-upm-high`,
  `directory-bounds`,
  `duplicate-table`,
  `raw-sfnt`,
  `signature`,
  `windows-high`,
  `authored-alias`,
  `locale-names`,
] as const
type Fault = (typeof faults)[number]
type Plan = { source: (typeof sourceInputs)[number]; fault: Fault }
const supported = [
  `none`,
  `raw-sfnt`,
  `signature`,
  `windows-high`,
  `authored-alias`,
  `locale-names`,
] as const
const isSupported = (fault: Fault) =>
  (supported as readonly string[]).includes(fault)
const valid: Plan[] = sourceInputs.flatMap((source) =>
  (source.weight === 400 && source.style === `normal`
    ? [...supported]
    : [`none` as const]
  ).map((fault) => ({ source, fault }))
)
async function drive(h: Plan, observe: (at: string, value: unknown) => void) {
  const asset: FontSourceAsset = {
    ...h.source,
    bytes: Buffer.from(h.source.base64, `base64`),
  }
  const options = { strategy: `experimental-upm-v1` as const }
  if (h.fault === `missing`) asset.bytes = undefined
  if (h.fault === `hash`) asset.resource = `sha256:wrong`
  if (h.fault === `malformed`) asset.bytes = Buffer.from(`broken font`)
  if (h.fault === `truncated`) asset.bytes = asset.bytes!.slice(0, 30)
  if (h.fault === `actual-collection`)
    asset.bytes = Buffer.from(`ttcf000000000000`)
  if (h.fault === `actual-variable`) {
    asset.bytes = await decode(asset.bytes!)
    // Replace one directory tag with fvar: unsupported regardless of its payload.
    Buffer.from(`fvar`).copy(asset.bytes as Buffer, 12)
  }
  if (
    [`malformed`, `truncated`, `actual-collection`, `actual-variable`].includes(
      h.fault
    )
  )
    asset.resource = digest(asset.bytes!)
  if (h.fault === `variable` || h.fault === `collection`)
    asset.instance = h.fault
  if (h.fault === `weight`) asset.weight = asset.weight === 700 ? 400 : 700
  if (h.fault === `weight-zero`) asset.weight = 0
  if (h.fault === `weight-high`) asset.weight = 1001
  if (h.fault === `weight-nan`) asset.weight = NaN
  if (h.fault === `style`)
    asset.style = asset.style === `normal` ? `italic` : `normal`
  if (h.fault === `blank-family`) asset.family = ` `
  if (h.fault === `prior-adjustment`) asset.descriptors = { sizeAdjust: 1.1 }
  if (h.fault === `prior-metrics`) asset.descriptors = { ascentOverride: 90 }
  if (h.fault === `strategy`) Object.assign(options, { strategy: `automatic` })
  if (
    [
      `raw-sfnt`,
      `signature`,
      `windows-high`,
      `name-format`,
      `head-upm-low`,
      `head-upm-high`,
      `directory-bounds`,
      `duplicate-table`,
    ].includes(h.fault)
  ) {
    const b = await decode(asset.bytes!)
    const offsets: Record<string, number> = {}
    for (let i = 0; i < b.readUInt16BE(4); i++)
      offsets[b.toString(`ascii`, 12 + i * 16, 16 + i * 16)] = 12 + i * 16
    if (h.fault === `signature`) b.write(`DSIG`, offsets.STAT, 4, `ascii`)
    if (h.fault === `windows-high`) {
      const at = b.readUInt32BE(offsets[`OS/2`] + 8)
      b.writeUInt16BE(65000, at + 74)
      b.writeUInt16BE(64000, at + 76)
    }
    if (h.fault === `name-format`)
      b.writeUInt16BE(1, b.readUInt32BE(offsets.name + 8))
    if (h.fault === `head-upm-low` || h.fault === `head-upm-high`)
      b.writeUInt16BE(
        h.fault === `head-upm-low` ? 15 : 16385,
        b.readUInt32BE(offsets.head + 8) + 18
      )
    if (h.fault === `directory-bounds`) b.writeUInt32BE(b.length + 1, 20)
    if (h.fault === `duplicate-table`) b.copy(b, 28, 12, 16)
    asset.bytes = b
    asset.resource = digest(b)
  }
  if (h.fault === `authored-alias`)
    asset.family = `Authored CSS alias with spaces`
  if (h.fault === `locale-names`) {
    asset.bytes = await sourceWithLocaleNames(asset.bytes!)
    asset.resource = digest(asset.bytes)
  }
  const inputResource = asset.resource,
    inputFamily = asset.family
  const before = JSON.stringify(asset)
  try {
    const result = await prepareStaticFontAsset(asset, options)
    if (result.status !== `ready`) {
      observe(`result`, {
        ...result,
        input: {
          family: asset.family,
          weight: asset.weight,
          style: asset.style,
          resource: asset.resource,
          instance: asset.instance,
        },
        immutable: before === JSON.stringify(asset),
      })
      return
    }
    const original = tables(await decode(asset.bytes!))
    const final = tables(await decode(result.asset.bytes!))
    const hashTables = (t: Record<string, Buffer>) =>
      Object.fromEntries(
        Object.entries(t)
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
          .map(([tag, b]) => [tag, digest(b)])
      )
    const payload = (t: Record<string, Buffer>) => {
      const copy = Object.fromEntries(
        Object.entries(t).map(([tag, b]) => [tag, Buffer.from(b)])
      )
      copy.head.fill(0, 8, 12)
      copy.head.fill(0, 18, 20)
      copy.hhea.fill(0, 4, 10)
      copy[`OS/2`].fill(0, 68, 78)
      // sxHeight is a controlled metric: checked against the outline below.
      if (copy[`OS/2`].length >= 90 && copy[`OS/2`].readUInt16BE(0) >= 2)
        copy[`OS/2`].fill(0, 86, 88)
      delete copy.name
      delete copy.DSIG
      return hashTables(copy)
    }
    const measured = outlines(result.asset.bytes!)
    const repeated = await prepareStaticFontAsset(asset, options)
    observe(`result`, {
      status: result.status,
      provenance: result.provenance,
      family: result.asset.family,
      weight: result.asset.weight,
      style: result.asset.style,
      resource: result.asset.resource,
      finalHash: digest(result.asset.bytes!),
      immutable: before === JSON.stringify(asset),
      deterministic:
        repeated.status === `ready` &&
        repeated.asset.resource === result.asset.resource,
      inputResource,
      inputFamily,
      sourceSize: asset.bytes!.length,
      finalSize: result.asset.bytes!.length,
      byteCounts: result.byteCounts,
      sourceTables: payload(original),
      finalTables: payload(final),
      sourceNames: names(original.name),
      finalNames: names(final.name),
      uniqueNames: uniqueNames(final.name),
      repeatedUniqueNames:
        repeated.status === `ready`
          ? uniqueNames(tables(await decode(repeated.asset.bytes!)).name)
          : [],
      finalName: measured.familyName,
      finalPostscript: measured.postscriptName,
      hasSignature: `DSIG` in final,
      unitsPerEm: final.head.readUInt16BE(18),
      vertical: [
        final.hhea.readInt16BE(4),
        final.hhea.readInt16BE(6),
        final.hhea.readInt16BE(8),
        final[`OS/2`].readInt16BE(68),
        final[`OS/2`].readInt16BE(70),
        final[`OS/2`].readInt16BE(72),
        final[`OS/2`].readUInt16BE(74),
        final[`OS/2`].readUInt16BE(76),
      ],
      xHeightField:
        final[`OS/2`].length >= 90 && final[`OS/2`].readUInt16BE(0) >= 2
          ? final[`OS/2`].readInt16BE(86)
          : null,
      sourceWindows: [
        original[`OS/2`].readUInt16BE(74),
        original[`OS/2`].readUInt16BE(76),
      ],
      measurement: result.measurement,
      residualCorrection: result.residualCorrection,
      independentlyMeasured: measured,
    })
  } catch (error) {
    observe(`result`, { error: String(error) })
  }
}
type Observation = { [key: string]: unknown }
const corrupt =
  (field: string, value: unknown) =>
  (trace: readonly { checkpoint: string; value: unknown }[]) =>
    trace.map((t) => ({
      ...t,
      value: { ...(t.value as object), [field]: value },
    }))
const fail = (message: string, law: string) => violation(`result`, message, law)

oracleProperty({
  id: `static-font-asset-verification`,
  owns: [`src/typography/static-font-asset.ts#prepareStaticFontAsset`],
  law: {
    statement: `Every source is immutable; unsupported or mismatched resource/static-face/strategy/descriptor premises return unverified with their requested identity.`,
    authority,
    limits: `Finite faults and selected real static TrueType fixtures; no network face selection.`,
  },
  histories: {
    enumerated: sourceInputs.flatMap((source) =>
      faults.map((fault) => ({ source, fault }))
    ),
    states: [...faults],
  },
  reached: (h) => [h.fault],
  model: (h) => ({ ready: isSupported(h.fault) }),
  label: (h) =>
    `${h.source.family}-${h.source.weight}-${h.source.style}-${h.fault}`,
  driver: drive,
  check: (_h, trace, expected) => {
    const o = trace[0]?.value as Observation
    if (!o?.immutable)
      return fail(`source mutated or preparation threw`, `source verification`)
    if (expected.ready)
      return o.status === `ready`
        ? pass
        : fail(`supported static source refused`, `source verification`)
    const request = o.requested as Record<string, unknown> | undefined
    const input = o.input as Record<string, unknown> | undefined
    if (
      !request ||
      !input ||
      Object.keys(input).some((k) => !Object.is(input[k], request[k]))
    )
      return fail(`original requested identity lost`, `source verification`)
    return o.status === `unverified` &&
      typeof o.reason === `string` &&
      !!request?.resource
      ? pass
      : fail(
          `unsupported premise certified or identity lost`,
          `source verification`
        )
  },
  calibrations: [
    {
      name: `invalid source certified`,
      law: `source verification`,
      history: { enumerated: 1 },
      corrupt: corrupt(`status`, `ready`),
    },
  ],
})
async function driveArtifact(
  h: Plan,
  observe: (at: string, value: unknown) => void
) {
  let artifact: Record<string, unknown> = {}
  await drive(h, (_at, value) => {
    artifact = value as Record<string, unknown>
  })
  try {
    const source = sourceInputs.find(
      (f) =>
        f.family !== h.source.family &&
        f.weight === h.source.weight &&
        f.style === h.source.style
    )!
    const other = await prepareStaticFontAsset(
      { ...source, bytes: Buffer.from(source.base64, `base64`) },
      { strategy: `experimental-upm-v1` }
    )
    observe(`result`, {
      ...artifact,
      otherFamily: other.status === `ready` ? other.asset.family : null,
      otherUniqueNames:
        other.status === `ready`
          ? uniqueNames(tables(await decode(other.asset.bytes!)).name)
          : [],
    })
  } catch (error) {
    observe(`result`, { ...artifact, otherError: String(error) })
  }
}
oracleProperty({
  id: `static-font-asset-artifact`,
  owns: [`src/typography/static-font-asset.ts`],
  law: {
    statement: `Every selected static artifact renders the same glyphs as its source: outlines, advances, shaping and hints unchanged, original legal metadata and input bytes preserved, with deterministic private names. Only the metrics the library controls change: common Inter ascent/descent with protective internal leading at its integer UPM, and an OS/2 x-height (sxHeight, where the table has one) equal to the top of its own x outline, so every engine reads the same ex.`,
    authority: `${authority} Decision by Kyle Mathews, 2026-12-03: preparing may modify a font file, as long as it renders the same in the browser apart from the controlled metrics, x-height included; no byte range is prescribed.`,
    limits: `Selected static TrueType resources; signatures removed, encoding/order not prescribed, no paint or hint-execution claim.`,
  },
  histories: {
    enumerated: valid,
    states: [`inter`, `josefin-sans`, `source-serif-4`],
  },
  reached: (h) => [h.source.family],
  model: (h) => {
    const f = outlines(Buffer.from(h.source.base64, `base64`))
    return {
      upm: Math.round(f.unitsPerEm / f.correction),
      originalFamily: f.familyName,
      originalPostscript: f.postscriptName,
      above: f.above,
      below: f.below,
    }
  },
  label: (h) =>
    `${h.source.family}-${h.source.weight}-${h.source.style}-${h.fault}`,
  driver: driveArtifact,
  check: (_h, trace, m) => {
    const o = trace[0]?.value as Observation
    if (
      o?.status !== `ready` ||
      !o.immutable ||
      !o.deterministic ||
      o.hasSignature
    )
      return fail(
        `artifact unavailable, mutable, nondeterministic or signed`,
        `artifact preservation`
      )
    if (JSON.stringify(o.sourceTables) !== JSON.stringify(o.finalTables))
      return fail(
        `glyph/advance/shaping/hint or unselected metadata changed`,
        `artifact preservation`
      )
    const family = o.family as string
    if (
      !family?.trim() ||
      family === m.originalFamily ||
      o.finalName !== family ||
      !o.finalPostscript ||
      o.finalPostscript === m.originalPostscript ||
      o.family === o.otherFamily
    )
      return fail(`private internal names missing`, `artifact preservation`)
    const ids = o.uniqueNames as ReturnType<typeof uniqueNames>
    const otherIds = o.otherUniqueNames as typeof ids
    if (
      !ids?.length ||
      !otherIds?.length ||
      JSON.stringify(ids) !== JSON.stringify(o.repeatedUniqueNames) ||
      new Set(ids.map((n) => n.text)).size !== 1 ||
      ids.some(
        (n) =>
          !n.text ||
          otherIds.some(
            (other) => other.locale === n.locale && other.text === n.text
          )
      )
    )
      return fail(
        `private unique identity is nondeterministic, inconsistent across locales or shared across resources`,
        `artifact preservation`
      )
    const originals = o.sourceNames as {
      id: number
      key: string
      bytes: string
    }[]
    const finals = o.finalNames as typeof originals
    const renamed = new Set([1, 2, 3, 4, 6, 16, 17, 18, 20, 21, 22, 25])
    if (
      JSON.stringify(
        originals
          .filter((n) => !renamed.has(n.id))
          .map((n) => JSON.stringify(n))
          .sort()
      ) !==
      JSON.stringify(
        finals
          .filter((n) => !renamed.has(n.id))
          .map((n) => JSON.stringify(n))
          .sort()
      )
    )
      return fail(
        `retained copyright/license/other name records changed`,
        `artifact preservation`
      )
    if (
      finals
        .filter((n) => renamed.has(n.id))
        .some((n) =>
          originals.some(
            (a) =>
              a.key === n.key &&
              a.bytes === n.bytes &&
              ![2, 17, 22].includes(n.id)
          )
        )
    )
      return fail(
        `original identity leaked into modified font names`,
        `artifact preservation`
      )
    const [wa, wd] = o.sourceWindows as number[]
    const ascent = Math.round((1984 * m.upm) / 2048),
      descent = Math.round((-494 * m.upm) / 2048)
    const actual = o.vertical as number[]
    const fixed = [
      [0, ascent],
      [1, descent],
      [3, ascent],
      [4, descent],
      [6, Math.max(wa, Math.ceil((2269 * m.upm) / 2048))],
      [7, Math.max(wd, Math.ceil((660 * m.upm) / 2048))],
    ]
    const measured = o.independentlyMeasured as { xTop: number }
    if (
      o.xHeightField !== null &&
      o.xHeightField !== Math.round(measured.xTop)
    )
      return fail(
        `OS/2 x-height ${o.xHeightField} is not the x outline's top ${Math.round(measured.xTop)}`,
        `artifact preservation`
      )
    return o.unitsPerEm === m.upm &&
      fixed.every(([index, value]) => actual[index] === value) &&
      [actual[2], actual[5]].every(
        (gap) =>
          gap >= 0 &&
          ascent - descent + gap >= 2 * m.upm &&
          ascent + gap / 2 >= m.above &&
          -descent + gap / 2 >= m.below
      )
      ? pass
      : fail(
          `integer UPM or common Inter vertical metrics differ`,
          `artifact preservation`
        )
  },
  calibrations: [
    {
      name: `hint payload lost`,
      law: `artifact preservation`,
      history: { enumerated: 1 },
      corrupt: corrupt(`finalTables`, {}),
    },
    {
      name: `x-height field not the outline`,
      law: `artifact preservation`,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        corrupt(
          `xHeightField`,
          ((trace[0]?.value as Observation)?.xHeightField as number) + 37
        )(trace),
    },
  ],
})
oracleProperty({
  id: `static-font-asset-handoff`,
  owns: [`src/typography/static-font-asset.ts#prepareStaticFontAsset`],
  law: {
    statement: `Every ready asset carries its own exact resource/face measurement, original provenance, separate font byte counts and actual residual correction for unchanged Typography receiving.`,
    authority,
    limits: `Build artifact handoff only; authored-size/profile/mixed-source rendering is covered by shared receiving.`,
  },
  histories: {
    enumerated: valid,
    states: [`inter`, `josefin-sans`, `source-serif-4`],
  },
  reached: (h) => [h.source.family],
  model: (h) => ({ source: h.source }),
  label: (h) =>
    `${h.source.family}-${h.source.weight}-${h.source.style}-${h.fault}`,
  driver: drive,
  check: (_h, trace, m) => {
    const o = trace[0]?.value as Observation,
      p = o?.provenance as Record<string, unknown>,
      f = o?.measurement as Record<string, unknown>,
      a = f?.appearance as Record<string, unknown>,
      measured = o?.independentlyMeasured as ReturnType<typeof outlines>,
      counts = o?.byteCounts as Record<string, unknown>
    if (o?.status !== `ready` || o.resource !== o.finalHash || !f || !measured)
      return fail(
        `final resource unavailable or mismatched`,
        `final-byte handoff`
      )
    if (
      p.resource !== o.inputResource ||
      p.family !== o.inputFamily ||
      p.weight !== m.source.weight ||
      p.style !== m.source.style ||
      p.instance !== `static`
    )
      return fail(`original source provenance lost`, `final-byte handoff`)
    if (
      f.resource !== o.finalHash ||
      f.family !== o.family ||
      f.weight !== o.weight ||
      f.style !== o.style ||
      f.synthesis !== `none`
    )
      return fail(`final face identity borrowed`, `final-byte handoff`)
    for (const key of [`unitsPerEm`, `capHeight`, `xHeight`] as const)
      if (f[key] !== measured[key])
        return fail(`final outline metric differs`, `final-byte handoff`)
    if (
      a?.metric !== `latin-prose-ui-v1` ||
      Math.abs(Number(a.meanGlyphWidth) - measured.width) > 1e-9 ||
      Math.abs(Number(o.residualCorrection) - measured.correction) > 1e-12
    )
      return fail(
        `final measurement or actual residual differs`,
        `final-byte handoff`
      )
    return counts.original === o.sourceSize && counts.prepared === o.finalSize
      ? pass
      : fail(`font byte counts lost`, `final-byte handoff`)
  },
  calibrations: [
    {
      name: `residual forced to one`,
      law: `final-byte handoff`,
      history: {
        enumerated: valid.findIndex(
          (h) =>
            h.source.family === `josefin-sans` &&
            h.source.weight === 400 &&
            h.source.style === `normal` &&
            h.fault === `none`
        ),
      },
      corrupt: corrupt(`residualCorrection`, 1),
    },
  ],
})
