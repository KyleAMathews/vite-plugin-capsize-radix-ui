/**
 * This oracle receives prepared input assets in real Radix/MUI text fields at
 * settled loaded checkpoints. It owns the prepared font's promise to retain
 * tested ink while leaving authored physical size and native geometry intact.
 *
 * ```ts
 * prepareNativeInputSource(asset, anchors)
 * // → its CSS/family retain H, Ågypqj and placeholders in native text fields
 * // → loaded A/B/A source/size changes retain reference placement and editing
 * ```
 * A valid derived font is not a browser paint certificate. The source's internal
 * metrics participate in native editors even when its outlines are unchanged.
 * For every loaded supported asset, original and prepared controls retain the
 * same frames, insets and physical size with independent Inter reference
 * placement under the existing .15px target accuracy; .01px checks apply to
 * same-path repetition and unchanged frames/sizes, not to raw baseline equality
 * between two metric representations. Both baselines retain independent targets.
 * Antialiased coverage is compared in a rectangle from original-source bounds;
 * dark-pixel counts remain diagnostics because subpixel placement can move
 * pixels across that threshold without changing ink. Capacity-limited grayscale
 * transport preserves the same one-device-pixel neighborhood and 2% unmatched
 * bound; global coverage retains the 97% guard. Extents remain independent.
 * Tested glyph and placeholder paint fit the unclipped original
 * face within device-pixel rounding; native typing, selection and scrolling
 * remain functional. Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23:
 * approved optional protected-input source, geometry, paint and evidence laws.
 *
 * The pure model uses authored role sizes and exact original outline anchors.
 * Original controls receive the ordinary adapters; prepared controls consume
 * the public CSS/family without a second source scale. The reference span keeps
 * original bytes. Derived measurement identity is transferred only under the
 * separately checked byte-preservation contract; both resource identities and
 * actual loaded faces stay observable. Missing build evidence is not painted
 * success. Geometry, paint and native editing have separate properties.
 *
 * All76normal demo faces plus eight supplementary300/500fixtures, three Radix/two distinct MUI variants,
 *12..22px bodies, three profiles and explicit theme leading are represented.
 * Native input CSS remains normal, as the adapters specify. This receiver does
 * selects either direct artifact receiving or automatic family binding through
 * ORACLE_INPUT_BINDING. It does not claim arbitrary explicit input CSS,
 * caret paint, intrinsic width in constrained grids, variable/CFF/real-italic
 * or cross-OS coverage. Auxiliary unprotected late-load paths are not evidence
 * for protected-face lifecycle; only settled A/B/A checkpoints are judged.
 */
import { lowercase as appearanceLowercase } from "./apparent-size-model"
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  prepareNativeInputSource,
  prepareNativeInputFamily,
  type NativeInputSourceResult,
} from "../src/typography/font-source-build"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  closeNativeInputs,
  renderNativeInputs,
  type PreparedInputOutcome as InputOutcome,
} from "./native-input-driver"
import { historySignal } from "./browser-test-scope"
import { controlPhysical } from "./control-size-model"
import { withinDeviceRows } from "./raster-alignment"
import {
  faceFromBytes,
  normalInEveryEngine,
  type Face,
} from "./line-box-models"
const faces = codeAnchors
  .filter((a) => a.style === `normal` && a.synthesis === `none`)
  .map((a) => `${a.family}|${a.weight}`)
const raw = codeFontSources()
const automatic = process.env.ORACLE_INPUT_BINDING === `automatic`
const arbitrary = fc.record({
  face: fc.constantFrom(...faces),
  base: fc.double({ min: 12, max: 22, noNaN: true, noDefaultInfinity: true }),
  leading: fc.constantFrom(1, 1.45, 1.9),
  profile: fc.constantFrom(
    `compact` as const,
    `regular` as const,
    `extended` as const
  ),
  update: fc.boolean(),
  next: fc.constantFrom(`inter`, `work-sans`, `josefin-sans`, `epilogue`),
})
type H = {
  face: string
  base: number
  leading: number
  profile: `compact` | `regular` | `extended`
  update: boolean
  next: string
}
function plan(h: H) {
  const [font, weight] = h.face.split(`|`)
  // Resolve the next choice only among exact supplied instances of this weight.
  // This is history legality, not a product font-fallback policy.
  const next = faces.includes(`${h.next}|${weight}`) ? h.next : `inter`
  return {
    next,
    font,
    weight: Number(weight),
    base: h.base,
    leading: h.leading,
    profile: h.profile,
    update: h.update,
    override: 0,
  }
}
const near = (a: number | null | undefined, b: number, tolerance = 0.01) =>
  typeof a === `number` &&
  Number.isFinite(a) &&
  Number.isFinite(b) &&
  Math.abs(a - b) <= tolerance
const witness = (h: H): H => ({
  ...h,
  face: `josefin-sans|400`,
  base: 16,
  leading: 1.45,
  profile: `regular`,
  update: false,
})
const histories = {
  arbitrary,
  fixed: [
    {
      name: `fractional Space Mono antialias phase`,
      history: {
        face: `space-mono|700`,
        base: 12.560763184474661,
        leading: 1.9,
        profile: `regular` as const,
        update: false,
        next: `josefin-sans`,
      },
    },
    {
      name: `fractional Inter antialias phase`,
      history: {
        face: `inter|400`,
        base: 12.483535298146307,
        leading: 1.45,
        profile: `regular` as const,
        update: false,
        next: `inter`,
      },
    },
  ],
  runs: 25,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    `update`,
    `fractional`,
    ...[`compact`, `regular`, `extended`].map((p) => `profile-${p}`),
    ...[1, 1.45, 1.9].map((l) => `leading-${l}`),
    ...faces.map((f) => `face-${f}`),
  ],
  constructed: [
    ...([`compact`, `regular`, `extended`] as const).map((profile) => ({
      name: `profile ${profile}`,
      enters: [`profile-${profile}`],
      build: (h: H): H => ({ ...witness(h), profile }),
    })),
    ...[1, 1.45, 1.9].map((leading) => ({
      name: `leading ${leading}`,
      enters: [`leading-${leading}`],
      build: (h: H): H => ({ ...witness(h), leading }),
    })),

    ...faces.map((face) => ({
      name: `prepared ${face}`,
      enters: [`face-${face}`],
      build: (h: H): H => ({ ...witness(h), face }),
    })),
    {
      name: `loaded source roundtrip`,
      enters: [`update`],
      build: (h: H): H => ({ ...witness(h), update: true, next: `epilogue` }),
    },
    {
      name: `fractional native floor`,
      enters: [`fractional`],
      build: (h: H): H => ({
        ...witness(h),
        face: `inter|400`,
        base: 12.492187023162842,
      }),
    },
  ],
}
type Ready = Extract<NativeInputSourceResult, { status: `ready` }>
const assets = new Map<string, Promise<NativeInputSourceResult>>()
async function prepare(family: string, weight: number) {
  const key = `${family}|${weight}`
  if (!assets.has(key)) {
    const f = raw.find(
        (f) =>
          f.family === family && f.weight === weight && f.style === `normal`
      )!,
      a = codeAnchors.find(
        (a) =>
          a.family === family && a.weight === weight && a.style === `normal`
      )!
    assets.set(
      key,
      prepareNativeInputSource(
        {
          family,
          weight,
          style: `normal`,
          instance: `static`,
          resource: a.resource,
          bytes: Buffer.from(f.base64, `base64`),
        },
        [a]
      )
    )
  }
  return assets.get(key)!
}
type Reading = {
  original?: InputOutcome
  prepared?: InputOutcome
  artifacts: {
    family: string
    resource: string
    originalFamily: string
    originalResource: string
    weight: number
    /** The prepared bytes' own vertical metrics, read here with fontkit. */
    face: Face
  }[]
  error?: string
}
afterAll(closeNativeInputs)
for (const law of [`geometry`, `paint`, `editing`] as const)
  oracleProperty({
    id: `protected-input-${automatic ? `automatic-` : ``}${law}`,
    // A generated test takes about 160s on macOS and over 300s on a loaded
    // 8-vCPU Linux host; on a shared pool Arclet (2026-12-12) some exceeded
    // 600s. A time budget only: the laws are unchanged.
    timeout: 1800000,
    owns: [`src/typography/native-input-source.ts`],
    law: {
      statement: {
        geometry: `For every settled supported prepared input, authored physical sizing, native frames/insets and reference baselines survive loaded source/size changes without a second normalization.`,
        paint: `For every tested loaded supported sample and placeholder, prepared native inputs retain the unclipped original-source ink within device-pixel rounding.`,
        editing: `For every loaded supported prepared input, real native text entry, selection, deletion, focus and horizontal scrolling remain functional.`,
      }[law],
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: approved protected-input geometry, measured paint and native behavior laws.`,
      limits: `All available normal static demo faces and finite sizes/profiles, constrained Radix/MUI text fields. Automatic binding is selected by ORACLE_INPUT_BINDING=automatic; finite selected receiving does not certify all adapters, caret paint, protected fallback lifecycle, real italic/CFF/variable or cross-OS certification. Paint lanes are aligned by up to one device row before mass is compared, and ink tops and bottoms must be within one device row unaligned (decision by Kyle Mathews, 2026-12-08).`,
    },
    histories,
    model: (h: H) => {
      const p = plan(h)
      return (h.update ? [h.base, h.base + 0.5, h.base] : [h.base]).map(
        (base, i) => {
          const family = i === 1 ? p.next : p.font
          return {
            family,
            base,
            rows: [`radix`, `mui`].flatMap((host) =>
              [1, 2, 3].map((n) => {
                const size =
                    host === `radix`
                      ? base * 2 ** [-0.5, -0.25, 0][n - 1]
                      : base,
                  weight = host === `radix` ? 400 : p.weight
                const a = codeAnchors.find(
                  (a) =>
                    a.family === family &&
                    a.weight === weight &&
                    a.style === `normal`
                )!
                return {
                  key: `${host}-${n}`,
                  reference: size,
                  physical: controlPhysical(size, a),
                  lowercase: appearanceLowercase(size, a),
                  originalResource: a.resource,
                  weight,
                }
              })
            ),
          }
        }
      )
    },
    reached: (h) => [
      `face-${h.face}`,
      `profile-${h.profile}`,
      `leading-${h.leading}`,
      ...(h.update ? [`update`] : []),
      ...(h.base % 1 !== 0 ? [`fractional`] : []),
    ],
    driver: async (h, observe) => {
      const o: Reading = { artifacts: [] }
      try {
        const p = plan(h),
          families = [...new Set([p.font, ...(h.update ? [p.next] : [])])],
          results = await Promise.all(
            families.flatMap((f) =>
              [...new Set([400, p.weight])].map((w) => prepare(f, w))
            )
          )
        const unavailable = results.find((r) => r.status !== `ready`)
        if (unavailable) {
          o.error = `unverified asset: ${unavailable.status === `unverified` ? unavailable.reason : ``}`
        } else {
          let sources = results as Ready[]
          // The theme is configured with its prepared input sources, as real
          // use does (decision by Kyle Mathews, 2026-12-09: direct receiving
          // configures the theme with its prepared input sources, as real
          // use does). Direct receiving then sets the artifact's own face on
          // each input; automatic binding uses the theme's family.
          const inputFamilies = await Promise.all(
            families.map(async (family) => {
              const anchors = codeAnchors.filter(
                (a) => a.family === family && a.synthesis === `none`
              )
              const assets = anchors.map((a) => ({
                family,
                weight: a.weight,
                style: a.style,
                resource: a.resource,
                instance: `static` as const,
                bytes: Buffer.from(
                  raw.find(
                    (f) =>
                      f.family === family &&
                      f.weight === a.weight &&
                      f.style === a.style
                  )!.base64,
                  `base64`
                ),
              }))
              return prepareNativeInputFamily(assets, anchors)
            })
          )
          if (automatic)
            sources = sources.map((source) => {
              const group = inputFamilies.find(
                (f) => f.sourceFamily === source.provenance.family
              )
              if (group?.status !== `ready`)
                throw Error(`automatic family unavailable`)
              return { ...source, family: group.family, css: group.css }
            })
          o.artifacts = sources.map((s) => ({
            family: s.family,
            resource: s.resource,
            originalFamily: s.provenance.family,
            originalResource: s.provenance.resource,
            weight: s.provenance.weight,
            face: faceFromBytes(s.family, s.bytes),
          }))
          o.original = await renderNativeInputs(p, historySignal(), {
            sources: [],
            nextFont: p.next,
          })
          o.prepared = await renderNativeInputs(p, historySignal(), {
            sources,
            families: inputFamilies,
            automatic,
            nextFont: p.next,
            keyboard: true,
          })
        }
      } catch (error) {
        o.error = String(error)
      }
      observe(`controls`, o)
    },
    check: (_h, trace, m) => {
      const o = trace[0]?.value as Reading
      const fail = (s: string) => violation(`controls`, s, law)
      if (
        !o ||
        o.error ||
        !o.original?.ok ||
        !o.prepared?.ok ||
        o.original.errors.length ||
        o.prepared.errors.length
      )
        return fail(
          `receiver error: ${JSON.stringify(o?.error ?? o?.prepared?.error ?? o?.original?.error)}`
        )
      const original = o.original,
        prepared = o.prepared
      if (
        original.phases.length !== m.length ||
        prepared.phases.length !== m.length
      )
        return fail(`missing checkpoints`)
      if (prepared.sources?.length !== o.artifacts.length)
        return fail(
          `prepared face was not loaded ${JSON.stringify(prepared.sources)}`
        )
      for (let i = 0; i < m.length; i++) {
        const expected = m[i],
          p = prepared.phases[i],
          control = original.phases[i]
        if (
          p.runtime.length !== 6 ||
          p.runtimeRepeat.length !== 6 ||
          p.caps.length !== 6 ||
          p.placeholder.length !== 6
        )
          return fail(`missing native roles`)
        for (const e of expected.rows) {
          const a = p.runtime.find((r) => r.key === e.key)!,
            b = control.runtime.find((r) => r.key === e.key)!,
            again = p.runtimeRepeat.find((r) => r.key === e.key)!
          const artifact = o.artifacts.find(
            (s) => s.originalFamily === expected.family && s.weight === e.weight
          )!
          const loaded = p.sourceFaces?.find(
            (s) =>
              s.family === artifact?.family &&
              s.resource === artifact.resource &&
              s.originalResource === e.originalResource
          )
          if (loaded?.loaded !== true)
            return fail(
              `${e.key} active source was not loaded at its checkpoint ${JSON.stringify(p.sourceFaces)}`
            )
          if (
            !artifact ||
            artifact.originalResource !== e.originalResource ||
            !a.family.includes(artifact.family) ||
            a.measurement.resource !== artifact.resource ||
            a.measurement.status !== `ready`
          )
            return fail(`${e.key} derived/source identity mismatch`)
          if (law === `geometry`) {
            for (const field of [
              `width`,
              `height`,
              `inputHeight`,
              `baseline`,
              `size`,
            ] as const)
              if (
                (field !== `baseline` && !near(a[field], b[field])) ||
                !near(a[field], again[field])
              )
                return fail(
                  `${e.key} ${field} changed ${JSON.stringify({ original: b[field], prepared: a[field], repeat: again[field], target: (a.height + (e.reference * 1490) / 2048) / 2 })}`
                )
            if (
              !near(a.offset, again.offset) ||
              !near(
                b.baseline,
                (b.height + (e.reference * 1490) / 2048) / 2,
                0.15
              ) ||
              !near(a.size, e.physical, 0.02) ||
              !near(
                a.baseline,
                (a.height + (e.reference * 1490) / 2048) / 2,
                0.15
              ) ||
              !near(a.measurement.lowercase, e.lowercase, 0.1) ||
              a.paddingLeft !== b.paddingLeft ||
              a.paddingRight !== b.paddingRight ||
              a.indent !== b.indent ||
              // The prepared input's line box is the decided one for its own
              // face (decision by Kyle Mathews, 2026-12-07: input line box is
              // max(theme line height, the face's full ink height),
              // consistent across engines), not the original face's.
              !near(
                parseFloat(a.line),
                Math.max(
                  e.reference * plan(_h).leading,
                  normalInEveryEngine(artifact.face, a.size)
                ),
                0.02
              )
            )
              return fail(`${e.key} authored reference geometry differs`)
          }
          if (law === `paint`)
            for (const sample of [
              p.runtime,
              p.runtimeRepeat,
              p.caps,
              p.placeholder,
            ]) {
              const k = sample.find((r) => r.key === e.key)!.paint,
                dpr = Number(process.env.ORACLE_DPR || 1)
              if (
                !k ||
                !Object.values(k).every(Number.isFinite) ||
                !k.referenceCount ||
                !k.actualCount ||
                k.referenceMass <= 0 ||
                k.actualMass <= 0 ||
                !withinDeviceRows(k.actualTop, k.referenceTop, dpr) ||
                !withinDeviceRows(k.actualBottom, k.referenceBottom, dpr) ||
                k.missingMass > k.referenceMass * 0.02 ||
                k.extraMass > k.actualMass * 0.02 ||
                k.actualMass < k.referenceMass * 0.97
              )
                return fail(
                  `${e.key} lost original sample paint ${JSON.stringify(k)}`
                )
            }
        }
        if (law === `editing`) {
          const keys = expected.rows.map((row) => row.key)
          if (
            p.editing.length !== keys.length ||
            new Set(p.editing.map((editor) => editor.key)).size !==
              keys.length ||
            p.editing.some((editor) => !keys.includes(editor.key ?? ``))
          )
            return fail(`missing or duplicate editors`)
          for (const e of p.editing) {
            const long = `0123456789`.repeat(10),
              expected = long.slice(0, 98) + long.slice(99)
            if (
              e.tag !== `INPUT` ||
              e.type !== `text` ||
              e.value !== `native editing` ||
              e.start !== 1 ||
              e.end !== 2 ||
              !e.active ||
              e.long.value !== expected ||
              e.long.position !== 98 ||
              !e.long.scrolled
            )
              return fail(`${e.key} native editing differs`)
          }
        }
      }
      return pass
    },
    calibrations: [
      ...(law === `paint`
        ? [`mass loss`, `crop`, `spatial loss`].map((fault) => ({
            name: `paint ${fault}`,
            law,
            history: { constructed: `prepared josefin-sans|400` },
            corrupt: (trace: readonly Observation[]) =>
              structuredClone(trace).map((entry) => {
                const p = (entry.value as Reading).prepared!.phases[0]
                  .runtime[0].paint
                if (fault === `mass loss`) p.actualMass = p.referenceMass * 0.94
                else if (fault === `crop`) p.actualTop = p.referenceTop + 2
                else p.missingMass = p.referenceMass * 0.1
                return entry
              }),
          }))
        : []),
      ...(law === `editing`
        ? [`duplicate`, `missing`, `tag`, `type`].map((fault) => ({
            name: `wrong editor ${fault}`,
            law,
            history: { constructed: `prepared josefin-sans|400` },
            corrupt: (trace: readonly Observation[]) =>
              structuredClone(trace).map((entry) => {
                const p = (entry.value as Reading).prepared!.phases[0]
                if (fault === `duplicate`)
                  p.editing = p.editing.map(() => ({ ...p.editing[0] }))
                else if (fault === `missing`) p.editing.pop()
                else if (fault === `tag`) p.editing[0].tag = `DIV`
                else p.editing[0].type = `password`
                return entry
              }),
          }))
        : []),
      ...(law === `geometry`
        ? [`size`, `baseline`, `height`, `lowercase-null`].map((field) => ({
            name: `nonfinite ${field}`,
            law,
            history: { constructed: `prepared josefin-sans|400` },
            corrupt: (trace: readonly Observation[]) =>
              structuredClone(trace).map((e) => {
                const o = e.value as Reading,
                  a = o.prepared!.phases[0].runtime[0]
                if (field === `lowercase-null`) a.measurement.lowercase = null
                else a[field as `size` | `baseline` | `height`] = NaN
                return e
              }),
          }))
        : []),

      ...(law === `geometry`
        ? [
            {
              name: `nonfinite lowercase`,
              law,
              history: { constructed: `prepared josefin-sans|400` },
              corrupt: (trace: readonly Observation[]) =>
                structuredClone(trace).map((e) => {
                  const o = e.value as Reading
                  o.prepared!.phases[0].runtime[0].measurement.lowercase =
                    Number.NaN
                  return e
                }),
            },
          ]
        : []),

      {
        name: `corrupt ${law}`,
        law,
        history: { constructed: `prepared josefin-sans|400` },
        corrupt: (trace: readonly Observation[]) =>
          structuredClone(trace).map((e) => {
            const o = e.value as Reading
            const p = o.prepared!.phases[0]
            if (law === `geometry`) p.runtime[0].size += 1
            else if (law === `paint`) p.runtime[0].paint.actualCount = 0
            else p.editing[0].long.scrolled = false
            return e
          }),
      },
    ],
  })
