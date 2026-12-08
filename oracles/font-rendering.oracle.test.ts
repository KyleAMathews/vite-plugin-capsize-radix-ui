/**
 * Current sizing authority: Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-11-23: the 5:3 x-height/visible-width score replaces x-height equality;
 * line height, profile reserves, provenance and spacing retain their laws.
 *
 * This oracle owns createTextStyle's blended appearance normalization and authored
 * line height at each loaded original-size rendering checkpoint. It owns the
 * text-style handoff and normalization correction, not a particular CSS property.
 * A valid call owes a usable style packet before its loaded rendering checkpoint.
 *
 * ```ts
 * createTextStyle({fontSize:16,lineHeight:1.25,profile,font:exactFace})
 * // → Inter-reference lowercase size and 20px line height
 * createTextStyle({fontSize:17.142857142857142,lineHeight:1.25,profile,font:exactFace})
 * // → same target size whether rendered first or after 19.027313840043536px
 * ```
 * Can a larger first render change a subsequent smaller rendering even when its
 * computed CSS is correct? Each size is a checkpoint. The source outline predicts
 * the text advance needed for the reference lowercase height. The stable family
 * exercises the requested history; a fresh same-byte family distinguishes order
 * dependence; ordinary font-size supplies a separate raster control. None of
 * those controls replaces the stable production family's observation.
 *
 * For every measured exact static face and size in this grammar, original-size
 * text advance and painted dimensions match the Inter-reference blended appearance target
 * at every checkpoint, independent of earlier sizes or node replacement. For
 * every checkpoint, line height remains authored reference size times leading,
 * including the measured distance between two lines. Decision by Kyle Mathews
 * (GitHub KyleAMathews), 2026-11-22/23: consistent lowercase sizing, authored line
 * height, and ordinary font-size as a portable normalization foundation.
 *
 * A pure input function predicts advance from independently shaped exact source
 * bytes. Five order constructions, all actual demo faces, fractional sizes and
 * normal/italic weights run through the same property. Screenshots precede all
 * geometry reads. Fixed black-on-white panels retain the raw PNG before Range
 * widths and two line positions. The checker decodes the captured pixels, so
 * fabricated or missing raster summaries cannot substitute for paint evidence. No cap/ex-to-Canvas conversion judges paint.
 * A pure expected advance is stronger than order equality alone: consistently
 * wrong sizing fails too. The ordinary rendering control cross-checks the source
 * premise and raster dimensions using the same browser and source bytes.
 *
 * Scope: static exact demo resources, synthetic faces excluded; 12..22px base,
 * .25..8px rise, .8..2 leading, 20 lowercase x glyphs on two lines, 0.35px advance/
 * 0.05px line rounding and 1px raster-bound tolerance at DPR 2 (ORACLE_DPR selects
 * another; the Windows DPR lane covers 1.25 and 1.5). This is the direct
 * text-style boundary, not native components, arbitrary scripts, fallback loading,
 * clipping protection, perceptual-size calibration, or universal pixel equality.
 */
import { physical as appearancePhysical } from "./apparent-size-model"
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  renderFontHistory,
  closeFontRendering,
  type RenderingResult,
} from "./font-rendering-driver"
import {
  renderingFace,
  renderingFaceIds,
  renderingOrders,
  renderingSizes,
  type RenderingHistory,
} from "./font-rendering-inputs"
import {
  readRasterPanels,
  corruptRaster,
  panelHeightTolerance,
} from "./font-rendering-raster"
import { literalSize } from "./font-size-grid-model"
import { paintedHeightTolerance } from "./platform-text"
afterAll(closeFontRendering)
const arbitrary = fc.record({
  face: fc.constantFrom(...renderingFaceIds),
  size: fc.double({ min: 12, max: 22, noNaN: true }),
  rise: fc.double({ min: 0.25, max: 8, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 2, noNaN: true }),
  order: fc.constantFrom(...renderingOrders),
})
const witness = (h: RenderingHistory): RenderingHistory => ({
  ...h,
  face: `source-serif-4/400/normal`,
  size: (16 * 15) / 14,
  rise: 16 * 2 ** 0.25 - (16 * 15) / 14,
  leading: 1.25,
  order: `large-small`,
})
const histories = {
  arbitrary,
  fixed: [
    {
      name: `original Source Serif size order`,
      history: witness({
        face: `source-serif-4/400/normal`,
        size: 16,
        rise: 2,
        leading: 1.25,
        order: `large-small`,
      }),
    },
  ],
  runs: 25,
  fixedSeeds: [20261123],
  bases: 1,
  states: [...renderingOrders, ...renderingFaceIds.map((id) => `face:${id}`)],
  constructed: [
    ...renderingOrders.map((order) => ({
      name: `order ${order}`,
      enters: [order],
      build: (h: RenderingHistory): RenderingHistory => ({
        ...witness(h),
        order,
      }),
    })),
    ...renderingFaceIds.map((face) => ({
      name: `face ${face}`,
      enters: [`face:${face}`],
      build: (h: RenderingHistory): RenderingHistory => ({
        ...witness(h),
        face,
      }),
    })),
  ],
}
const result = (trace: readonly Observation[]) =>
  trace[0]?.value as RenderingResult | undefined
for (const law of [`visible lowercase`, `authored line height`] as const)
  oracleProperty({
    id: `font-rendering-${law.replaceAll(` `, `-`)}`,
    owns: [
      `src/typography/text-style.ts#createTextStyle`,
      `src/typography/font-normalization.ts#physicalFontSize`,
    ],
    timeout: 180000,
    law: {
      statement:
        law === `visible lowercase`
          ? `For every exact measured static face, each original-size rendering matches the Inter-reference blended appearance target in advance and raster dimensions regardless of prior sizes or node replacement.`
          : `For every loaded rendering checkpoint, computed line height and actual two-line separation equal authored reference size times leading regardless of glyph normalization.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22/23: consistent lowercase sizing, authored line height and ordinary font-size normalization.`,
      limits: `Direct createTextStyle boundary; exact static demo sources, five bounded size orders, two lines of 20 lowercase x glyphs; 0.35px advance, 0.05px line and 1px raster-bound tolerance (raster height 2px on Linux, decision by Kyle Mathews, 2026-12-07). DPR 2 by default; ORACLE_DPR selects another, and the Windows DPR lane covers 1.25 and 1.5. A two-line panel's raster height may differ by one more device row, since each line's baseline snaps on its own (decision by Kyle Mathews, 2026-12-08). Native component receiving, fallback, arbitrary scripts, clipping and perceptual calibration are separate.`,
    },
    histories,
    // The expectation uses source shaping and authored reference dimensions.
    // Computed font-size, cap/ex units and production adjustment are not inputs.
    model: (h) => {
      const f = renderingFace(h.face)
      const advance = (px: number) => (px * f.textAdvance) / f.unitsPerEm
      return renderingSizes(h).map((size) => {
        const raw = appearancePhysical(size, f)
        return {
          size,
          // createTextStyle writes literal(physical(size)) (ties to even).
          literal: { px: literalSize(raw), width: advance(literalSize(raw)) },
          // The ordinary control (row 2) writes raw CSS, size * expectedScale.
          raw: { px: raw, width: advance(raw) },
          line: size * h.leading,
        }
      })
    },
    reached: (h) => [h.order, `face:${h.face}`],
    driver: async (h, observe) => {
      observe(`rendered`, await renderFontHistory(h))
    },
    check: (h, trace, expected) => {
      const o = result(trace),
        fail = (message: string) => violation(`rendered`, message, law)
      const near = (a: number, b: number, tolerance: number) =>
        Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance
      if (!o || !Array.isArray(o.phases) || !Array.isArray(o.errors))
        return fail(`missing rendering result`)
      if (o.errors.length)
        throw new Error(`Browser errors: ${o.errors.join(`; `)}`)
      if (
        o.resource !== renderingFace(h.face).resource ||
        o.phases.length !== expected.length
      )
        return fail(`source/checkpoint mismatch`)
      for (const [i, phase] of o.phases.entries()) {
        const m = expected[i]
        if (
          !phase ||
          !phase.style ||
          typeof phase.style !== `object` ||
          Array.isArray(phase.style) ||
          phase.size !== m.size ||
          !Array.isArray(phase.rows) ||
          phase.rows.length !== 3 ||
          typeof phase.image !== `string`
        )
          return fail(`checkpoint ${i} observation missing`)
        let ink: ReturnType<typeof readRasterPanels> | undefined
        if (law === `visible lowercase`) {
          try {
            ink = readRasterPanels(phase.image)
          } catch (error) {
            return fail(
              `checkpoint ${i} invalid captured PNG: ${String(error)}`
            )
          }
        }
        for (const [j, row] of phase.rows.entries()) {
          const source = renderingFace(h.face)
          if (
            !row ||
            row.loaded !== true ||
            row.weight !== String(source.weight) ||
            row.style !== source.style ||
            row.family !==
              (j === 0 ? `history` : j === 1 ? `cold-${i}` : `ordinary`)
          )
            return fail(`checkpoint ${i}/${j} selected face mismatch`)
          if (law === `authored line height`) {
            if (
              !near(row.line, m.line, 0.05) ||
              !near(row.lineDistance, m.line, 0.05)
            )
              return fail(
                `checkpoint ${i}/${j} line height ${row.line}/${row.lineDistance} vs ${m.line}`
              )
          } else {
            // Row 2 is the test's own raw control; rows 0 and 1 are the library's
            // literal.
            const target = j === 2 ? m.raw : m.literal
            if (!near(row.width, target.width, 0.35))
              return fail(
                `checkpoint ${i}/${j} original-size advance ${row.width} vs ${target.width}`
              )
            const actual = ink![j],
              plain = ink![2]
            if (
              actual.pixels <= 0 ||
              plain.pixels <= 0 ||
              !near(actual.width, plain.width, 1) ||
              // Height only: Linux snaps each line's baseline and each
              // size's x-height to whole device pixels independently
              // (measured 2026-12-07: 19 vs 18 rows of x and 52 vs 50 rows
              // between lines at DPR 2, layout distances equal).
              !near(
                actual.height,
                plain.height,
                // + 1e-9: a device row in CSS px isn't exact at 1.25x/1.5x.
                panelHeightTolerance(
                  paintedHeightTolerance(),
                  Math.min(actual.lines, plain.lines)
                ) + 1e-9
              )
            )
              return fail(
                `checkpoint ${i}/${j} painted bounds ${JSON.stringify(actual)} vs ordinary ${JSON.stringify(plain)}`
              )
          }
        }
      }
      return pass
    },
    calibrations: [
      ...[
        `null phase`,
        `null row`,
        `fake rows`,
        `missing image`,
        `missing style`,
      ].map((fault) => ({
        name: fault,
        law,
        history: { constructed: `order cold` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((item) => {
            const o = item.value as RenderingResult
            return {
              ...item,
              value: {
                ...o,
                phases: o.phases.map((p) =>
                  fault === `null phase`
                    ? null
                    : fault === `null row`
                      ? { ...p, rows: [null, ...p.rows.slice(1)] }
                      : fault === `fake rows`
                        ? { ...p, rows: { length: 3 } }
                        : fault === `missing image`
                          ? { ...p, image: undefined }
                          : { ...p, style: undefined }
                ),
              },
            }
          }),
      })),
      {
        name: `wrong ${law}`,
        law,
        history: { constructed: `order cold` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((item) => {
            const o = item.value as RenderingResult
            return {
              ...item,
              value: {
                ...o,
                phases: o.phases.map((p) => ({
                  ...p,
                  rows: p.rows.map((row, i) =>
                    i
                      ? row
                      : {
                          ...row,
                          [law === `visible lowercase`
                            ? `width`
                            : `lineDistance`]: 1,
                        }
                  ),
                })),
              },
            }
          }),
      },
      ...(law === `visible lowercase`
        ? [`shadow`, `blank`, `invalid`].map((fault) => ({
            name: `layout correct but captured paint ${fault}`,
            law,
            history: { constructed: `order cold` },
            corrupt: (trace: readonly Observation[]) =>
              trace.map((item) => {
                const o = item.value as RenderingResult
                return {
                  ...item,
                  value: {
                    ...o,
                    phases: o.phases.map((p) => ({
                      ...p,
                      image:
                        fault === `invalid`
                          ? `not-a-png`
                          : corruptRaster(p.image!, fault === `blank`),
                    })),
                  },
                }
              }),
          }))
        : []),
    ],
  })
