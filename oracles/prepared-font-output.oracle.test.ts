/**
 * Static-family preparation exposes a JSON binding for the bytes it returns,
 * alongside its existing byte assets. Original logical labels/slots and final
 * resource measurements remain separate; applications need no Node data at run
 * time. The public build entry owns this handoff, not browser font loading.
 *
 * await prepareStaticFontFamily(assets, selected) // → assets plus portable binding
 * JSON.parse(JSON.stringify(result.binding)) // → same source/alias/face metadata
 *
 * For every supported supplied family, the portable binding links each original
 * requested slot to its exact returned asset and final measurement. A rejected
 * family exposes an unverified binding with its requested identity and reason.
 * Authority: approved optional build/final-byte boundary and Kyle Mathews's
 * November29 transparent binding plan. Alias spelling and face order stay free.
 *
 * The model reads source fixture identities. The driver records returned bytes'
 * independent hashes and parsed outline geometry, then the check judges the
 * binding's relation to those public artifacts. This is a relational artifact
 * law; it does not copy the preparer's private naming or transformation logic.
 * Six finite singleton/two-face/missing-byte histories use real static Latin
 * assets. No unsupported-binary campaign, paint or browser claim is made here.
 */
import { prepareStaticFontFamily } from "../src/typography/static-font-family"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { sourceInputs, digest, outlines } from "./static-font-asset-model"
import type { PreparedFontFamily } from "../src/typography/prepared-font-family"

const histories = [`inter`, `josefin-sans`].flatMap((family) =>
  [0, 1, 2].map((count) => ({ family, count }))
)
type Result = {
  status: string
  family?: string
  binding?: PreparedFontFamily
  portable: boolean
  faces: {
    weight: number
    style: string
    resource: string
    x: number
    cap: number
    units: number
    width: number
  }[]
}
const portable = (value: unknown): boolean =>
  value === null || typeof value !== `object`
    ? [`string`, `number`, `boolean`, `undefined`].includes(typeof value) ||
      value === null
    : Array.isArray(value)
      ? value.every(portable)
      : Object.getPrototypeOf(value) === Object.prototype &&
        Object.values(value).every(portable)
oracleProperty({
  id: `prepared-font-portable-output`,
  owns: [`src/typography/static-font-family.ts#prepareStaticFontFamily`],
  law: {
    statement: `Supported static families expose portable original-to-final source bindings for the returned bytes; rejected families retain requested identity and an unverified reason.`,
    authority: `Kyle Mathews (GitHub KyleAMathews),2026-11-29 transparent binding plan and existing optional compiler/final-byte handoff laws.`,
    limits: `Six real static singleton/two-face/missing-byte Node cases; no browser loading/paint or complete artifact audit.`,
  },
  histories: {
    enumerated: histories,
    states: [`single`, `multiple`, `missing`],
  },
  reached: (h) => [
    h.count === 0 ? `missing` : h.count === 1 ? `single` : `multiple`,
  ],
  label: (h) => `${h.family}/${h.count}`,
  model: (h) => ({
    status: h.count ? `ready` : `unverified`,
    requested: sourceInputs
      .filter((s) => s.family === h.family && s.style === `normal`)
      .slice(0, h.count || 1),
  }),
  driver: async (h, observe) => {
    const assets = sourceInputs
      .filter((s) => s.family === h.family && s.style === `normal`)
      .slice(0, h.count || 1)
      .map((s) => ({
        ...s,
        bytes: h.count ? Buffer.from(s.base64, `base64`) : undefined,
      }))
    const result = await prepareStaticFontFamily(assets, {
      strategy: `experimental-upm-v1`,
    })
    const value = Reflect.get(result, `binding`)
    observe(`returned`, {
      status: result.status,
      family: result.status === `ready` ? result.family : undefined,
      binding: value && JSON.parse(JSON.stringify(value)),
      portable: portable(value),
      faces:
        result.status === `ready`
          ? result.faces.map((face) => {
              const raw = outlines(face.asset.bytes)
              return {
                weight: face.asset.weight,
                style: face.asset.style,
                resource: digest(face.asset.bytes),
                x: raw.xHeight,
                cap: raw.capHeight,
                units: raw.unitsPerEm,
                width: raw.width,
              }
            })
          : [],
    })
  },
  check: (_h, trace, expected) => {
    const o = trace[0]?.value as Result | undefined,
      b = o?.binding
    if (
      !o ||
      !b ||
      !o.portable ||
      o.status !== expected.status ||
      b.status !== expected.status
    )
      return violation(
        `returned`,
        `Portable source result missing or status differs`,
        `portable final binding`
      )
    if (b.sourceFamily !== expected.requested[0].family)
      return violation(
        `returned`,
        `Authored source label differs`,
        `portable final binding`
      )
    if (b.status === `unverified`)
      return b.reason &&
        b.requested.length === expected.requested.length &&
        b.requested.every((r) =>
          expected.requested.some(
            (s) =>
              s.resource === r.resource &&
              s.family === r.family &&
              s.weight === r.weight &&
              s.style === r.style
          )
        )
        ? pass
        : violation(
            `returned`,
            `Rejected request provenance lost`,
            `portable final binding`
          )
    if (b.family !== o.family || b.faces.length !== expected.requested.length)
      return violation(
        `returned`,
        `Wrong registration family or face count`,
        `portable final binding`
      )
    for (const face of b.faces) {
      const source = expected.requested.find(
        (s) => s.weight === face.source.weight && s.style === face.source.style
      )
      const final = o.faces.find(
          (f) =>
            f.weight === face.source.weight && f.style === face.source.style
        ),
        m = face.measurement
      if (
        !source ||
        !final ||
        face.source.resource !== source.resource ||
        face.source.family !== source.family ||
        face.source.instance !== `static` ||
        face.resource !== final.resource ||
        m.resource !== final.resource ||
        m.family !== b.family ||
        m.weight !== final.weight ||
        m.style !== final.style ||
        m.synthesis !== `none` ||
        m.xHeight !== final.x ||
        m.capHeight !== final.cap ||
        m.unitsPerEm !== final.units ||
        Math.abs(m.appearance!.meanGlyphWidth - final.width) > 1e-8
      )
        return violation(
          `returned`,
          `Binding does not identify final bytes and original slot`,
          `portable final binding`
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `borrowed final resource`,
      law: `portable final binding`,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((t) => {
          const value = structuredClone(t.value) as Result
          if (value.binding?.status === `ready`)
            value.binding.faces[0].measurement.resource = `borrowed`
          return { ...t, value }
        }),
    },
  ],
})
