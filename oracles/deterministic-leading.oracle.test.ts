/**
 * Theme compilation without a supplied browser snapshot is synchronous and
 * deterministic, including Inter-reference normal leading. This oracle owns
 * Typography.resolveLineHeight, reference readiness, and the adapter handoff.
 *
 * new Typography({baseFontSize:"16px",baseLineHeight:"normal"}).toString()
 * // → nonempty CSS with explicit 19.359375px body line height, no DOM needed
 * new Typography({baseFontSize:"16px",baseLineHeight:1.5}).tokens[2]
 * // → fontSize16, bodyLineHeight24, independently of the selected font
 *
 * Normal is a pinned Inter reference, not an instruction to wait for the page's
 * selected font. Its source ascent1984, descent494 and gap0 at2048units produce
 * a deterministic reference line. Explicit ratios remain size times ratio.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: line height must
 * compile for SSR without body measurements or runtime JavaScript.
 *
 * The independent model uses pinned font-file facts and authored sizes, not a
 * production resolver. Generated modes cover body/heading normal and numeric
 * leading, contexts, fractional sizes and separate normal code blocks. The
 * Node-only public driver observes every role line, status and all adapters.
 * An explicitly supplied browser snapshot remains a separate opt-in boundary;
 * its exact-size completeness is covered by the existing facade oracles.
 * This does not promise equality to every browser's native normal rounding.
 */
import fc from "fast-check"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography"
import { createRadixThemeOptions } from "../src/typography/radix"
import { createMuiThemeOptions } from "../src/typography/mui"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
const arbitrary = fc.record({
  base: fc.double({ min: 10, max: 32, noNaN: true }),
  ratio: fc.double({ min: 1, max: 2.5, noNaN: true }),
  leading: fc.double({ min: 0.8, max: 2, noNaN: true }),
  heading: fc.double({ min: 0.8, max: 1.6, noNaN: true }),
  normal: fc.constantFrom(`body`, `heading`, `both`, `neither`),
  context: fc.boolean(),
  family: fc.constantFrom(`Inter`, `Work Sans`, `Libre Baskerville`),
  codeNormal: fc.boolean(),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
const witness = (h: H): H => ({
  ...h,
  base: 16,
  ratio: 2,
  leading: 1.5,
  heading: 1.1,
  normal: `both`,
  context: false,
  family: `Inter`,
  codeNormal: true,
})
const steps = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2]
const model = (h: H) => {
  const base = h.base + (h.context ? 2 : 0)
  return {
    tokens: steps.map((step) => {
      const size = base * Math.exp(step * Math.log(h.ratio))
      return {
        size,
        body:
          size *
          ([`body`, `both`].includes(h.normal) ? 2478 / 2048 : h.leading),
        heading:
          size *
          ([`heading`, `both`].includes(h.normal) ? 2478 / 2048 : h.heading),
      }
    }),
    code: h.codeNormal
      ? base * 0.85 * (2478 / 2048)
      : base * ([`body`, `both`].includes(h.normal) ? 2478 / 2048 : h.leading),
    // The block's em at the root size and the ratio the compiled declaration
    // carries over it (2026-12-12 and 2026-12-18 decisions).
    block: base * 0.85,
  }
}
interface O {
  ok: boolean
  error?: string
  status?: { status: string; missingSizes: number[] }
  tokens?: {
    fontSize: number
    bodyLineHeight: number | null
    headingLineHeight: number | null
  }[]
  css?: string
  adapters?: { status: string; css?: string }[]
  codeLine?: string
}
const histories = {
  arbitrary,
  runs: 100,
  fixedSeeds: [20261123],
  bases: 1,
  states: [
    `body`,
    `heading`,
    `both`,
    `neither`,
    `context`,
    `fractional`,
    `code-normal`,
    `code-body`,
  ],
  constructed: [
    {
      name: `body code leading`,
      enters: [`code-body`],
      build: (h: H): H => ({ ...witness(h), codeNormal: false }),
    },
    ...([`body`, `heading`, `both`, `neither`] as const).map((normal) => ({
      name: normal,
      enters: [normal],
      build: (h: H): H => ({ ...witness(h), normal }),
    })),
    {
      name: `context`,
      enters: [`context`],
      build: (h: H): H => ({ ...witness(h), context: true }),
    },
    {
      name: `fractional`,
      enters: [`fractional`],
      build: (h: H): H => ({ ...witness(h), base: 15.5 }),
    },
    {
      name: `normal code`,
      enters: [`code-normal`],
      build: (h: H): H => ({ ...witness(h), normal: `neither` }),
    },
    ...([`Inter`, `Work Sans`, `Libre Baskerville`] as const).map((family) => ({
      name: `family ` + family,
      enters: [],
      build: (h: H): H => ({ ...witness(h), family }),
    })),
  ],
}
oracleProperty({
  id: `deterministic-leading-ssr`,
  owns: [
    `src/typography/typography.ts#Typography.resolveLineHeight`,
    `src/typography/typography.ts#Typography.referenceStatus`,
    `src/typography/typography.ts#Typography.toJSON`,
  ],
  law: {
    statement: `For every valid theme without a supplied browser snapshot, line heights compile synchronously from explicit ratios or the pinned Inter normal metrics, all adapters return ready CSS, and no selected font or browser measurement changes the reference geometry.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: line height is deterministic and useful for SSR; do not wait on body measurements or require runtime JavaScript. Inter Regular reference metrics: ascent1984/descent494/gap0/units2048. Amended by decisions by Kyle Mathews (GitHub KyleAMathews), 2026-12-12 and 2026-12-18: the block's compiled line is the unitless ratio over the block's em, so it scales with a resized container; evaluated at the root size it is the authored block leading.`,
    limits: `Node SSR compilation, finite base10..32 plus context2, ratio1..2.5, leading.8..2 and heading.8..1.6, normal/numeric. Explicit custom snapshots retain their exact-size contract. No browser-native normal rounding or glyph-paint claim.`,
  },
  histories,
  model,
  reached: (h: H) => [
    h.normal,
    ...(h.context ? [`context`] : []),
    ...(!Number.isInteger(h.base) ? [`fractional`] : []),
    ...(h.codeNormal ? [`code-normal`] : [`code-body`]),
  ],
  driver: (h: H, observe) => {
    try {
      const root = new Typography({
        baseFontSize: `${h.base}px`,
        scaleRatio: h.ratio,
        baseLineHeight: [`body`, `both`].includes(h.normal)
          ? `normal`
          : h.leading,
        headerLineHeight: [`heading`, `both`].includes(h.normal)
          ? `normal`
          : h.heading,
        bodyFontFamily: [h.family],
        codeBlockLineHeight: h.codeNormal ? `normal` : `body`,
        contexts: { article: { baseFontSize: `${h.base + 2}px` } },
      })
      const t = h.context ? root.context(`article`) : root
      observe(`compiled`, {
        ok: true,
        status: t.referenceStatus,
        tokens: t.tokens,
        css: t.toString(),
        adapters: [
          createRadixThemeOptions(t),
          createMuiThemeOptions(t),
          createBaseUIThemeOptions(t),
          createShadcnThemeOptions(t),
        ].map((a) => ({
          status: a.status,
          css: a.status === `ready` ? a.css : undefined,
        })),
        codeLine: t.toJSON()[`.typography pre`]?.[`line-height`],
      })
    } catch (error) {
      observe(`compiled`, { ok: false, error: String(error) })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as O | undefined,
      fail = (s: string) => violation(`compiled`, s, `deterministic leading`)
    if (
      !o?.ok ||
      o.status?.status !== `ready` ||
      o.status.missingSizes.length ||
      !o.css ||
      o.tokens?.length !== 9 ||
      o.adapters?.length !== 4 ||
      o.adapters.some((x) => x.status !== `ready` || !x.css)
    )
      return fail(
        `SSR compilation waited for measurements: ${JSON.stringify(o)}`
      )
    for (const [i, e] of m.tokens.entries())
      for (const [key, value] of [
        [`fontSize`, e.size],
        [`bodyLineHeight`, e.body],
        [`headingLineHeight`, e.heading],
      ] as const) {
        const n = o.tokens[i][key]
        if (
          typeof n !== `number` ||
          !Number.isFinite(n) ||
          Math.abs(n - value) > 1e-9 * Math.max(1, value)
        )
          return fail(`${key} at step${i} differs`)
      }
    // Restated by decisions by Kyle Mathews (GitHub KyleAMathews), 2026-12-12
    // and 2026-12-18: the block's compiled line is a unitless ratio over the
    // block's em, so it scales with a resized container; evaluated at the root
    // size it is the authored block leading, at the same 1e-9 bound.
    const declared = (o.codeLine ?? ``).trim()
    const ratio = Number.parseFloat(declared)
    if (
      !Number.isFinite(ratio) ||
      /px$/i.test(declared) ||
      Math.abs(ratio * m.block - m.code) > 1e-9 * Math.max(1, m.code)
    )
      return fail(`code-block line height differs`)
    for (const a of o.adapters)
      for (const [token, value] of [
        [`--type-line-height-3`, m.tokens[2].body],
        [`--type-heading-line-height-3`, m.tokens[2].heading],
      ] as const) {
        const n = Number.parseFloat(a.css?.split(`${token}:`)[1] ?? ``)
        if (
          !Number.isFinite(n) ||
          Math.abs(n - value) > 1e-9 * Math.max(1, value)
        )
          return fail(`adapter line-height CSS differs`)
      }
    return pass
  },
  calibrations: [
    {
      name: `restore missing normal wait`,
      law: `deterministic leading`,
      history: { constructed: `both` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => ({
          ...item,
          value: {
            ...(item.value as O),
            status: { status: `unverified`, missingSizes: [16] },
            css: ``,
          },
        })),
    },
    {
      name: `a px block leading emitted again`,
      law: `deterministic leading`,
      history: { constructed: `both` },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((item) => {
          const o = item.value as O
          const declared = o.codeLine
          if (!declared) return item
          return { ...item, value: { ...o, codeLine: `${declared.trim()}px` } }
        }),
    },
  ],
})
