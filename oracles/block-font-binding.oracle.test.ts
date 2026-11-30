/**
 * Block variants are a separate source channel: exact ordinary parents and
 * normalized measurements qualify them, while ordinary text/control selection
 * remains intact. This owns constructor/context/width metadata validation.
 *
 * new Typography(options,{fonts,preparedSources:[ordinaryWithBlock]})
 * // → ordinary face selection, validated private block-source status
 * theme.context('article').atWidth(640) // → the same exact source relationship
 *
 * A valid-looking block alias with borrowed parent bytes must not acquire a
 * ready badge. For every matching block group, one exact block face per ordinary
 * slot and unchanged sizing facts are required. For missing, ambiguous or
 * conflicting block evidence, block selection stays unverified while ordinary
 * sizing/family and authored settings survive. Kyle Mathews (KyleAMathews),
 * November23/29 source identity/normalization/confinement and production handoff.
 *
 * The model reconciles canonical slot/parent/sizing rows from supplied metadata.
 * It imports no production resolver. Histories construct valid, missing,
 * duplicate, mismatched and shared-registration inputs; all visit base, named
 * recipe and responsive snapshots. The driver observes public source status,
 * ordinary family/face and authored settings. It does not load font files.
 * Limits: controlled metadata with one/two static normal slots; build bytes,
 * rendered CSS, browser selection/loading/paint remain separate boundaries.
 */
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import { original, histories, model } from "./block-font-binding-model"
type View = {
  status?: { status: string; sourceFamily: string; family?: string }[][]
  ordinary: boolean
  authored: boolean
  immutable: boolean
  error?: string
}
oracleProperty({
  id: `prepared-block-binding`,
  owns: [`src/typography/prepared-font-family.ts#resolvePreparedFontSources`],
  law: {
    statement: `For every supplied block group, only exact ordinary parent slots with unchanged sizing and nonconflicting registration qualify; missing or inconsistent block metadata stays unverified while ordinary selection and context/width metadata survive.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-23/29 source-identity, structured-unverified, ordinary/control confinement and production block-variant handoff.`,
    limits: `Controlled static metadata, base/named/width reconstruction only; no parser/browser/paint/download claim.`,
  },
  histories: {
    enumerated: histories,
    states: [`ready`, `unverified`, `context-and-width`],
  },
  label: (h) => h.label,
  model,
  reached: (_h, trace, expected) => [
    ...(expected.some((e) => e.ready) ? [`ready`] : []),
    ...(expected.some((e) => !e.ready) ? [`unverified`] : []),
    ...((trace[0]?.value as View)?.status?.length === 3
      ? [`context-and-width`]
      : []),
  ],
  driver: (h, observe) => {
    try {
      const before = JSON.stringify(h.sources),
        opts = {
          bodyFontFamily: [`Body`],
          headerFontFamily: [`Body`],
          codeFontFamily: [`Body`],
          contexts: { article: { baseFontSize: `20px` as const } },
          responsive: {
            breakpoints: [
              { minWidth: 640, options: { baseFontSize: `22px` as const } },
            ],
          },
        }
      const theme = new Typography(opts, {
          fonts: [original],
          preparedSources: h.sources as never,
        }),
        plain = new Typography(opts, {
          fonts: [original],
          preparedSources: h.sources.map((s) => ({
            ...s,
            block: undefined,
          })) as never,
        }),
        views = [theme, theme.context(`article`), theme.atWidth(640)],
        others = [plain, plain.context(`article`), plain.atWidth(640)]
      observe(`bound`, {
        status: views.map(
          (v) =>
            (v as unknown as { blockSourceStatus?: unknown }).blockSourceStatus
        ),
        ordinary: views.every(
          (v, i) =>
            v.fontFamily() === others[i].fontFamily() &&
            JSON.stringify(v.fontFace()) ===
              JSON.stringify(others[i].fontFace()) &&
            JSON.stringify(v.tokens) === JSON.stringify(others[i].tokens)
        ),
        authored: views.every((v) => v.options.bodyFontFamily[0] === `Body`),
        immutable: JSON.stringify(h.sources) === before,
      })
    } catch (e) {
      observe(`bound`, {
        ordinary: false,
        authored: false,
        immutable: false,
        error: String(e),
      })
    }
  },
  check: (_h, trace, expected) => {
    const r = trace[0]?.value as View | undefined,
      fail = (m: string) => violation(`bound`, m, `block source identity`)
    if (
      r?.error ||
      !r?.ordinary ||
      !r.authored ||
      !r.immutable ||
      r.status?.length !== 3 ||
      r.status.some((view) => !Array.isArray(view))
    )
      return fail(`Source transport or ordinary selection failed: ${r?.error}`)
    for (const view of r.status)
      for (const e of expected) {
        const found = view.find(
          (s) => s.sourceFamily.toLowerCase() === e.sourceFamily.toLowerCase()
        )
        if (
          !found ||
          (found.status === `ready`) !== e.ready ||
          (e.ready && found.family !== e.family)
        )
          return fail(`Unexpected block status for ${e.sourceFamily}`)
      }
    return pass
  },
  calibrations: [
    {
      name: `missing block certified`,
      law: `block source identity`,
      history: { enumerated: 1 },
      corrupt: (trace: readonly Observation[]) =>
        trace.map((e) => ({
          ...e,
          value: {
            ...(e.value as View),
            status: [0, 1, 2].map(() => [
              { sourceFamily: `Body`, status: `ready`, family: `forged` },
            ]),
          },
        })),
    },
  ],
})
