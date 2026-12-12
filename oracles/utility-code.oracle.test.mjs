/**
 * Native utility requests keep their selected source and inline-code geometry
 * through createShadcnThemeOptions. This receives source/code sizes, evidence,
 * raw physical overrides and source-only leading through real Tailwind CSS.
 *
 * createShadcnThemeOptions(theme) // → text-sm uses14/16base; md:text-7xl uses72/16
 * // → nested code has92%of the selected source face's actual lowercase height
 * // → raw font-size18.5px stays physical; marked foreign/portal roots keep their source
 *
 * Sharing a formula at the ancestor can preserve normal text yet leave a72px
 * native request's code at the16px base. A source-size check cannot see it.
 * Exact outline/advance inputs and direct-power appearance math independently
 * predict the selected source and code glyphs at every received frame.
 *
 * The three finite evidence histories retain one DOM across md/2xl and a
 * separate source/theme threshold, including return. Normal/medium sources,
 * strong/italic and reduced substitution orders are mounted in main/portal
 * scopes; a nested foreign BaseUI source stays fixed. Actual fonts load even
 * when compiler measurements are absent. Public role estimates are observations,
 * never ready glyph predictions. Unverified reduced text stays finite-only;
 * this property does not adopt HELP-008's unresolved relative-sizing contract.
 *
 * Four properties keep their judgments separate: native source size, code's
 * lowercase relationship, raw physical priority and source-only line periods.
 * Mixed-code line periods are recorded but have a confirmed before/candidate
 * source-owner handoff defect, documented separately under HELP-002. No
 * mixed-line closure, inline computed-leading equality or zero-leading policy
 * is asserted here. Existing canonical leading oracles remain unchanged.
 *
 * This finite expansion retains the pilot and adds all13native base steps, all5prefix boundaries, known class conflicts/both orders, nested independent requests and both sheet orders. Representative prefix/step combinations,
 * both stylesheet orders, one viewport recipe and selected exact Latin faces. It
 * does not establish all utilities, layout/control/paint/background/wrapping,
 * loading, other browsers/OSes, arbitrary placements or complete gap closure.
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { codeAnchors } from "./code-font-inputs.ts"
import { prediction, states, reached } from "./utility-code-model.mjs"
import { histories, label } from "./utility-code-plan.mjs"
import {
  receiveUtilityCode,
  closeUtilityCode,
} from "./utility-code-receiver.mjs"
import { describeHistoryFailure } from "./browser-history.ts"
afterAll(closeUtilityCode)
const model = (h) => prediction(codeAnchors, h)
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21/22: shared native scale/source/weight relationships and marked root/portal scopes; exact inline code uses actual lowercase matching followed by a 0.92 role scale, once through nesting. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-22/23: exact font evidence supplies the adopted5:3appearance normalization, absent evidence stays visibly unverified with finite receiving, and authored leading remains independent. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: raw CSS font-size remains physical. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-24: viewport recipes select cumulative source/size patches and restore on return.`
const limits = `Nine finite histories retain the three original pilot inputs and add six range/order histories. All13native base sizes, representative requests at every sm/md/lg/xl/2xl before/at/after boundary, recognized base/md class conflicts in both HTML orders, nested independent size owners, a shadcn button carrying the medium utility (its base face is medium at the button's em), both stylesheet orders, three evidence regimes and the original named context/main/portal/foreign paths. Original pilot widths and math remain intact; range widths include source/theme overlap and full return. No full prefix×step×context Cartesian, arbitrary custom utility, paint/background/wrap/other control, loading or cross-platform claim. Mixed-line source-owner inflation stays separately open under HELP-002; unknown-source reduced-em policy stays HELP-008.`

const near = (actual, expected, tolerance) =>
  Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance
const family = (value) => value.split(`,`)[0].replaceAll(`"`, ``).trim()
const fail = (law, detail) => violation(`received`, JSON.stringify(detail), law)
const shared = {
  timeout: 90000,
  histories: { enumerated: histories, states },
  label,
  reached,
  model,
  driver: async (h, observe) => {
    try {
      observe(`received`, await receiveUtilityCode(h))
    } catch (cause) {
      observe(`acquisition`, { error: describeHistoryFailure(cause) })
      throw new Error(
        `Native utility-code acquisition failed outside semantic comparison`,
        { cause }
      )
    }
  },
}
function received(trace, expected, law) {
  const value = trace.find((entry) => entry.checkpoint === `received`)?.value
  if (!value || value.kind !== `returned` || value.status !== `ready`)
    return { error: fail(law, { outcome: value }) }
  if (value.pageErrors.length)
    throw Error(`Page acquisition errors: ` + value.pageErrors.join(`; `))
  if (value.frames.length !== expected.length)
    return { error: fail(law, { frames: value.frames.length }) }
  for (let phase = 0; phase < expected.length; phase++) {
    const frame = value.frames[phase]
    if (!frame.retained) throw Error(`Receiver did not retain its declared DOM`)
    if (
      frame.width !== expected[phase].width ||
      frame.specimens.length !== expected[phase].roles.length
    )
      return {
        error: fail(law, {
          phase,
          width: frame.width,
          specimens: frame.specimens.length,
        }),
      }
    for (const p of expected[phase].roles)
      if (!frame.specimens.some((s) => s.id === p.id))
        return {
          error: fail(law, { phase, missingRole: p.area, medium: p.medium }),
        }
  }
  return { value }
}
function corrupt(change) {
  return (trace) =>
    trace.map((entry) => {
      if (entry.checkpoint !== `received`) return entry
      const value = structuredClone(entry.value)
      if (value.kind === `returned`) change(value)
      return { ...entry, value }
    })
}
function eachRole(value, expected, visit) {
  for (let phase = 0; phase < expected.length; phase++)
    for (const p of expected[phase].roles) {
      const id = p.id,
        frame = value.frames[phase],
        sample = frame.specimens.find((s) => s.id === id)
      const result = visit({ phase, p, id, frame, sample })
      if (result) return result
    }
  return pass
}
const sourceLaw = `native utility source size`
oracleProperty({
  ...shared,
  id: `native-utility-source-size`,
  owns: [
    `src/typography/shadcn.ts#createShadcnScalarThemeOptions`,
    `src/typography/font-normalization.ts#fontNormalizationRules`,
  ],
  law: {
    statement: `For every selected native utility request, exact source evidence receives the source-normalized native size and source identity through source changes and return; absent exact source evidence retains finite positive glyphs with its selected family/weight/style.`,
    authority,
    limits,
  },
  check: (_h, trace, expected) => {
    const out = received(trace, expected, sourceLaw)
    if (out.error) return out.error
    return eachRole(out.value, expected, ({ phase, p, id, sample }) => {
      // Preserve the pilot's actual mixed-line source observation alongside
      // the additional isolated normal/strong/em observations.
      const source = sample.sourceFirst,
        sourceEm =
          (source.width * p.source.unitsPerEm) / p.source.advances.Agypqj,
        normal = p.sourceVariants.find((s) => s.kind === `normal`)
      if (
        !Number.isFinite(sourceEm) ||
        sourceEm <= 0 ||
        (p.sourceExact && !near(sourceEm, normal.physical, 0.1)) ||
        family(source.family) !== p.role.family ||
        source.weight !== p.source.weight ||
        source.style !== p.source.style
      )
        return fail(sourceLaw, {
          phase,
          id,
          source,
          sourceEm,
          wanted: p.sourceExact ? normal.physical : null,
        })
      for (const wanted of p.sourceVariants) {
        const actual = sample.sourceVariants.find((s) => s.kind === wanted.kind)
        if (!actual)
          return fail(sourceLaw, { phase, id, missingSource: wanted.kind })
        const em =
          (actual.width * wanted.face.unitsPerEm) / wanted.face.advances.Agypqj
        if (
          !Number.isFinite(em) ||
          em <= 0 ||
          (wanted.exact && !near(em, wanted.physical, 0.1)) ||
          family(actual.family) !== p.role.family ||
          actual.weight !== wanted.face.weight ||
          actual.style !== wanted.face.style
        )
          return fail(sourceLaw, {
            phase,
            id,
            kind: wanted.kind,
            actual,
            em,
            wanted: wanted.exact ? wanted.physical : null,
          })
      }
    })
  },
  calibrations: [
    {
      name: `pilot mixed-line source glyph scaled incorrectly`,
      law: sourceLaw,
      history: { enumerated: 0 },
      corrupt: corrupt(
        (v) => (v.frames[0].specimens[0].sourceFirst.width += 4)
      ),
    },
    {
      name: `source glyph scaled incorrectly`,
      law: sourceLaw,
      history: { enumerated: 0 },
      corrupt: corrupt(
        (v) => (v.frames[0].specimens[0].sourceVariants[0].width += 4)
      ),
    },
  ],
})
const codeLaw = `native utility lowercase matching`
oracleProperty({
  ...shared,
  id: `native-utility-inline-code`,
  owns: [
    `src/typography/shadcn.ts#createShadcnScalarThemeOptions`,
    `src/typography/code-styles.ts#codeSourceStyle`,
    `src/typography/code-styles.ts#createCodeStyles`,
  ],
  law: {
    statement: `For every exactly measured selected native utility source role, inline code has92%of actual source lowercase height once through nested substitution and the requested weight/slant; missing evidence stays visibly unverified with finite positive glyphs and any supplied plain public physical estimate.`,
    authority,
    limits,
  },
  check: (_h, trace, expected) => {
    const out = received(trace, expected, codeLaw)
    if (out.error) return out.error
    return eachRole(out.value, expected, ({ phase, p, id, frame, sample }) => {
      if (sample.code.length !== p.cases.length)
        return fail(codeLaw, { phase, id, codeCount: sample.code.length })
      for (const c of p.cases) {
        const actual = sample.code.find((a) => a.id === id + `/` + c.id)
        if (
          !actual ||
          !Number.isFinite(actual.width) ||
          actual.width <= 0 ||
          (c.exact && !near(actual.width, c.advance, 0.025)) ||
          family(actual.family) !== `source-code-pro` ||
          actual.weight !== c.weight ||
          actual.style !== c.style
        )
          return fail(codeLaw, {
            phase,
            id,
            path: c.path,
            actual,
            expectedAdvance: c.exact ? c.advance : null,
          })
      }
      const role = frame.publicRoles.find((r) => r.id === p.id)?.role
      if (!role || role.status !== (p.sourceExact ? `ready` : `unverified`))
        return fail(codeLaw, {
          phase,
          id,
          role,
          wantedStatus: p.sourceExact ? `ready` : `unverified`,
        })
      const physical = role.physicalFontSize
      if (physical !== null && (!Number.isFinite(physical) || physical <= 0))
        return fail(codeLaw, { phase, id, physical })
      if (role.status === `ready`) {
        for (const [kind, wanted] of [
          [`source`, p.source],
          [`code`, p.cases[0].code],
        ])
          for (const key of [
            `family`,
            `weight`,
            `style`,
            `resource`,
            `synthesis`,
            `capHeight`,
            `unitsPerEm`,
            `xHeight`,
          ])
            if (role[kind]?.[key] !== wanted[key])
              return fail(codeLaw, {
                phase,
                id,
                kind,
                key,
                role: role[kind],
                wanted: wanted[key],
              })
      } else if (
        !Array.isArray(role.missing) ||
        role.missing.length !== 1 ||
        role.missing[0] !== `source`
      )
        return fail(codeLaw, { phase, id, role })
      if (physical !== null) {
        const plain = sample.code.find((c) => c.id === id + `/plain`),
          face = p.cases[0].code
        if (
          !near(
            plain.width,
            (physical * face.xAdvance) / face.unitsPerEm,
            0.025
          )
        )
          return fail(codeLaw, {
            phase,
            id,
            actual: plain.width,
            publicEstimate: physical,
          })
      }
    })
  },
  calibrations: [
    {
      name: `code glyph scaled incorrectly`,
      law: codeLaw,
      history: { enumerated: 0 },
      corrupt: corrupt((v) => (v.frames[0].specimens[0].code[0].width += 1)),
    },
    {
      name: `missing source certified ready`,
      law: codeLaw,
      history: { enumerated: 1 },
      corrupt: corrupt(
        (v) => (v.frames[0].publicRoles[0].role.status = `ready`)
      ),
    },
  ],
})
const rawLaw = `native utility raw physical priority`
oracleProperty({
  ...shared,
  id: `native-utility-raw-size`,
  owns: [
    `src/typography/shadcn.ts#createShadcnScalarThemeOptions`,
    `src/typography/code-styles.ts#codeInlineStyle`,
  ],
  law: {
    statement: `For every selected raw inline font-size override, source and code glyphs retain its ordinary physical CSS size through native/theme requests, independent of normalization evidence.`,
    authority,
    limits,
  },
  check: (_h, trace, expected) => {
    const out = received(trace, expected, rawLaw)
    if (out.error) return out.error
    return eachRole(out.value, expected, ({ phase, p, id, sample }) => {
      const source =
          (sample.rawSource.width * p.source.unitsPerEm) /
          p.source.advances.Agypqj,
        code =
          (sample.rawCode.width * p.cases[0].code.unitsPerEm) /
          p.cases[0].code.xAdvance
      if (!near(source, 18.5, 0.1) || !near(code, 18.5, 0.1))
        return fail(rawLaw, { phase, id, source, code, authored: 18.5 })
    })
  },
  calibrations: [
    {
      name: `raw code glyph normalized again`,
      law: rawLaw,
      history: { enumerated: 0 },
      corrupt: corrupt((v) => (v.frames[0].specimens[0].rawCode.width += 1)),
    },
  ],
})
const leadingLaw = `native utility source-only leading`
oracleProperty({
  ...shared,
  id: `native-utility-source-leading`,
  owns: [`src/typography/shadcn.ts#createShadcnScalarThemeOptions`],
  law: {
    statement: `For every selected source-only native utility line, successive identical source runs remain one authored reference line-height apart through size/source changes and return, including missing font measurement evidence.`,
    authority,
    limits,
  },
  check: (_h, trace, expected) => {
    const out = received(trace, expected, leadingLaw)
    if (out.error) return out.error
    return eachRole(out.value, expected, ({ phase, p, id, sample }) => {
      const actual = sample.sourceOnlyLast.top - sample.sourceOnlyFirst.top
      if (!near(actual, p.line, 0.1))
        return fail(leadingLaw, { phase, id, actual, authored: p.line })
    })
  },
  calibrations: [
    {
      name: `source line period changed`,
      law: leadingLaw,
      history: { enumerated: 0 },
      corrupt: corrupt(
        (v) => (v.frames[0].specimens[0].sourceOnlyLast.top += 2)
      ),
    },
  ],
})
