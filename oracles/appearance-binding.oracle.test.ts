/**
 * This oracle owns exact appearance evidence at resolveInputSource's binding
 * checkpoint. Prepared-input metadata can transfer original measurements only
 * when its versioned width and original face measurements match the context.
 *
 * ```ts
 * resolveInputSource("Body",[prepared],anchors) // → ready for equal appearance evidence
 * resolveInputSource("Body",[prepared],changedWidth) // → unverified with missing faces
 * ```
 * For every bound face, appearance metric and width must equal the requested
 * original record; legacy absent appearance may bind only to equally absent
 * evidence. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: preserve
 * exact source/measurement identity through protected input handoff.
 * The model compares independently authored metadata differences. No font bytes
 * or browser paint are certified by this metadata-only boundary.
 */
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  resolveInputSource,
  type NativeInputFamily,
} from "../src/typography/native-input-family"
import type { CodeFontAnchor } from "../src/typography/code-roles"
const anchor: CodeFontAnchor = {
  family: `Body`,
  weight: 400,
  style: `normal`,
  synthesis: `none`,
  resource: `original`,
  capHeight: 700,
  xHeight: 500,
  unitsPerEm: 1000,
  appearance: { metric: `latin-prose-ui-v1`, meanGlyphWidth: 450 },
}
const changes = [`same`, `width`, `metric`, `missing`, `legacy`] as const
oracleProperty({
  id: `appearance-input-binding`,
  owns: [`src/typography/native-input-family.ts#resolveInputSource`],
  law: {
    statement: `Every prepared input binding preserves the exact original versioned appearance evidence; mismatches remain visibly unverified.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23: source/measurement identity and provisional appearance evidence.`,
    limits: `Metadata handoff, not bytes, actual selection or paint.`,
  },
  histories: { enumerated: changes, states: [...changes] },
  reached: (h) => [h],
  model: (h) => ({ ready: h === `same` || h === `legacy` }),
  driver: (h, observe) => {
    const original = structuredClone(anchor),
      measured = structuredClone(anchor)
    if (h === `width`) measured.appearance!.meanGlyphWidth += 1
    if (h === `metric`)
      measured.appearance!.metric = `other` as `latin-prose-ui-v1`
    if (h === `missing` || h === `legacy`) measured.appearance = undefined
    if (h === `legacy`) original.appearance = undefined
    const source: NativeInputFamily = {
      status: `ready`,
      family: `prepared`,
      sourceFamily: `Body`,
      css: `@font-face{}`,
      faces: [
        {
          resource: `prepared-resource`,
          provenance: {
            family: `Body`,
            weight: 400,
            style: `normal`,
            resource: `original`,
            instance: `static`,
          },
          measurement: measured,
        },
      ],
    }
    try {
      observe(`binding`, resolveInputSource(`Body`, [source], [original]))
    } catch (error) {
      observe(`binding`, { error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as { status: string; missing?: unknown[] }
    return o?.status === (m.ready ? `ready` : `unverified`) &&
      (m.ready || o.missing?.length === 1)
      ? pass
      : violation(
          `binding`,
          `appearance evidence mismatch hidden`,
          `measurement binding`
        )
  },
  calibrations: [
    {
      name: `false ready`,
      law: `measurement binding`,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), status: `ready` },
        })),
    },
  ],
})
