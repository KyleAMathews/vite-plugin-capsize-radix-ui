/**
 * Two sole-Shadcn properties receive the existing laws independently. Exact
 * supplied source faces give inline code92%of actual source lowercase height;
 * missing source evidence remains unverified with finite positive glyphs and
 * any supplied public physical estimate, without requiring an estimate or fallback formula. Separately,
 * authored body/heading line distance stays fixed during inline substitution.
 *
 * createShadcnThemeOptions supplies the only producer stylesheet to actual p/h1
 * source/code pairs. At received, trusted advances infer original-size glyph em;
 * equal successive runs expose line distance. The same three all/none/partial
 * histories select JosefinSans/Literata and source-code-pro400/700normal faces
 * across639→640→639. Pinned fonts load independently of compiler metadata.
 * Existing nine source-role histories and17registrations remain unchanged.
 * No foreign alias, native provider, CSS-shape or painted-ink promise is added.
 */
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { describeHistoryFailure } from "./browser-history"
import {
  scalarInlineHistories,
  scalarInlineStates,
  scalarInlineReached,
  scalarInlineModel,
  type ScalarInlineHistory,
} from "./scalar-inline-code-model"
import {
  receiveScalarInlineCode,
  closeScalarInlineReceiver,
  type ScalarInlineOutcome,
} from "./scalar-inline-code-receiver"
afterAll(closeScalarInlineReceiver)
const lower = `lowercase matching`,
  leading = `inline leading`
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: automatic inline code uses actual lowercase matching followed by a 0.92 role scale; native requests precede substitution; blocks have separate controls and authored line height stays fixed; block size and line height override nested managed native text roles while explicit weight and slant remain available.`
const evidenceAuthority = `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: exact face measurements supply normalization; missing evidence stays unverified with finite fallback, and appearance follows the adopted5:3score without changing authored leading or geometry.`
const limits = `Three sole-Shadcn all/none/400normal-only metadata histories; body/h1normal inline-code pairs; JosefinSans/Literata and source-code-pro400/700exact assets; widths639/640/639. Original source-role and code laws/history budgets unchanged. No arbitrary placement, native component, block-code, painted-ink, CSS-shape or cross-OS claim.`
type Prediction = ReturnType<typeof scalarInlineModel>
type Returned = Extract<ScalarInlineOutcome, { kind: `returned` }>
const corrupt =
  (change: (value: Returned) => void) => (trace: readonly Observation[]) =>
    trace.map((entry) => {
      if (entry.checkpoint !== `received`) return entry
      const value = structuredClone(entry.value) as ScalarInlineOutcome
      if (value.kind === `returned`) change(value)
      return { ...entry, value }
    })
// Acquisition failures throw in the shared driver. This helper checks receipt
// structure and sample availability only; it does not mix the two laws.
function requireReceived(
  trace: readonly Observation[],
  expected: Prediction,
  law: string
) {
  const out = trace.find((e) => e.checkpoint === `received`)?.value as
    | ScalarInlineOutcome
    | undefined
  const fail = (detail: unknown) => ({
    ok: false as const,
    result: violation(`received`, JSON.stringify(detail), law),
  })
  if (!out) return fail(`Missing received checkpoint`)
  if (out.kind === `factory-error`)
    return fail({ stage: out.stage, error: out.error })
  if (out.pageErrors.length)
    throw Error(`Unexpected page error: ` + out.pageErrors.join(`; `))
  if (
    out.statuses.some((s) => s !== `ready`) ||
    out.frames.length !== expected.length
  )
    return fail({ statuses: out.statuses, frames: out.frames.length })
  for (const [phase, prediction] of expected.entries()) {
    const frame = out.frames[phase]
    if (
      frame.width !== prediction.width ||
      frame.samples.length !== prediction.roles.length * 2
    )
      return fail({ phase, width: frame.width, samples: frame.samples.length })
    for (const p of prediction.roles)
      for (const kind of [`source`, `code`] as const)
        if (!frame.samples.some((s) => s.id === p.role + `-` + kind))
          return fail({ phase, missing: p.role + `-` + kind })
  }
  return { ok: true as const, out }
}
const shared = {
  timeout: 90000,
  histories: { enumerated: scalarInlineHistories, states: scalarInlineStates },
  label: (h: ScalarInlineHistory) => h.metadata,
  reached: scalarInlineReached,
  model: scalarInlineModel,
  driver: async (
    h: ScalarInlineHistory,
    observe: (checkpoint: string, value: unknown) => void
  ) => {
    try {
      observe(`received`, await receiveScalarInlineCode(h))
    } catch (cause) {
      observe(`acquisition`, { error: describeHistoryFailure(cause) })
      throw new Error(
        `Sole-Shadcn inline receiving failed outside semantic comparison`,
        { cause }
      )
    }
  },
}
/** Exact lowercase geometry and public source/code confidence/provenance. */
oracleProperty({
  ...shared,
  id: `sole-shadcn-inline-code`,
  owns: [
    `src/typography/stylesheet.ts#renderScalarStylesheet`,
    `src/typography/code-styles.ts#createCodeStyles`,
    `src/typography/code-styles.ts#codeSourceStyle`,
    `src/typography/stylesheet-groups.ts`,
  ],
  law: {
    statement: `For every measured sole-Shadcn source role, inline code has92%of actual source lowercase height and exact public source/code confidence/provenance agrees; missing source evidence remains unverified, rendered glyphs remain finite positive, and an optional public physical estimate is null or finite positive without a prescribed fallback formula.`,
    authority: authority + ` ` + evidenceAuthority,
    limits,
  },
  check: (_h, trace, expected) => {
    const received = requireReceived(trace, expected, lower)
    if (!received.ok) return received.result
    const out = received.out,
      fail = (detail: unknown) =>
        violation(`received`, JSON.stringify(detail), lower)
    if (out.roles.length !== expected.length)
      return fail({ roles: out.roles.length })
    for (const [phase, prediction] of expected.entries()) {
      const frame = out.frames[phase]
      for (const p of prediction.roles) {
        const publicRole = out.roles[phase]?.[p.role]
        if (!publicRole || publicRole.status !== p.publicRole.status)
          return fail({
            phase,
            role: p.role,
            publicRole,
            expected: p.publicRole,
          })
        const actualPhysical = publicRole.physicalFontSize
        if (
          (actualPhysical !== null &&
            (!Number.isFinite(actualPhysical) || actualPhysical <= 0)) ||
          (p.publicRole.physical !== null &&
            (actualPhysical === null ||
              Math.abs(actualPhysical - p.publicRole.physical) > 1e-8))
        )
          return fail({
            phase,
            role: p.role,
            publicRole,
            expected: p.publicRole,
          })
        if (publicRole.status === `unverified`) {
          if (
            !Array.isArray(publicRole.missing) ||
            publicRole.missing.length !== p.publicRole.missing.length ||
            p.publicRole.missing.some(
              (missing) => !publicRole.missing.includes(missing as `source`)
            )
          )
            return fail({ phase, role: p.role, missing: publicRole.missing })
        } else
          for (const kind of [`source`, `code`] as const) {
            const actual = publicRole[kind],
              wanted = p.publicRole[kind]
            if (!actual)
              return fail({ phase, role: p.role, missingProvenance: kind })
            for (const key of [
              `family`,
              `weight`,
              `style`,
              `resource`,
              `synthesis`,
              `capHeight`,
              `unitsPerEm`,
              `xHeight`,
            ] as const)
              if (actual[key] !== wanted[key])
                return fail({
                  phase,
                  role: p.role,
                  provenance: kind,
                  key,
                  actual: actual[key],
                  expected: wanted[key],
                })
            if (
              actual.appearance?.metric !== wanted.appearance?.metric ||
              actual.appearance?.meanGlyphWidth !==
                wanted.appearance?.meanGlyphWidth
            )
              return fail({
                phase,
                role: p.role,
                provenance: kind,
                actual: actual.appearance,
                expected: wanted.appearance,
              })
          }
        for (const kind of [`source`, `code`] as const) {
          const wanted = p[kind],
            sample = frame.samples.find((s) => s.id === p.role + `-` + kind)!
          const em = (sample.width * wanted.unitsPerEm) / wanted.advance,
            faceLoaded = frame.loadedSources.some(
              (f) =>
                f.family === wanted.family &&
                Number(f.weight) === wanted.weight &&
                f.style === wanted.style &&
                f.status === `loaded`
            ),
            supported =
              sample.context.tracking === `normal` &&
              sample.context.kerning === `normal` &&
              sample.context.features === `normal` &&
              sample.context.ligatures === `normal` &&
              sample.context.variations === `normal` &&
              [`normal`, `100%`].includes(sample.context.stretch) &&
              [`normal`, `0px`].includes(sample.context.wordSpacing) &&
              sample.context.rendering === `auto`
          if (
            !faceLoaded ||
            !supported ||
            sample.family !== wanted.family ||
            sample.weight !== wanted.weight ||
            sample.style !== wanted.style ||
            !Number.isFinite(em) ||
            em <= 0 ||
            (wanted.expectedEm !== null &&
              Math.abs(em - wanted.expectedEm) > 0.1)
          )
            return fail({
              phase,
              role: p.role,
              kind,
              expected: wanted,
              sample,
              inferredEm: em,
              faceLoaded,
              supported,
            })
        }
      }
    }
    return pass
  },
  calibrations: [
    {
      name: `wrong code glyph`,
      law: lower,
      history: { enumerated: 0 },
      corrupt: corrupt((v) => {
        v.frames[0].samples.find((s) => s.id === `body-code`)!.width += 1
      }),
    },
    {
      name: `wrong source glyph`,
      law: lower,
      history: { enumerated: 0 },
      corrupt: corrupt((v) => {
        v.frames[0].samples.find((s) => s.id === `heading-source`)!.width += 1
      }),
    },
    {
      name: `missing source certified ready`,
      law: lower,
      history: { enumerated: 1 },
      corrupt: corrupt((v) => {
        ;(v.roles[0].body as { status: string }).status = `ready`
      }),
    },
    {
      name: `exact code resource changed`,
      law: lower,
      history: { enumerated: 0 },
      corrupt: corrupt((v) => {
        const r = v.roles[0].heading
        if (r.status === `ready`) r.code.resource = `sha256:wrong-resource`
      }),
    },
  ],
})
/** Authored line geometry is independent of exact lowercase-size equality. */
oracleProperty({
  ...shared,
  id: `sole-shadcn-inline-leading`,
  owns: [
    `src/typography/stylesheet.ts#renderScalarStylesheet`,
    `src/typography/code-styles.ts#createCodeStyles`,
    `src/typography/code-styles.ts#codeSourceStyle`,
  ],
  law: {
    statement: `For every bounded sole-Shadcn inline-code substitution, authored surrounding body and heading line height is preserved.`,
    authority,
    limits,
  },
  check: (_h, trace, expected) => {
    const received = requireReceived(trace, expected, leading)
    if (!received.ok) return received.result
    for (const [phase, prediction] of expected.entries())
      for (const p of prediction.roles)
        for (const kind of [`source`, `code`] as const) {
          const sample = received.out.frames[phase].samples.find(
            (s) => s.id === p.role + `-` + kind
          )!
          if (
            !Number.isFinite(sample.line) ||
            sample.line <= 0 ||
            Math.abs(sample.line - p.line) > 0.1
          )
            return violation(
              `received`,
              JSON.stringify({
                phase,
                role: p.role,
                kind,
                expectedLine: p.line,
                sample,
              }),
              leading
            )
        }
    return pass
  },
  calibrations: [
    {
      name: `wrong authored line`,
      law: leading,
      history: { enumerated: 0 },
      corrupt: corrupt((v) => {
        v.frames[0].samples.find((s) => s.id === `heading-source`)!.line += 1
      }),
    },
  ],
})
