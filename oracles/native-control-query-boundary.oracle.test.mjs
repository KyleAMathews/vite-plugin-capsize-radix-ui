/**
 * This receiver preserves existing code-block and explicit physical overrides,
 * and the separation of public fontStyle from nominal code requests, while
 * native Heading/Text prefixes change their active source size. It owns the
 * native source query publisher at retained threshold and return checkpoints.
 *
 * A public fontStyle(false,32) query changes font state at519; it does not
 * retarget the existing code capture. At520 the later native prefix restores
 * its own request. A raw21px source leaf remains21px. Components inside pre
 * retain the normalized19px-reference code-block setting even when they carry size props.
 * These are existing native/code-block/physical-override promises. Native-only
 * CSS with authored nominal tokens supplies each size/family/weight/style;
 * frozen outlines predict advances. Authored519 source paint is unjudged,
 * exactly as in the existing public query witness; code remains judged there.
 * This finite Chromium exact-face family does not decide unitless Em/Quote
 * leading policy or arbitrary user CSS. No product custom property is judged.
 */
import fs from "node:fs"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  boundaryHistories,
  label,
  widths,
} from "./native-control-size-ownership-histories.mjs"
import { receive } from "./native-control-size-ownership-driver.mjs"
import { enginePremise, textAdvance } from "./platform-text"
const inputs = JSON.parse(
  fs.readFileSync(
    new URL(
      `./native-control-size-ownership-font-inputs.json`,
      import.meta.url
    ),
    `utf8`
  )
)
const physical = (R, f) =>
  R *
  2 **
    ((5 * Math.log2(1118 / 2048 / (f.xHeight / f.unitsPerEm)) +
      3 *
        Math.log2(
          214949 / 238 / 2048 / (f.appearance.meanGlyphWidth / f.unitsPerEm)
        )) /
      8)
// Expected Agypqj advance and allowance under this platform's premise.
const advance = (em, f) =>
  textAdvance(
    em,
    f.advances.Agypqj,
    f.unitsPerEm,
    `Agypqj`.length,
    5,
    // The receiver always launches Chromium.
    enginePremise(`chromium`)
  )
const face = (family, weight, style) =>
  inputs.anchors.find(
    (f) => f.family === family && f.weight === weight && f.style === style
  )
const observed = (trace) =>
  trace.find((o) => o.checkpoint === `rendered`)?.value
const tokens = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2].map(
  (s) => 16 * 2 ** s
)
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22/23/24 and2026-11-26 native/code inheritance receiving: explicit code-block settings win, explicit physical overrides remain, fontStyle changes font context independently of existing code captures, later native prefixes restore their own context.`
for (const mode of [`block`, `raw`, `public`]) {
  const histories = boundaryHistories.filter((h) =>
    mode === `block`
      ? h.codeBlock
      : mode === `raw`
        ? h.rawSource
        : h.publicQuery
  )
  oracleProperty({
    id: `native-boundary-${mode}`,
    owns: [`src/typography/native-control-source.ts#radixButtonSourceQueries`],
    histories: { enumerated: histories, states: [`retained-threshold-return`] },
    label,
    reached: (_h, trace) =>
      observed(trace)?.frames.length === widths.length
        ? [`retained-threshold-return`]
        : [],
    model: (h, trace) => {
      const r = observed(trace)
      if (!r) return []
      return r.nativeInputs.map((n) => {
        const source = face(
            n.family.replaceAll(/["']/g, ``),
            n.weight,
            n.slant
          ),
          code = face(`source-code-pro`, n.weight, n.slant),
          R = tokens.find((v) => Math.abs(v - n.size) <= 0.0001),
          sourceEm = h.codeBlock
            ? physical(19, face(`source-code-pro`, 400, `normal`))
            : (h.rawSource ?? physical(R, source)),
          codeEm = h.codeBlock
            ? physical(19, face(`source-code-pro`, 400, `normal`))
            : (((physical(R, source) * source.xHeight) / source.unitsPerEm) *
                0.92 *
                code.unitsPerEm) /
              code.xHeight
        return { source, code, sourceEm, codeEm }
      })
    },
    driver: async (h, observe) => observe(`rendered`, await receive(h)),
    law: {
      statement:
        mode === `block`
          ? `For every native component inside a code block, the code-block normalized reference setting remains active through native prefix changes.`
          : mode === `raw`
            ? `For every explicit physical source override, its physical size remains while native code captures retain their own nominal request.`
            : `For every public fontStyle query before a native prefix, code captures retain their original context and later native prefixes restore their own source/code requests.`,
      authority,
      limits: `Finite retained exact-face Chromium Heading/Text block,raw21 and519query cases; no unitless-leading decision or arbitrary CSS claim.`,
    },
    check: (h, trace, m) => {
      const r = observed(trace)
      if (!r || r.errors.length || r.frames.length !== widths.length)
        throw Error(`Receiving setup:` + JSON.stringify(r?.errors))
      for (const [i, p] of m.entries())
        for (const kind of [`source`, `code`]) {
          const f = r.frames[i]
          if (h.publicQuery && f.width === 519 && kind === `source`) continue
          const s = f.samples.find((s) => s.id.endsWith(`-` + kind)),
            font = p[kind],
            em = p[kind + `Em`],
            { expected, allowance } = advance(em, font)
          if (
            (h.codeBlock && Math.abs(parseFloat(s.lineHeight) - 27) > 0.01) ||
            !f.sameStyles ||
            !s.sameNode ||
            s.family !== font.family ||
            s.weight !== font.weight ||
            s.slant !== font.style ||
            s.fonts.length !== 1 ||
            s.fonts[0].resource !== font.resource.slice(7) ||
            Math.abs(s.advance - expected) > allowance
          )
            return violation(
              `rendered`,
              JSON.stringify({
                width: f.width,
                kind,
                actual: s.advance,
                expected,
                font: s.fonts,
              }),
              `native context priority`
            )
        }
      return pass
    },
    calibrations: [
      {
        name: `reject retargeted context`,
        history: { enumerated: 0 },
        law: `native context priority`,
        corrupt: (trace) =>
          trace.map((o) => {
            if (o.checkpoint !== `rendered`) return o
            const r = structuredClone(o.value)
            r.frames[0].samples[1].advance += 2
            return { ...o, value: r }
          }),
      },
    ],
  })
}
