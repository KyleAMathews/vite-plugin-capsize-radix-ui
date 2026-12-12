/**
 * This receiver owns native size preservation and measured source/code scale
 * for native Radix source roles at every retained resize. It exercises the
 * public Typography packet with Button, Heading, Text, Em, Strong, Quote and
 * Link components, standalone roles and actual asChild overlap compositions.
 *
 * ```tsx
 * <Button asChild><Heading>Agypqj</Heading></Button> // → native Heading6 size
 * <Button size="1" asChild><Heading size="6" /></Button> // → native merged size
 * <Button size="1" asChild><Text size="9" /></Button> // → native Button1 size
 * ```
 *
 * Both controls can contribute size classes to one node. A correct lowercase
 * ratio cannot detect source and code shrinking together to the wrong request.
 * The native input is the installed Radix stylesheet with independently
 * authored nominal tokens. It supplies size ownership before the candidate
 * packet runs; the source model supplies normalized physical dimensions.
 *
 * For every exactly measured merged native control, source lowercase has the
 * independent normalized native reference size. For every such source, inline
 * code has .92 of that native source lowercase. Decision by Kyle Mathews
 * (GitHub KyleAMathews),2026-11-21/22/23/24: native sizes and blended source
 * normalization remain, and inline lowercase matches at .92.
 *
 * The finite parent1..4 × Heading1..9 cross-product, omitted defaults and
 * independent responsive schedules reach conflicting native requests and
 * returns. Text9 is a native-priority neighbor. The model uses frozen exact
 * font outlines and a direct-power normalization, never product variables or
 * serialized shapes. A separately calibrated native CSS input gives the
 * nominal request; the check compares absolute source/code advances after
 * native animation and font completion.
 *
 * Em, Strong and Quote nested in a Button (not merged) take the button's em
 * and medium face as their surrounding base face.
 * Native Em, Strong and Quote keep inherited requests where native CSS gives
 * them1em; Heading wins an Em overlap, while Quote/Strong override Heading.
 * Strong keeps nativebold/inheritedslant, Quote nativeitalic/inheritedweight.
 * Body/Heading ancestors, standalone prefix roles and Link negative controls
 * distinguish those promises. Native-only calibration supplies family/weight/slant and nominal
 * size before product CSS; no product result becomes a model premise.
 * Scope is this finite Chromium exact-face SSR family at16px with all five
 * native prefixes. Other hosts, weights, fallback/loading, frame/focus and
 * arbitrary authored CSS retain their separate receiving obligations.
 */
import fs from "node:fs"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  inheritanceHistories as histories,
  widths,
  label,
} from "./native-control-size-ownership-histories.mjs"
import { receive } from "./native-control-size-ownership-driver.mjs"
import { enginePremise, textAdvance } from "./platform-text"
const input = JSON.parse(
  fs.readFileSync(
    new URL(
      `./native-control-size-ownership-font-inputs.json`,
      import.meta.url
    ),
    `utf8`
  )
)
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22/23/24: blended source normalization and native controls preserve native size choices; inline code is .92 actual normalized source lowercase. Existing native-source/lowercase and inline-code/lowercase laws.`
const limits = `Finite exact-face Radix Button/Heading/Text/Em/Strong/Quote/Link SSR in Chromium at16px;86 static/default/responsive, Heading and Button ancestor (Em, Strong and Quote nested in a Button), standalone and six actual asChild overlap histories with retained threshold returns. No other host, OS, loading/fallback, frame or focus claim.`
const observed = (trace) =>
  trace.find((o) => o.checkpoint === `rendered`)?.value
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
const face = (family, weight, style = `normal`) =>
  input.anchors.find(
    (f) => f.family === family && f.weight === weight && f.style === style
  )
// Native input is measured with independent tokens before product CSS. Select
// its public rounded font-size to the known nominal scale, then normalize from
// frozen font metrics. No production output supplies an expected dimension.
function model(h, trace) {
  const r = observed(trace)
  if (!r) return []
  const tokens = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2].map(
    (step) => 16 * 2 ** step
  )
  // Emphasis keeps the font designer's sizing: Em, Strong and Quote render at
  // the em of the surrounding upright base face (a Heading's face, or the
  // root's regular face), and their code matches the
  // emphasized face's lowercase at that em. Decision by Kyle Mathews (GitHub
  // KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font
  // designer's sizing; emphasis inherits the surrounding size, and only each
  // role's base face is normalized.
  const prediction = (native, baseWeight = native.weight) => {
    const family = native.family.replaceAll(/["']/g, ``),
      source = face(family, native.weight, native.slant),
      base = face(family, baseWeight, `normal`),
      code = face(`source-code-pro`, source.weight, source.style)
    const R =
        tokens.find((value) => Math.abs(value - native.size) <= 0.0001) ?? NaN,
      sourceEm = physical(R, base),
      codeEm =
        (((sourceEm * source.xHeight) / source.unitsPerEm) *
          0.92 *
          code.unitsPerEm) /
        code.xHeight
    return { R, source, code, sourceEm, codeEm }
  }
  // The surrounding weight. A Radix Button merged into Em, Quote or Strong
  // (asChild) loses its medium weight to the inline role in Radix's own CSS
  // (measured natively: Em and Quote at 400, Strong at 700, body family), so
  // the surrounding face is the parent's: a Heading ancestor's, or the root's
  // regular face. Em and Quote inherit that weight; Strong's bold is emphasis.
  const surrounding = (native) =>
    h.role !== `strong` ? native.weight : (native.ancestor?.weight ?? 400)
  return r.nativeInputs.map((native) => ({
    ...prediction(native, surrounding(native)),
    ancestor: native.ancestor ? prediction(native.ancestor) : null,
  }))
}
const states = [
  `independent-static`,
  `omitted-default`,
  `responsive-mismatch`,
  `heading-large-native`,
  `text-native-priority`,
  `return`,
  `Em-body-inheritance`,
  `Em-Heading-inheritance`,
  `Em-responsive-ancestor`,
  `Strong-inherited`,
  `Quote-inherited`,
  `Link-native-size`,
  `plain-native-prefix`,
  `Button-nested-inheritance`,
]
const shared = {
  histories: { enumerated: histories, states },
  label,
  model,
  driver: async (h, observe) => observe(`rendered`, await receive(h)),
  reached: (h, trace, m) => {
    const r = observed(trace)
    if (!r || r.frames.length !== widths.length) return []
    return [
      ...(typeof h.button === `string` &&
      typeof h.child === `string` &&
      h.role === `heading`
        ? [`independent-static`]
        : []),
      ...(h.button === null || h.child === null ? [`omitted-default`] : []),
      ...((typeof h.button === `object` && h.button !== null) ||
      (typeof h.child === `object` && h.child !== null)
        ? [`responsive-mismatch`]
        : []),
      ...(h.role === `heading` && m.some((p) => p.R > 16 * 2 ** 0.25)
        ? [`heading-large-native`]
        : []),
      ...(h.role === `text` ? [`text-native-priority`] : []),
      ...(h.role === `em`
        ? [
            h.ancestor === `heading`
              ? `Em-Heading-inheritance`
              : `Em-body-inheritance`,
          ]
        : []),
      ...(h.role === `em` &&
      h.ancestorSize &&
      typeof h.ancestorSize === `object`
        ? [`Em-responsive-ancestor`]
        : []),
      ...([`strong`, `quote`, `link`].includes(h.role)
        ? [
            {
              strong: `Strong-inherited`,
              quote: `Quote-inherited`,
              link: `Link-native-size`,
            }[h.role],
          ]
        : []),
      ...(h.standalone ? [`plain-native-prefix`] : []),
      ...(h.ancestor === `button` ? [`Button-nested-inheritance`] : []),
      `return`,
    ]
  },
}
function usable(trace) {
  const r = observed(trace)
  if (
    !r ||
    r.errors.length ||
    r.frames.length !== widths.length ||
    r.nativeInputs.length !== widths.length
  )
    throw Error(`Receiving setup:` + JSON.stringify(r?.errors))
  if (
    !r.frames.every(
      (f) => f.sameStyles && f.samples.every((s) => s.sameNode)
    ) ||
    !r.nativeInputs.every((f) => f.sameStyles && f.sameNode)
  )
    throw Error(`Retained premise changed`)
  const tokens = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2].map(
    (step) => 16 * 2 ** step
  )
  if (
    !r.nativeInputs.every(
      (native) =>
        tokens.filter((value) => Math.abs(value - native.size) <= 0.0001)
          .length === 1
    )
  )
    throw Error(`Native nominal calibration is not an exact rounded token`)
  return r
}
function exact(s, f) {
  return (
    s.family === f.family &&
    s.weight === f.weight &&
    s.slant === f.style &&
    s.fontSynthesis === `none` &&
    s.fontOpticalSizing === `none` &&
    s.letterSpacing === `normal` &&
    s.fonts.length === 1 &&
    s.fonts[0].isCustomFont &&
    s.fonts[0].glyphCount === 6 &&
    s.fonts[0].resource === f.resource.slice(7)
  )
}
for (const kind of [`source`, `code`])
  oracleProperty({
    ...shared,
    id: `native-merger-${kind}-size`,
    // Generated and determinism tests near two minutes under load.
    timeout: 300000,
    owns: [
      `src/typography/native-control-source.ts#radixButtonSourceRules`,
      `src/typography/native-control-source.ts#radixButtonSourceQueries`,
    ],
    law: {
      statement:
        kind === `source`
          ? `For every exact native merger, actual source lowercase has the independent normalized native reference size.`
          : `For every exact native merger, inline code has .92 of the independently normalized native source lowercase.`,
      authority,
      limits,
    },
    check: (_h, trace, m) => {
      const r = usable(trace)
      for (const [i, childPrediction] of m.entries()) {
        for (const [p, samples] of [
          [childPrediction, r.frames[i].samples],
          ...(childPrediction.ancestor
            ? [[childPrediction.ancestor, r.frames[i].ancestorSamples]]
            : []),
        ]) {
          const f = r.frames[i],
            s = samples.find((s) => s.id.endsWith(`-` + kind)),
            sf = kind === `source` ? p.source : p.code,
            em = kind === `source` ? p.sourceEm : p.codeEm,
            { expected, allowance } = advance(em, sf)
          if (
            !exact(s, sf) ||
            !Number.isFinite(s.advance) ||
            Math.abs(s.advance - expected) > allowance
          )
            return violation(
              `rendered`,
              JSON.stringify({
                width: f.width,
                nativeR: p.R,
                kind,
                actual: s.advance,
                expected,
                fonts: s.fonts,
              }),
              `native lowercase size`
            )
        }
      }
      return pass
    },
    calibrations: [
      {
        name: `reject shrunken ` + kind,
        history: { enumerated: 36 },
        law: `native lowercase size`,
        corrupt: (trace) =>
          trace.map((o) => {
            if (o.checkpoint !== `rendered`) return o
            const r = structuredClone(o.value)
            r.frames[0].samples.find((s) =>
              s.id.endsWith(`-` + kind)
            ).advance /= 2
            return { ...o, value: r }
          }),
      },
    ],
  })
