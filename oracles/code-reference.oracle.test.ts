/**
 * This oracle owns code-block leading dependencies at Typography's reference
 * requests, readiness and compiled pre declarations. It preserves explicit
 * block leading and the legacy body-leading default without borrowing the
 * code font's unrelated normal metrics.
 *
 * new Typography({codeBlockFontSize:'14px',codeBlockLineHeight:'normal'})
 * // → requests the Inter14px reference before compiling block leading
 * new Typography({codeBlockLineHeight:'body'}) // → uses authored body leading
 *
 * For every block size, normal leading requires its exact reference size and
 * remains unverified until it is supplied; ready CSS uses that supplied line
 * height. For every body/default or numeric mode, block leading uses the body
 * line height or block-size multiplier respectively. Decision by Kyle Mathews
 * (GitHub KyleAMathews), 2026-11-21: separate block size/leading, familiar Inter
 * reference and missing-reference behavior. The model supplies independent
 * provider snapshots and predicts acquisition and CSS; it never measures the
 * replacement font. Synthetic snapshots test handoff, not browser acquisition.
 * Amended by decisions by Kyle Mathews (GitHub KyleAMathews), 2026-12-12 and
 * 2026-12-18: the compiled pre line is a unitless ratio over the block's em, so
 * it scales with a resized container; evaluated at the root size it is the
 * authored block leading.
 */
import fc from "fast-check"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { Typography } from "../src/typography"
const arbitrary = fc.record({
  base: fc.double({ min: 12, max: 24, noNaN: true }),
  block: fc.double({ min: 9, max: 28, noNaN: true }),
  leading: fc.double({ min: 0.9, max: 1.8, noNaN: true }),
  blockLeading: fc.double({ min: 0.9, max: 1.8, noNaN: true }),
  mode: fc.constantFrom(`normal`, `body`, `numeric`, `default`),
  missing: fc.boolean(),
  same: fc.boolean(),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const witness = (h: H): H => ({
  ...h,
  base: 16,
  block: 14,
  leading: 1.45,
  blockLeading: 1.3,
  mode: `normal`,
  missing: false,
  same: false,
})
oracleProperty({
  id: `code-block-reference`,
  owns: [
    `src/typography/typography.ts#Typography.getReferenceSizes`,
    `src/typography/typography.ts#Typography.referenceStatus`,
    `src/typography/typography.ts#Typography.toJSON`,
  ],
  law: {
    statement: `For every code-block leading mode, exact Inter-normal dependencies are requested and remain unverified until supplied; otherwise body/default and explicit numeric leading retain their authored relationships.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: independent code block controls and Inter-reference leading/readiness.`,
    limits: `Finite numeric themes and synthetic exact-size Inter snapshots; actual acquisition is owned by Inter reference oracle.`,
  },
  histories: {
    arbitrary,
    runs: 100,
    fixedSeeds: [20261121],
    bases: 1,
    constructed: [
      ...([`normal`, `body`, `numeric`, `default`] as const).map((mode) => ({
        name: `mode ` + mode,
        enters: [mode],
        build: (h: H): H => ({ ...witness(h), mode }),
      })),
      {
        name: `missing block`,
        enters: [`missing`],
        build: (h: H): H => ({ ...witness(h), missing: true }),
      },
      {
        name: `duplicate role size`,
        enters: [`same`],
        build: (h: H): H => ({ ...witness(h), same: true }),
      },
    ],
    states: [`normal`, `body`, `numeric`, `default`, `missing`, `same`],
  },
  reached: (h) => [
    h.mode,
    ...(h.mode === `normal` && h.missing ? [`missing`] : []),
    ...(h.same ? [`same`] : []),
  ],
  model: (h) => {
    const block = h.same ? h.base : h.block
    return {
      block,
      normal: h.mode === `normal`,
      ready: h.mode !== `normal` || !h.missing,
      line:
        h.mode === `normal`
          ? block * 1.23
          : h.mode === `numeric`
            ? block * h.blockLeading
            : h.base * h.leading,
    }
  },
  driver: (h, observe) => {
    try {
      const block = h.same ? h.base : h.block
      const options = {
        baseFontSize: `${h.base}px` as const,
        baseLineHeight: h.leading,
        codeBlockFontSize: `${block}px` as const,
        ...(h.mode === `default`
          ? {}
          : {
              codeBlockLineHeight:
                h.mode === `numeric`
                  ? h.blockLeading
                  : (h.mode as `body` | `normal`),
            }),
      }
      const draft = new Typography(options)
      const sizes = draft.getReferenceSizes()
      const reference = {
        family: `Inter`,
        context: `independent provider`,
        lineHeights: Object.fromEntries(
          sizes
            .filter((s) => !h.missing || s !== block)
            .map((s) => [String(s), s * 1.23])
        ),
      }
      const t = new Typography(options, { reference })
      observe(`compiled`, {
        ok: true,
        sizes,
        status: t.referenceStatus,
        pre: t.toJSON()[`.typography pre`],
      })
    } catch (error) {
      observe(`compiled`, { ok: false, error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace.find((t) => t.checkpoint === `compiled`)?.value as
      | {
          ok: boolean
          sizes: number[]
          status: { status: string; missingSizes: number[] }
          pre?: Record<string, string>
        }
      | undefined
    const fail = (s: string) => violation(`compiled`, s, `block reference`)
    if (!o?.ok) return fail(`valid block leading failed`)
    if (
      (m.normal && !o.sizes.includes(m.block)) ||
      (!m.normal && o.sizes.length) ||
      new Set(o.sizes).size !== o.sizes.length
    )
      return fail(`block reference requests incomplete or duplicated`)
    if (o.status.status !== (m.ready ? `ready` : `unverified`))
      return fail(`missing block reference hidden`)
    // Restated by decisions by Kyle Mathews (GitHub KyleAMathews), 2026-12-12
    // and 2026-12-18: the block's compiled line is a unitless ratio over the
    // block's em, so it scales with a resized container; evaluated at the root
    // size it is the authored block leading, at the same 1e-9 bound.
    const declared = (o.pre?.[`line-height`] ?? ``).trim()
    const ratio = Number.parseFloat(declared)
    if (
      m.ready &&
      (!o.pre ||
        !Number.isFinite(ratio) ||
        /px$/i.test(declared) ||
        Math.abs(ratio * m.block - m.line) > 1e-9)
    )
      return fail(`block leading differs from selected source`)
    return pass
  },
  calibrations: [
    {
      name: `block reference omitted`,
      law: `block reference`,
      history: { constructed: `mode normal` },
      corrupt: (trace) =>
        trace.map((t) => ({
          ...t,
          value: { ...(t.value as object), sizes: [] },
        })),
    },
    {
      name: `a px block leading emitted again`,
      law: `block reference`,
      history: { constructed: `mode numeric` },
      corrupt: (trace) =>
        trace.map((t) => {
          const o = t.value as { pre?: Record<string, string> } | undefined
          const declared = o?.pre?.[`line-height`]
          if (!o || !declared) return t
          return {
            ...t,
            value: {
              ...o,
              pre: { ...o.pre, [`line-height`]: `${declared.trim()}px` },
            },
          }
        }),
    },
  ],
})
