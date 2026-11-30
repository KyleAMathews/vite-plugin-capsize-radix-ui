/**
 * This oracle strengthens exact-source verification across the async call
 * boundary and artifact validity at the returned name table. It owns preparation
 * of a selected static resource when caller storage changes before settlement.
 *
 * ```ts
 * const pending = prepareStaticFontAsset(source, selectedStrategy)
 * source.bytes = anotherResource // → ready remains bound to original input, or unverified
 * await prepareStaticFontAsset(source, selectedStrategy) // → sorted OpenType name records
 * ```
 * For every ready result after caller mutation, provenance, payloads and selected
 * strategy identify one original call input, never a mixture of different fonts.
 * Returning unverified is also allowed when drift is detected. For every prepared
 * artifact, name records follow OpenType platform/encoding/language/nameID order.
 * These strengthen the existing exact-resource and valid-private-artifact laws.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28: exact final-resource
 * preparation; the source compiler stays separate and byte-preserving.
 *
 * Independent source-table parsing predicts preserved table hashes; source
 * mutation happens synchronously after the public async call starts. The driver
 * records public results and final name keys. No implementation helper predicts
 * either. This does not establish arbitrary concurrent shared-memory safety or
 * validate the semantics of every OpenType table.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { prepareStaticFontAsset } from "../src/typography/static-font-asset"
import {
  decode,
  digest,
  names,
  sourceInputs,
  tables,
} from "./static-font-asset-model"
import type { FontSourceAsset } from "../src/typography/font-source-build"

const source = sourceInputs[0],
  other = sourceInputs.find((f) => f.family !== source.family)!
const kinds = [
  `unchanged`,
  `replace-resource`,
  `replace-request`,
  `in-place-bytes`,
  `strategy`,
  `descriptors`,
  `display`,
  `ranges`,
] as const
const original = {
  family: source.family,
  weight: source.weight,
  style: source.style,
  resource: source.resource,
  instance: source.instance,
}
const payloads = (bytes: Uint8Array) => {
  const t = tables(bytes)
  return Object.fromEntries(
    Object.entries(t)
      .filter(
        ([tag]) => ![`head`, `hhea`, `OS/2`, `name`, `DSIG`].includes(tag)
      )
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([tag, b]) => [tag, digest(b)])
  )
}
oracleProperty({
  id: `static-font-asset-call-snapshot`,
  owns: [`src/typography/static-font-asset.ts#prepareStaticFontAsset`],
  law: {
    statement: `A ready result after asynchronous caller mutation remains bound to the original exact resource/face and selected strategy; detected drift may instead remain unverified.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28: exact original provenance and final-byte handoff.`,
    limits: `Synchronous caller mutations immediately after invocation, not SharedArrayBuffer worker races.`,
  },
  histories: { enumerated: [...kinds], states: [...kinds] },
  reached: (h) => [h],
  model: () => ({ original }),
  driver: async (kind, observe) => {
    const bytes = Buffer.from(source.base64, `base64`)
    const asset: FontSourceAsset = {
      ...source,
      bytes,
      descriptors: { display: `swap`, unicodeRanges: [{ start: 0, end: 127 }] },
    }
    const options = { strategy: `experimental-upm-v1` as const }
    try {
      const pending = prepareStaticFontAsset(asset, options)
      if (kind === `replace-resource` || kind === `replace-request`) {
        asset.bytes = Buffer.from(other.base64, `base64`)
        asset.resource = other.resource
      }
      if (kind === `replace-request`) {
        asset.family = other.family
        asset.weight = other.weight
        asset.style = other.style
      }
      if (kind === `in-place-bytes`) bytes[0] = 0
      if (kind === `strategy`) Object.assign(options, { strategy: `automatic` })
      if (kind === `descriptors`) asset.descriptors!.sizeAdjust = 1.2
      if (kind === `display`) asset.descriptors!.display = `block`
      if (kind === `ranges`)
        (
          asset.descriptors!.unicodeRanges![0] as { start: number; end: number }
        ).end = 999
      const result = await pending
      observe(
        `result`,
        result.status === `ready`
          ? {
              status: result.status,
              strategy: result.strategy,
              provenance: result.provenance,
              tables: payloads(await decode(result.asset.bytes)),
              sourceTables: payloads(
                await decode(Buffer.from(source.base64, `base64`))
              ),
              display: result.asset.descriptors?.display,
              ranges: result.asset.descriptors?.unicodeRanges,
            }
          : result
      )
    } catch (error) {
      observe(`result`, { error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as {
      status?: string
      strategy?: string
      provenance?: Record<string, unknown>
      requested?: Record<string, unknown>
      reason?: string
      tables?: unknown
      sourceTables?: unknown
      display?: string
      ranges?: unknown
    }
    const identity = o?.status === `ready` ? o.provenance : o?.requested
    if (
      !identity ||
      Object.entries(m.original).some(([k, v]) => identity[k] !== v)
    )
      return violation(
        `result`,
        `source identity mixed across async boundary`,
        `exact call source`
      )
    if (o.status === `unverified`)
      return o.reason
        ? pass
        : violation(
            `result`,
            `unverified drift lost reason`,
            `exact call source`
          )
    return o.status === `ready` &&
      o.strategy === `experimental-upm-v1` &&
      o.display === `swap` &&
      JSON.stringify(o.ranges) === JSON.stringify([{ start: 0, end: 127 }]) &&
      JSON.stringify(o.tables) === JSON.stringify(o.sourceTables)
      ? pass
      : violation(
          `result`,
          `ready artifact came from changed caller inputs`,
          `exact call source`
        )
  },
  calibrations: [
    {
      name: `borrowed async provenance`,
      law: `exact call source`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as object),
            provenance: { ...original, resource: other.resource },
          },
        })),
    },
  ],
})
oracleProperty({
  id: `static-font-asset-name-validity`,
  owns: [`src/typography/static-font-asset.ts`],
  law: {
    statement: `Every ready private name table orders records by platform, encoding, language and nameID as OpenType requires.`,
    authority: `OpenType name table record ordering; selected valid-private-font preparation decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-28.`,
    limits: `Record ordering only, not a complete OpenType validator or a prescribed overall serialization.`,
  },
  histories: {
    enumerated: sourceInputs.filter(
      (f) => f.weight === 400 && f.style === `normal`
    ),
    states: [`inter`, `josefin-sans`, `source-serif-4`],
  },
  reached: (h) => [h.family],
  label: (h) => h.family,
  model: () => ({}),
  driver: async (h, observe) => {
    try {
      const result = await prepareStaticFontAsset(
        { ...h, bytes: Buffer.from(h.base64, `base64`) },
        { strategy: `experimental-upm-v1` }
      )
      observe(
        `name`,
        result.status === `ready`
          ? {
              status: result.status,
              keys: names(tables(await decode(result.asset.bytes)).name).map(
                (n) => n.key.split(`:`).map(Number)
              ),
            }
          : result
      )
    } catch (error) {
      observe(`name`, { error: String(error) })
    }
  },
  check: (_h, trace) => {
    const o = trace[0]?.value as { status: string; keys?: number[][] }
    const keys = o?.keys
    if (o?.status !== `ready` || !keys)
      return violation(
        `name`,
        `valid static source unavailable`,
        `valid name table`
      )
    const wrong = keys.some(
      (key, i) =>
        i > 0 &&
        key.some(
          (n, j) =>
            n < keys[i - 1][j] &&
            key.slice(0, j).every((v, k) => v === keys[i - 1][k])
        )
    )
    return wrong
      ? violation(
          `name`,
          `private name records are out of OpenType order`,
          `valid name table`
        )
      : pass
  },
  calibrations: [
    {
      name: `reversed name keys`,
      law: `valid name table`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as object),
            keys: [
              [3, 1, 1033, 17],
              [3, 1, 1033, 1],
            ],
          },
        })),
    },
  ],
})
