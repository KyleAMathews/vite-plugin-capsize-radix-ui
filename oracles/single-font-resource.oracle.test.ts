/**
 * A prepared family serves each logical face from one physical resource across
 * ordinary text, block layout and native text inputs. The optional build helper
 * owns the byte/registration handoff; loading and pixel paint have other owners.
 *
 * prepareStaticFontFamily(assets,{strategy:'experimental-upm-v1'})
 * // → one final byte resource per weight/style, shared by every layout view
 * result.block // → symmetric CSS metrics on that same resource
 * new Typography(options,{fonts,preparedSources:[result.binding]})
 * // → native inputs reuse the same final family/resource without another file
 *
 * Changing a few metrics must not duplicate an entire font download. For every
 * supported face, all returned layout views identify the same final bytes and
 * normalized measurements; block symmetry is explicit descriptor context, and
 * native protection uses that ordinary file. Original source/slot identity stays
 * exact and caller bytes stay immutable. Decision by Kyle Mathews (KyleAMathews),
 * November29: no multiple copies of fonts; existing source/normalization and
 * control guarantees continue to apply. Private alias spelling stays free.
 *
 * The model reads supplied face slots and original resources. Hashes independently
 * receive actual bytes; descriptor declarations receive the changed layout
 * context. Asset descriptors retain the public percentage units; binding metrics
 * are em ratios. Twenty-four finite histories cross both sizing strategies, three real
 * fonts, singleton/four real
 * normal/italic400/700 slots and order reversal. The same constructor/context/
 * responsive paths receive automatic shared input binding. Existing artifact
 * and rendered oracles continue to own glyph payloads, geometry and clipping.
 * Limits: supported Latin static fixtures and Node build/JSON handoff; the
 * browser request receiver separately owns cache/network behavior.
 *
 * prepareBlockFontAsset(readyFace /* hhea ascender 0 *\/, `Inter`)
 * // → unverified, with no block descriptors
 *
 * A ready ordinary face can still carry contradictory exact metrics. For every
 * such face whose prepared `hhea` ascender is not positive, the block view is
 * unverified instead of emitting zero or negative symmetric overrides; a
 * positive ascender yields ascent = ascender / unitsPerEm on both sides. The
 * histories rewrite only Inter 400's prepared `hhea` ascender (positive, zero
 * and negative) and re-encode it, so the guard, not parsing, decides.
 */
import { createHash } from "node:crypto"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { prepareStaticFontFamily } from "../src/typography/static-font-family"
import { prepareStaticFontAsset } from "../src/typography/static-font-asset"
import { prepareBlockFontAsset } from "../src/typography/block-font-asset"
import { createRequire } from "node:module"
import { Typography } from "../src/typography/typography"
import {
  sourceInputs,
  outlines,
  decode,
  tables,
} from "./static-font-asset-model"
const digest = (b: Uint8Array) =>
  `sha256:${createHash(`sha256`).update(b).digest(`hex`)}`
const baseHistories = [`inter`, `josefin-sans`, `source-serif-4`].flatMap(
  (family) =>
    [false, true].flatMap((multiple) =>
      [false, true].map((reverse) => ({ family, multiple, reverse }))
    )
)
const histories = baseHistories.flatMap((h) =>
  ([`experimental-upm-v1`, `css-normalization-v1`] as const).map(
    (strategy) => ({ ...h, strategy })
  )
)
type Reading = {
  error?: string
  ready: boolean
  unchanged: boolean
  ordinary: {
    slot: string
    resource: string
    hash: string
    parent: string
    family: string
    unitsPerEm: number
  }[]
  block: {
    slot: string
    resource: string
    hash: string
    parent: string
    metrics?: { ascent: number; descent: number; lineGap: number }
    descriptors?: {
      ascentOverride?: number
      descentOverride?: number
      lineGapOverride?: number
      sizeAdjust?: number
    }
  }[]
  input?: {
    status: string
    family?: string
    css?: string
    faces?: readonly { resource: string; provenance: { resource: string } }[]
  }
  inputViews: {
    status: string
    family?: string
    faces?: { resource: string }[]
  }[][]
}
oracleProperty({
  id: `single-prepared-font-resource`,
  owns: [
    `src/typography/static-font-family.ts#prepareStaticFontFamily`,
    `src/typography/block-font-asset.ts`,
    `src/typography/typography.ts#Typography.constructor`,
  ],
  law: {
    statement: `For every supported prepared face, ordinary text, block metrics views and native inputs reuse one final byte resource with exact source identity, and input binding adds no registration.`,
    authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-29: “we can't load multiple copies of fonts”; existing source-preservation/normalization/native protection laws.`,
    limits: `Twenty-four finite static Latin build/context histories; no network, pixel paint or unsupported-binary certification.`,
  },
  histories: {
    enumerated: histories,
    states: [`single`, `multiple`, `reversed`, `context/width`],
  },
  label: (p) =>
    `${p.family}/${p.multiple ? 4 : 1}/${p.reverse ? `reverse` : `forward`}/${p.strategy}`,
  model: (p) => ({
    slots: sourceInputs
      .filter(
        (f) =>
          f.family === p.family &&
          (p.multiple || (f.weight === 400 && f.style === `normal`))
      )
      .map((f) => {
        const m = outlines(Buffer.from(f.base64, `base64`))
        return {
          slot: `${f.weight}/${f.style}`,
          resource: f.resource,
          unitsPerEm:
            p.strategy === `css-normalization-v1`
              ? m.unitsPerEm
              : Math.round(m.unitsPerEm / m.correction),
        }
      })
      .sort((a, b) => a.slot.localeCompare(b.slot)),
  }),
  reached: (p) => [
    p.multiple ? `multiple` : `single`,
    ...(p.reverse ? [`reversed`] : []),
    `context/width`,
  ],
  driver: async (p, observe) => {
    try {
      const originals = sourceInputs.filter(
        (f) =>
          f.family === p.family &&
          (p.multiple || (f.weight === 400 && f.style === `normal`))
      )
      const assets = originals.map((f) => ({
        ...f,
        bytes: Buffer.from(f.base64, `base64`),
      }))
      if (p.reverse) assets.reverse()
      const before = assets.map((f) => digest(f.bytes)).join(`,`),
        r = await prepareStaticFontFamily(assets, {
          strategy: p.strategy,
        })
      if (r.status !== `ready`) {
        observe(`built`, { ready: false, error: r.reason })
        return
      }
      const input = Reflect.get(r, `input`) as Reading[`input`],
        binding = r.binding
      const fonts = originals.map((f) => {
        const m = outlines(Buffer.from(f.base64, `base64`))
        return {
          ...f,
          synthesis: `none` as const,
          capHeight: m.capHeight,
          xHeight: m.xHeight,
          unitsPerEm: m.unitsPerEm,
          appearance: {
            metric: `latin-prose-ui-v1` as const,
            meanGlyphWidth: m.width,
          },
        }
      })
      const theme = new Typography(
        {
          bodyFontFamily: [p.family],
          headerFontFamily: [p.family],
          codeFontFamily: [p.family],
          contexts: { article: { baseFontSize: `20px` } },
          responsive: {
            breakpoints: [
              { minWidth: 640, options: { baseFontSize: `18.5px` } },
            ],
          },
        },
        { fonts, preparedSources: [binding] }
      )
      // The fixture decoder owns one WASM output buffer: consume each result
      // before starting the next decode, as the artifact model does.
      const unitsPerEm = new Map<string, number>()
      for (const f of r.faces)
        unitsPerEm.set(
          f.asset.resource,
          tables(await decode(f.asset.bytes!))[`head`].readUInt16BE(18)
        )
      observe(`built`, {
        ready: true,
        unchanged: before === assets.map((f) => digest(f.bytes)).join(`,`),
        ordinary: r.faces.map((f) => ({
          slot: `${f.asset.weight}/${f.asset.style}`,
          resource: f.asset.resource,
          hash: digest(f.asset.bytes!),
          parent: f.provenance.resource,
          family: r.family,
          unitsPerEm: unitsPerEm.get(f.asset.resource)!,
        })),
        block:
          r.block.status === `ready`
            ? r.block.faces.map((f) => ({
                slot: `${f.asset.weight}/${f.asset.style}`,
                resource: f.asset.resource,
                hash: digest(f.asset.bytes!),
                parent: f.provenance.resource,
                descriptors: f.asset.descriptors,
                metrics:
                  r.block.status === `ready`
                    ? Reflect.get(
                        r.block.binding.faces.find(
                          (x) =>
                            x.source.weight === f.asset.weight &&
                            x.source.style === f.asset.style
                        )!,
                        `metrics`
                      )
                    : undefined,
              }))
            : [],
        input,
        inputViews: [theme, theme.context(`article`), theme.atWidth(640)].map(
          (t) => t.inputSourceStatus
        ),
      })
    } catch (error) {
      observe(`built`, { ready: false, error: String(error) })
    }
  },
  check: (_p, trace, e) => {
    const r = trace[0]?.value as Reading,
      fail = (m: string) => violation(`built`, m, `one font resource`)
    if (!r?.ready || r.error || !r.unchanged)
      return fail(
        `Supported preparation failed or changed caller bytes: ${r?.error}`
      )
    if (
      r.ordinary.length !== e.slots.length ||
      r.block.length !== e.slots.length
    )
      return fail(`Missing face/view`)
    for (const s of e.slots) {
      const n = r.ordinary.find((f) => f.slot === s.slot),
        b = r.block.find((f) => f.slot === s.slot)
      if (
        !n ||
        !b ||
        n.parent !== s.resource ||
        n.unitsPerEm !== s.unitsPerEm ||
        n.resource !== n.hash ||
        b.hash !== n.hash ||
        b.resource !== n.resource ||
        b.parent !== n.resource
      )
        return fail(
          `Multiple physical resources or incorrect source/sizing strategy for ${s.slot}`
        )
      const m = b.metrics,
        d = b.descriptors
      if (
        !m ||
        !d ||
        !Number.isFinite(m.ascent) ||
        m.ascent <= 0 ||
        m.ascent !== m.descent ||
        m.lineGap !== 0 ||
        d.ascentOverride !== m.ascent * 100 ||
        d.descentOverride !== m.descent * 100 ||
        d.lineGapOverride !== 0 ||
        (d.sizeAdjust !== undefined && d.sizeAdjust !== 1)
      )
        return fail(
          `Symmetry must be explicit unscaled metrics context for ${s.slot}`
        )
    }
    const input = r.input
    if (
      input?.status !== `ready` ||
      input.family !== r.ordinary[0].family ||
      input.css !== `` ||
      input.faces?.length !== e.slots.length ||
      input.faces.some(
        (f) =>
          f.resource !== f.provenance.resource ||
          !r.ordinary.some((n) => n.resource === f.resource)
      )
    )
      return fail(
        `Input protection needs another asset/registration or is missing`
      )
    const resources = JSON.stringify(input.faces!.map((f) => f.resource).sort())
    if (
      r.inputViews.length !== 3 ||
      r.inputViews.some(
        (v) =>
          v.length !== 2 ||
          v.some(
            (i) =>
              i.status !== `ready` ||
              i.family !== input.family ||
              JSON.stringify(i.faces?.map((f) => f.resource).sort()) !==
                resources
          )
      )
    )
      return fail(`Shared source lost through constructor/context/width`)
    return pass
  },
  calibrations: [
    {
      name: `wrong physical size strategy`,
      law: `one font resource`,
      history: { enumerated: 9 },
      corrupt: (trace: readonly Observation[]) => {
        const t = structuredClone(trace)
        ;(t[0].value as Reading).ordinary[0].unitsPerEm += 10
        return t
      },
    },
    {
      name: `second block resource`,
      law: `one font resource`,
      history: { enumerated: 0 },
      corrupt: (trace: readonly Observation[]) => {
        const t = structuredClone(trace)
        ;(t[0].value as Reading).block[0].resource = `second-copy`
        return t
      },
    },
  ],
})

// Exact prepared metrics decide the block view. The codec owns one WASM buffer,
// so each result is copied before the next call.
const codec = createRequire(import.meta.url)(`wawoff2`) as {
  compress(bytes: Uint8Array): Promise<Uint8Array>
  decompress(bytes: Uint8Array): Promise<Uint8Array>
}
const interRegular = sourceInputs.find(
  (f) => f.family === `inter` && f.weight === 400 && f.style === `normal`
)!
const ascenders = [1, 1000, 0, -1, -500]
oracleProperty({
  id: `block-metrics-positive-ascent`,
  owns: [`src/typography/block-font-asset.ts#prepareBlockFontAsset`],
  law: {
    statement: `For every ready ordinary face, the block metrics view is ready with ascent = descent = hhea ascender / unitsPerEm exactly when that ascender is positive, and unverified with no descriptors otherwise.`,
    authority: `TODO.md (Kyle Mathews, GitHub KyleAMathews, 2026-11-29): extend the shared-resource invariant receiver to contradictory zero-ascent ready input; block symmetry requires positive exact prepared metrics.`,
    limits: `Inter 400 under css-normalization-v1 with only its hhea ascender rewritten; other contradictory tables are not generated.`,
  },
  histories: {
    enumerated: ascenders,
    states: [`positive`, `zero`, `negative`],
  },
  label: (a) => `hhea ascender ${a}`,
  reached: (a) => [a > 0 ? `positive` : a === 0 ? `zero` : `negative`],
  model: (a) => ({
    ready: a > 0,
    ascent: a / outlines(Buffer.from(interRegular.base64, `base64`)).unitsPerEm,
  }),
  driver: async (ascender, observe) => {
    try {
      const face = await prepareStaticFontAsset(
        { ...interRegular, bytes: Buffer.from(interRegular.base64, `base64`) },
        { strategy: `css-normalization-v1` }
      )
      if (face.status !== `ready`) throw Error(face.reason)
      const sfnt = Buffer.from(await codec.decompress(face.asset.bytes!))
      for (let n = 0; n < sfnt.readUInt16BE(4); n++) {
        const at = 12 + 16 * n
        if (sfnt.toString(`ascii`, at, at + 4) === `hhea`)
          sfnt.writeInt16BE(ascender, sfnt.readUInt32BE(at + 8) + 4)
      }
      const bytes = Buffer.from(await codec.compress(sfnt))
      const r = await prepareBlockFontAsset(
        {
          ...face,
          asset: { ...face.asset, bytes, resource: digest(bytes) },
        },
        `Inter`
      )
      observe(`block`, {
        status: r.status,
        ...(r.status === `ready`
          ? { metrics: r.metrics, descriptors: r.asset.descriptors }
          : { reason: r.reason }),
      })
    } catch (error) {
      observe(`block`, { status: `error`, reason: String(error) })
    }
  },
  check: (_a, trace, e) => {
    const r = trace[0]?.value as {
      status: string
      reason?: string
      metrics?: { ascent: number; descent: number; lineGap: number }
      descriptors?: {
        ascentOverride?: number
        descentOverride?: number
        lineGapOverride?: number
      }
    }
    const fail = (m: string) => violation(`block`, m, `positive block ascent`)
    if (!e.ready)
      return r?.status === `unverified` && !r.metrics && !r.descriptors
        ? pass
        : fail(`non-positive ascent produced a ${r?.status} block view`)
    if (r?.status !== `ready`)
      return fail(`positive ascent was refused: ${r?.reason}`)
    const m = r.metrics!,
      d = r.descriptors!
    return m.ascent === e.ascent &&
      m.descent === e.ascent &&
      m.lineGap === 0 &&
      d.ascentOverride === e.ascent * 100 &&
      d.descentOverride === e.ascent * 100 &&
      d.lineGapOverride === 0
      ? pass
      : fail(`block metrics differ from the exact hhea ascender`)
  },
  calibrations: [
    {
      name: `zero ascent accepted`,
      law: `positive block ascent`,
      history: { enumerated: 2 },
      corrupt: (trace: readonly Observation[]) => [
        {
          ...trace[0],
          value: {
            status: `ready`,
            metrics: { ascent: 0, descent: 0, lineGap: 0 },
            descriptors: {
              ascentOverride: 0,
              descentOverride: 0,
              lineGapOverride: 0,
            },
          },
        },
      ],
    },
  ],
})
