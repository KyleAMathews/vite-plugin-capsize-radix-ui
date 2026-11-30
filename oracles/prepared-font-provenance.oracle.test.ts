/**
 * Prepared source provenance crosses project transport and native-input binding
 * without substituting an original resource for its transformed file. These
 * are the existing exact-source and lossless inspection laws with prepared
 * metadata as an added receiving dimension, not a native-paint certificate.
 *
 * parseTypographyProject(projectWithPreparedSources) // → same portable source data
 * theme.inputSourceStatus // → ready only for the active real source resources
 *
 * The transport model retains caller JSON data; the input model compares exact
 * source sets selected by the explicit route. All input identities are opaque
 * controlled metadata; browser files and editing remain later receiving work.
 * Prepared routes additionally share the primary alias/resource; separate
 * protected aliases remain a legacy CSS-only metadata path.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { isDeepStrictEqual } from "node:util"
import {
  Typography,
  type NativeInputFamily,
  type CodeFontAnchor,
} from "../src/typography"
import { parseTypographyProject } from "../mcp/src/schema"
import {
  inputs,
  names,
  type ReadyBinding,
  type History,
} from "./prepared-font-binding-model"

const transportHistories: History[] = [
  `absent`,
  `valid`,
  `rejected`,
  `duplicate`,
  `subset`,
  `borrowed`,
].flatMap((fault) =>
  [false, true].map((synthetic) => ({
    fault: fault as History[`fault`],
    synthetic,
  }))
)
oracleProperty({
  id: `prepared-font-project-transport`,
  owns: [`mcp/src/schema.ts#parseTypographyProject`],
  law: {
    statement: `The project transport retains supported portable prepared-source metadata, including explicit unavailable-source provenance.`,
    authority: `Existing lossless project/input source transport and Kyle Mathews (GitHub KyleAMathews),2026-11-29 transparent prepared-source plan.`,
    limits: `Twelve schema-valid JSON histories; strict existing positive/finite measurement validation remains unchanged, no stdio/browser claim.`,
  },
  histories: { enumerated: transportHistories, states: [`absent`, `provided`] },
  reached: (h) => [inputs(h).preparedSources.length ? `provided` : `absent`],
  model: (h) =>
    JSON.parse(
      JSON.stringify({
        config: { bodyFontFamily: [names.body] },
        measurements: inputs(h),
      })
    ),
  driver: (h, observe) => {
    const project = JSON.parse(
      JSON.stringify({
        config: { bodyFontFamily: [names.body] },
        measurements: inputs(h),
      })
    )
    try {
      observe(`parsed`, { project: parseTypographyProject(project) })
    } catch (error) {
      observe(`parsed`, { error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as { project?: unknown; error?: string }
    return o && !o.error && isDeepStrictEqual(o.project, m)
      ? pass
      : violation(
          `parsed`,
          `Portable source data rejected or changed`,
          `prepared project transport`
        )
  },
  calibrations: [
    {
      name: `removed prepared sources`,
      law: `prepared project transport`,
      history: { enumerated: 2 },
      corrupt: (trace) =>
        trace.map((t) => {
          const value = structuredClone(t.value) as {
            project: { measurements: { preparedSources?: unknown[] } }
          }
          delete value.project.measurements.preparedSources
          return { ...t, value }
        }),
    },
  ],
})

const nativeHistories = [false, true].flatMap((prepared) =>
  [false, true].flatMap((final) =>
    [false, true].map((shared) => ({ prepared, final, shared }))
  )
)
oracleProperty({
  id: `prepared-font-native-input-identity`,
  owns: [
    `src/typography/typography.ts#Typography.constructor`,
    `src/typography/typography.ts#Typography.context`,
    `src/typography/typography.ts#Typography.snapshot`,
    `src/typography/typography.ts#Typography.fontFamily`,
    `src/typography/typography.ts#Typography.fontFace`,
    `src/typography/prepared-font-family.ts#resolvePreparedFontSources`,
    `src/typography/native-input-family.ts#resolveInputSource`,
  ],
  law: {
    statement: `Native-input protection binds only to exact active real-source evidence; prepared routes also reuse the primary registration and physical resource.`,
    authority: `Existing exact native-input source/measurement binding law and Kyle Mathews (GitHub KyleAMathews),2026-11-29: no multiple font copies.`,
    limits: `Eight controlled complete-source metadata histories; no file loading, browser paint or caret claim.`,
  },
  histories: {
    enumerated: nativeHistories,
    states: [
      `css`,
      `asset`,
      `original-input`,
      `final-input`,
      `shared`,
      `companion`,
    ],
  },
  reached: (h) => [
    h.prepared ? `asset` : `css`,
    h.final ? `final-input` : `original-input`,
    h.shared ? `shared` : `companion`,
  ],
  model: (h) => ({
    status:
      h.prepared === h.final && (!h.prepared || h.shared)
        ? `ready`
        : `unverified`,
  }),
  driver: (h, observe) => {
    const context = inputs({ fault: `valid`, synthetic: false })
    const inputSources: NativeInputFamily[] = [names.body, names.heading].map(
      (family) => {
        const source = context.preparedSources.find(
          (s) => s.sourceFamily === family
        ) as ReadyBinding
        const anchors: CodeFontAnchor[] = h.final
          ? source.faces.map((f) => ({ ...f.measurement, family }))
          : context.fonts.filter((f) => f.family === family)
        return {
          status: `ready`,
          sourceFamily: family,
          family: h.shared ? source.family : `Protected ${family}`,
          css: ``,
          faces: anchors.map((m) => ({
            resource: h.shared ? m.resource! : `input:${m.resource}`,
            provenance: {
              family,
              weight: m.weight,
              style: m.style,
              resource: m.resource,
              instance: `static`,
            },
            measurement: m,
          })),
        }
      }
    )
    const theme = new Typography(
      {
        bodyFontFamily: [names.body],
        headerFontFamily: [names.heading],
        codeFontFamily: [names.code],
      },
      {
        ...context,
        preparedSources: h.prepared ? context.preparedSources : [],
        inputSources,
      }
    )
    observe(`bound`, theme.inputSourceStatus)
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as { status: string }[]
    return o?.length === 2 && o.every((s) => s.status === m.status)
      ? pass
      : violation(
          `bound`,
          `Native source did not match active final evidence`,
          `active native source identity`
        )
  },
  calibrations: [
    {
      name: `stale source certified`,
      law: `active native source identity`,
      history: { enumerated: 2 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: [{ status: `ready` }, { status: `ready` }],
        })),
    },
  ],
})
