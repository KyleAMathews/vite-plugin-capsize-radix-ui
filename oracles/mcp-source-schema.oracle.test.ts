/**
 * This oracle owns JSON validation of appearance and prepared-input evidence at
 * parseTypographyProject return. Current demo snapshots round-trip unchanged;
 * malformed evidence returns a structured error at its exact supplied field.
 *
 * ```ts
 * parseTypographyProject({config,measurements:{fonts,inputSources}}) // → same complete snapshot
 * parseTypographyProject(badWidth) // → validation error at the supplied width
 * ```
 * For every supported snapshot, versioned appearance and ready/unverified source
 * records retain original/prepared provenance without mutation. Missing legacy
 * appearance remains absent. For every malformed appearance/source field in this
 * grammar, validation identifies that field. Decision by Kyle Mathews (GitHub
 * KyleAMathews),2026-11-20/23: agents inspect the same model and exact supplied
 * provenance; supported static-source metadata is part of that project model.
 * A pure authored-input model supplies JSON and the corrupted field's path;
 * the driver records parser results/errors and input snapshots. This validates
 * structure, not actual font bytes, CSS registration, native binding or paint.
 */
import fc from "fast-check"
import { oracleProperty, differs, pass, violation } from "@tanstack/oracles"
import { parseTypographyProject } from "../mcp/src/schema"
import { projectInputSources } from "./input-source-project-inputs"
import type { CodeFontAnchor } from "../src/typography"
const faults = [
  `none`,
  `appearance-width`,
  `appearance-version`,
  `source-status`,
  `source-instance`,
  `source-measurement`,
  `unverified-css`,
] as const
const arbitrary = fc.record({
  fault: fc.constantFrom(...faults),
  mode: fc.constantFrom(
    `ready` as const,
    `partial` as const,
    `unverified` as const
  ),
  rejectedInstance: fc.constantFrom(
    `static` as const,
    `variable` as const,
    `collection` as const
  ),
  rejectedWeight: fc.double({ min: -100, max: 1100, noNaN: true }),
  rejectedStyle: fc.constantFrom(`normal` as const, `italic` as const),
  rejectedResource: fc.string({ unit: `binary`, maxLength: 12 }),
  legacy: fc.boolean(),
  width: fc.integer({ min: 1, max: 2000 }),
  key: fc.constantFrom(`article`, `__proto__`, `toString`),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function input(h: H) {
  const fonts: CodeFontAnchor[] = [400, 700].map((weight) => ({
    family: `Body`,
    weight,
    style: `normal`,
    synthesis: `none`,
    resource: `original-${weight}`,
    capHeight: 700,
    xHeight: 500,
    unitsPerEm: 1000,
    ...(h.legacy
      ? {}
      : {
          appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: h.width },
        }),
  }))
  const project = {
    config: {
      bodyFontFamily: [`Body`],
      contexts: Object.fromEntries([[h.key, { baseFontSize: `18px` }]]),
    },
    measurements: {
      fonts,
      inputSources: projectInputSources(fonts, h.mode, {
        instance: h.rejectedInstance,
        weight: h.rejectedWeight,
        style: h.rejectedStyle,
        resource: h.rejectedResource,
      }),
    },
  }
  const raw = project as unknown as {
    measurements: {
      fonts: Array<{ appearance?: { metric: string; meanGlyphWidth: unknown } }>
      inputSources: Array<Record<string, unknown>>
    }
  }
  let path: Array<string | number> = []
  if (h.fault === `appearance-width` || h.fault === `appearance-version`) {
    raw.measurements.fonts[0].appearance = {
      metric: h.fault === `appearance-version` ? `other` : `latin-prose-ui-v1`,
      meanGlyphWidth: h.fault === `appearance-width` ? 0 : h.width,
    }
    path = [
      `measurements`,
      `fonts`,
      0,
      `appearance`,
      h.fault === `appearance-width` ? `meanGlyphWidth` : `metric`,
    ]
  }
  if (
    [`source-status`, `source-instance`, `source-measurement`].includes(h.fault)
  ) {
    raw.measurements.inputSources[0] = structuredClone(
      projectInputSources(fonts, `ready`)[0]
    ) as unknown as Record<string, unknown>
    const source = raw.measurements.inputSources[0] as {
      status: string
      faces: Array<{
        provenance: { instance: string }
        measurement: {
          appearance?: { metric: string; meanGlyphWidth: unknown }
        }
      }>
    }
    if (h.fault === `source-status`) {
      source.status = `other`
      path = [`measurements`, `inputSources`, 0, `status`]
    }
    if (h.fault === `source-instance`) {
      source.faces[0].provenance.instance = `other`
      path = [
        `measurements`,
        `inputSources`,
        0,
        `faces`,
        0,
        `provenance`,
        `instance`,
      ]
    }
    if (h.fault === `source-measurement`) {
      source.faces[0].measurement.appearance = {
        metric: `latin-prose-ui-v1`,
        meanGlyphWidth: 0,
      }
      path = [
        `measurements`,
        `inputSources`,
        0,
        `faces`,
        0,
        `measurement`,
        `appearance`,
        `meanGlyphWidth`,
      ]
    }
  }
  if (h.fault === `unverified-css`) {
    raw.measurements.inputSources[0] = {
      ...projectInputSources(fonts, `unverified`)[0],
      css: `@font-face{}`,
    }
    path = [`measurements`, `inputSources`, 0, `css`]
  }
  return { project, path }
}
oracleProperty({
  id: `mcp-source-schema`,
  owns: [`mcp/src/schema.ts#parseTypographyProject`],
  law: {
    statement: `Supported appearance/prepared-source snapshots round-trip unchanged, while malformed evidence is rejected at its supplied field.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-20/23: complete read-only model/measurement provenance handoff; supported JSON in docs/mcp.md.`,
    limits: `JSON static-source metadata; no font bytes, CSS registration or browser paint attestation.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261124],
    bases: 1,
    states: [
      `rejected-variable`,
      `rejected-collection`,
      ...faults,
      `legacy`,
      ...([`ready`, `partial`, `unverified`] as const).map((m) => `mode-${m}`),
    ],
    constructed: [
      ...([`variable`, `collection`] as const).map((rejectedInstance) => ({
        name: `rejected ${rejectedInstance}`,
        enters: [`rejected-${rejectedInstance}`],
        build: (h: H): H => ({
          ...h,
          fault: `none`,
          mode: `unverified`,
          rejectedInstance,
          rejectedWeight: -1,
          rejectedStyle: `italic`,
        }),
      })),
      ...faults.map((fault) => ({
        name: fault,
        enters: [fault],
        build: (h: H): H => ({ ...h, fault }),
      })),
      {
        name: `legacy`,
        enters: [`legacy`],
        build: (h: H): H => ({ ...h, fault: `none`, legacy: true }),
      },
      ...([`ready`, `partial`, `unverified`] as const).map((mode) => ({
        name: `mode ${mode}`,
        enters: [`mode-${mode}`],
        build: (h: H): H => ({ ...h, fault: `none`, mode }),
      })),
    ],
  },
  reached: (h) => [
    ...(h.mode === `unverified` && h.rejectedInstance !== `static`
      ? [`rejected-${h.rejectedInstance}`]
      : []),
    h.fault,
    ...(h.legacy ? [`legacy`] : []),
    `mode-${h.mode}`,
  ],
  model: (h) => ({ ...input(h), valid: h.fault === `none` }),
  driver: (h, observe) => {
    const { project } = input(h)
    const before = structuredClone(project)
    try {
      observe(`parsed`, { value: parseTypographyProject(project), issues: [] })
    } catch (error) {
      observe(`parsed`, {
        value: null,
        issues:
          (
            error as { issues?: Array<{ path: Array<string | number> }> }
          ).issues?.map((i) => i.path) ?? [],
      })
    }
    observe(`input`, { before, after: project })
  },
  check: (_h, trace, m) => {
    const o = trace.find((t) => t.checkpoint === `parsed`)?.value as {
      value: unknown
      issues: unknown[]
    }
    const inputs = trace.find((t) => t.checkpoint === `input`)?.value as {
      before: unknown
      after: unknown
    }
    return (
      differs(`input`, `snapshot schema`, inputs.after, inputs.before) ??
      (m.valid
        ? (differs(`parsed`, `snapshot schema`, o?.value, m.project) ?? pass)
        : o?.value === null &&
            o.issues.some(
              (path) => JSON.stringify(path) === JSON.stringify(m.path)
            )
          ? pass
          : violation(
              `parsed`,
              `malformed evidence field was accepted or not identified`,
              `snapshot schema`
            ))
    )
  },
  calibrations: [
    {
      name: `drop appearance`,
      law: `snapshot schema`,
      history: { constructed: `mode ready` },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `parsed`
            ? { ...t, value: { value: { config: {} }, issues: [] } }
            : t
        ),
    },
  ],
})
