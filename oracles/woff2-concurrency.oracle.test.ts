/**
 * This oracle owns concurrent request isolation at the returned static asset,
 * static family and native-input build results. Each overlapping valid-font
 * request retains its exact source/face, final bytes and measurement instead of
 * borrowing a neighbor's pooled codec memory.
 *
 * ```ts
 * await Promise.all([prepareStaticFontAsset(a, strategy), prepareStaticFontAsset(b, strategy)])
 * // → each request's own serial artifact and original provenance
 * await Promise.all([prepareStaticFontFamily(faces, strategy), prepareNativeInputSource(a, anchors)])
 * // → isolated ready results, including simultaneous compression and decoding
 * ```
 * Serial calls can pass while concurrent valid requests refuse one another:
 * a decoder result can be a view into memory that compression reuses. The
 * requested face identifies the input; the completed artifact identifies the
 * returned bytes; the serial control supplies an independent-order relation.
 * For every supported valid request in an overlapping batch, its completed
 * artifact equals its serial control and retains its own source identity,
 * final-resource measurement and independently predicted outline geometry.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29: preserve existing
 * exact-source/final-byte handoff and concurrent isolation across build helpers.
 *
 * The pure model reads only fixture identities and independently parsed source
 * outlines, using direct appearance ratios to predict prepared integer UPM.
 * Enumerated histories include same and different sources, overlapping families
 * and mixed native/static work. The driver drains every promise, records errors
 * as plain observations and parses output without calling the shared decoder.
 * The check compares every result, not merely batch completion. Completion order
 * and private alias spelling remain free; fixed real Latin TrueType resources
 * do not certify other outlines, malformed inputs, browser paint or worker realms.
 */
import { isDeepStrictEqual } from "node:util"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { prepareStaticFontAsset } from "../src/typography/static-font-asset"
import { prepareStaticFontFamily } from "../src/typography/static-font-family"
import { prepareNativeInputSource } from "../src/typography/native-input-source"
import type { CodeFontAnchor } from "../src/typography/code-roles"
import type { FontSourceAsset } from "../src/typography/font-source-build"
import { digest, outlines, sourceInputs } from "./static-font-asset-model"

type Job = { kind: `static` | `family` | `native`; sources: number[] }
type Plan = { name: string; jobs: Job[] }
const strategy = { strategy: `experimental-upm-v1` as const }
const groups = [0, 1, 2].map((family) =>
  [0, 1, 2, 3].map((n) => family * 4 + n)
)
const histories: Plan[] = [
  {
    name: `same resource`,
    jobs: [0, 0].map((i) => ({ kind: `static`, sources: [i] })),
  },
  {
    name: `same family faces`,
    jobs: groups[0].map((i) => ({ kind: `static`, sources: [i] })),
  },
  {
    name: `different resources`,
    jobs: [0, 4, 8].map((i) => ({ kind: `static`, sources: [i] })),
  },
  {
    name: `same family requests`,
    jobs: [groups[0], groups[0]].map((sources) => ({
      kind: `family`,
      sources,
    })),
  },
  {
    name: `different family requests`,
    jobs: [groups[0], groups[1]].map((sources) => ({
      kind: `family`,
      sources,
    })),
  },
  {
    name: `same source mixed helpers`,
    jobs: [
      { kind: `static`, sources: [4] },
      { kind: `native`, sources: [4] },
    ],
  },
  {
    name: `different source mixed helpers`,
    jobs: [
      { kind: `static`, sources: [0] },
      { kind: `native`, sources: [4] },
      { kind: `native`, sources: [8] },
    ],
  },
  {
    name: `family native and static`,
    jobs: [
      { kind: `family`, sources: groups[1] },
      { kind: `native`, sources: [0] },
      { kind: `static`, sources: [8] },
    ],
  },
]
const source = (index: number) => {
  const { base64, ...asset } = sourceInputs[index]
  return { ...asset, bytes: Buffer.from(base64, `base64`) }
}
const requested = (index: number) => {
  const { family, weight, style, resource, instance } = sourceInputs[index]
  return { family, weight, style, resource, instance }
}
function anchor(index: number): CodeFontAnchor {
  const input = source(index),
    f = outlines(input.bytes)
  return {
    family: input.family,
    weight: input.weight,
    style: input.style,
    synthesis: `none`,
    resource: input.resource,
    capHeight: f.capHeight,
    xHeight: f.xHeight,
    unitsPerEm: f.unitsPerEm,
    appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: f.width },
  }
}
type Face = {
  family: string
  weight: number
  style: string
  resource: string
  hash: string
  provenance: Pick<
    FontSourceAsset,
    `family` | `weight` | `style` | `resource` | `instance`
  >
  measurement: CodeFontAnchor
  geometry: ReturnType<typeof outlines>
  bytes: number
  residual?: number
}
type Seen = {
  status: string
  reason?: string
  faces?: Face[]
  family?: string
  cssHash?: string
}
async function run(job: Job): Promise<Seen> {
  try {
    if (job.kind === `family`) {
      const result = await prepareStaticFontFamily(
        job.sources.map(source),
        strategy
      )
      if (result.status !== `ready`)
        return { status: result.status, reason: result.reason }
      return {
        status: result.status,
        family: result.family,
        faces: result.faces.map((f) => ({
          family: f.asset.family,
          weight: f.asset.weight,
          style: f.asset.style,
          resource: f.asset.resource,
          hash: digest(f.asset.bytes),
          bytes: f.asset.bytes.length,
          provenance: f.provenance,
          measurement: f.measurement,
          geometry: outlines(f.asset.bytes),
          residual: f.residualCorrection,
        })),
      }
    }
    const input = source(job.sources[0])
    if (job.kind === `native`) {
      const result = await prepareNativeInputSource(input, [
        anchor(job.sources[0]),
      ])
      if (result.status !== `ready`)
        return { status: result.status, reason: result.reason }
      return {
        status: result.status,
        family: result.family,
        cssHash: digest(Buffer.from(result.css)),
        faces: [
          {
            family: result.family,
            weight: result.provenance.weight,
            style: result.provenance.style,
            resource: result.resource,
            hash: digest(result.bytes),
            bytes: result.bytes.length,
            provenance: result.provenance,
            measurement: result.measurement,
            geometry: outlines(result.bytes),
          },
        ],
      }
    }
    const result = await prepareStaticFontAsset(input, strategy)
    if (result.status !== `ready`)
      return { status: result.status, reason: result.reason }
    return {
      status: result.status,
      family: result.asset.family,
      faces: [
        {
          family: result.asset.family,
          weight: result.asset.weight,
          style: result.asset.style,
          resource: result.asset.resource,
          hash: digest(result.asset.bytes),
          bytes: result.asset.bytes.length,
          provenance: result.provenance,
          measurement: result.measurement,
          geometry: outlines(result.asset.bytes),
          residual: result.residualCorrection,
        },
      ],
    }
  } catch (error) {
    return { status: `error`, reason: String(error) }
  }
}
type Observation = { serial: Seen[]; concurrent: Seen[]; started: number }
// The serial relation is supplementary: the input model below separately judges
// exact provenance and metrics, so two equally wrong artifacts cannot pass it.
async function drive(h: Plan, observe: (at: string, value: unknown) => void) {
  const serial: Seen[] = []
  for (const job of h.jobs) serial.push(await run(job))
  const results = await Promise.allSettled(h.jobs.map(run))
  const concurrent = results.map(
    (r): Seen =>
      r.status === `fulfilled`
        ? r.value
        : { status: `error`, reason: String(r.reason) }
  )
  observe(`completed`, { serial, concurrent, started: h.jobs.length })
}

oracleProperty({
  id: `woff2-valid-request-isolation`,
  owns: [
    `src/typography/woff2-owned.ts#ownedWoff2`,
    `src/typography/static-font-asset.ts#prepareStaticFontAsset`,
    `src/typography/static-font-family.ts#prepareStaticFontFamily`,
    `src/typography/native-input-source.ts#prepareNativeInputSource`,
  ],
  law: {
    statement: `Every overlapping supported valid-font request retains its own exact source/face, serial artifact and final measurement across static asset, family and native-input preparation.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-29: existing exact-source/final-byte handoff and concurrent isolation promises; native-input-source oracle and docs/overnight-plan-20261128.md.`,
    limits: `Three selected Latin static TrueType families, 400/700 normal/italic; no malformed binaries, browser paint or separate worker realms.`,
  },
  histories: { enumerated: histories, states: histories.map((h) => h.name) },
  reached: (h) => [h.name],
  label: (h) => h.name,
  model: (h) =>
    h.jobs.map((job) => ({
      kind: job.kind,
      faces: job.sources.map((index) => ({
        requested: requested(index),
        metrics: outlines(source(index).bytes),
      })),
    })),
  driver: drive,
  check: (_h, trace, expected) => {
    const o = trace[0]?.value as Observation
    const fail = (message: string) =>
      violation(`completed`, message, `concurrent isolation`)
    if (
      !o ||
      o.started !== expected.length ||
      o.concurrent.length !== expected.length
    )
      return fail(`request omitted`)
    for (let i = 0; i < expected.length; i++) {
      const actual = o.concurrent[i],
        serial = o.serial[i],
        model = expected[i]
      if (serial?.status !== `ready` || actual?.status !== `ready`)
        return fail(
          `valid request refused at ${i}: serial=${serial?.status}, concurrent=${actual?.status}, reason=${actual?.reason}`
        )
      if (!isDeepStrictEqual(actual, serial))
        return fail(`concurrent artifact borrowed or changed at ${i}`)
      if (actual.faces?.length !== model.faces.length)
        return fail(`supplied face omitted at ${i}`)
      for (const expectedFace of model.faces) {
        const f = actual.faces.find(
          (f) =>
            f.weight === expectedFace.requested.weight &&
            f.style === expectedFace.requested.style
        )
        if (!f || f.resource !== f.hash)
          return fail(`final bytes/resource mismatch at ${i}`)
        const identity = f.provenance
        if (
          !identity ||
          Object.entries(expectedFace.requested).some(
            ([k, v]) => !Object.is(identity[k as keyof typeof identity], v)
          )
        )
          return fail(`original source/face borrowed at ${i}`)
        const units =
          model.kind === `native`
            ? expectedFace.metrics.unitsPerEm
            : Math.round(
                expectedFace.metrics.unitsPerEm /
                  expectedFace.metrics.correction
              )
        if (
          f.geometry.unitsPerEm !== units ||
          f.geometry.xHeight !== expectedFace.metrics.xHeight ||
          f.geometry.capHeight !== expectedFace.metrics.capHeight ||
          Math.abs(f.geometry.width - expectedFace.metrics.width) > 1e-9
        )
          return fail(`wrong source outlines at ${i}`)
        const a = f.measurement
        if (
          !a ||
          a.weight !== f.weight ||
          a.style !== f.style ||
          a.synthesis !== `none` ||
          a.capHeight !== f.geometry.capHeight ||
          a.xHeight !== f.geometry.xHeight ||
          a.unitsPerEm !== f.geometry.unitsPerEm
        )
          return fail(`source/measurement face mismatch at ${i}`)
        if (model.kind === `native`) {
          if (
            a.resource !== expectedFace.requested.resource ||
            a.family !== expectedFace.requested.family
          )
            return fail(`original native anchor borrowed at ${i}`)
        } else if (
          a.resource !== f.hash ||
          a.family !== f.family ||
          !Number.isFinite(f.residual) ||
          Math.abs(f.residual! - f.geometry.correction) > 1e-12
        )
          return fail(`final-byte measurement borrowed at ${i}`)
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `valid neighbor refused`,
      law: `concurrent isolation`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as Observation),
            concurrent: [
              { status: `unverified` },
              ...(t.value as Observation).concurrent.slice(1),
            ],
          },
        })),
    },
    {
      name: `source swapped`,
      law: `concurrent isolation`,
      history: { enumerated: 2 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: {
            ...(t.value as Observation),
            concurrent: [...(t.value as Observation).concurrent].reverse(),
          },
        })),
    },
  ],
})
