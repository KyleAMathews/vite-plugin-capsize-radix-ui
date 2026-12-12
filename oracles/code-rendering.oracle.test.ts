/**
 * This oracle owns automatic inline-code sizing through Typography's semantic
 * and Radix CSS and createMuiThemeOptions, checked after real component mounts
 * and A/B/A updates. Code uses 92% of its source role's actual lowercase x height.
 *
 * new Typography({bodyFontFamily:['josefin-sans']}, {fonts}).toString()
 * // → inline code has 92% of the body's shaped lowercase height, including bold
 * // → nested code applies the same adjustment once
 * createMuiThemeOptions(theme) // → code variant h1 follows the h1 source size
 * new Typography({codeBlockFontSize:'14px',codeBlockLineHeight:1.3}, {fonts})
 * // → block code uses 14px reference size and 18.2px line height
 *
 * Josefin Sans reports xHeight 378 but its regular x outline is 414 units and
 * its bold outline is 437. Matching CSS ex or reducing an arbitrary monospace em cannot
 * promise the chosen ink relationship. The source role supplies family, weight and reference
 * size; independent font-file outlines predict its target before the 0.92 inline role scale. The code role keeps
 * natural proportions and ordinary cap normalization, rather than halving em
 * to implement an x-height adjustment. Native explicit sizes precede this role.
 *
 * For every measured source role, inline code has 92% of that role's actual
 * lowercase height, independent of nesting, profile and previous theme. For every inline
 * substitution, authored body line height stays fixed. For every code block,
 * its separately authored size and leading win over nested native text roles
 * and survive a code wrapper, including native text props merged onto pre;
 * explicit weight and slant remain available. Native asChild code/kbd/samp
 * roots and native text inside inline code use the same source-role substitution
 * as their wrapped forms; block-root native emphasis retains requested slant.
 * For every bounded-width code block, long lines keep their newlines and are
 * horizontally scrollable within that width, without implicit wrapping.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: automatic inline
 * code uses outline-derived lowercase matching followed by a 0.92 role scale; block size/leading
 * remain independent; font profiles and diagnostics do not change leading.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: block size and
 * line height override nested native roles; long lines scroll horizontally.
 *
 * The pure model reads the exact input font outlines, never emitted CSS. The
 * driver checks the public default role and its evidence against the body
 * target, including missing faces in prior themes, then loads
 * those exact resources and records computed size, shaped-x advance and
 * identical inherited-font inline positions on successive lines. Screenshots compare painted x rows with a plain source-font specimen
 * rendered at the target 92% scale; original source rows remain observable.
 * Fractional sizes cannot be judged by scaling already-rounded pixel counts. Histories construct all 39 source fonts,
 * both code fonts/weights, native sizes, emphasis orders, nesting and updates.
 *
 * Bounded sizes 12..160px, scale 1.2..2.5 and explicit leading .9..1.8;
 * normal/bold plus measured native300/500 and real italic in a five-family subset;
 * other italics use synthesized oblique, two code fonts,
 * loaded Latin x specimens, .025px ordinary advance rounding and stage-wise Firefox157 binary/appUnit
 * quantization bounds, and 1px paint rounding.
 * This establishes neither fallback stability, perceptual equality for all
 * glyphs, nor equal string widths. Other native responsive sizes are outside
 * the receiving fixture. Missing anchors are owned by the resolver oracle.
 */
import { physical as appearancePhysical } from "./apparent-size-model"
import { prepareMuiCallback } from "./mui-callback-preflight"
import fc from "fast-check"
import { codeOrders, nativeCodeOrders } from "./code-orders"
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import { paintedHeightTolerance } from "./platform-text"
import { Typography, type TypographyOptions } from "../src/typography"
import { literalSize } from "./font-size-grid-model"
import { createMuiThemeOptions } from "../src/typography/mui"
import { codeAnchors, codeFontIds, anchor } from "./code-font-inputs"
import {
  renderCode,
  closeCodeBrowser,
  type CodeScene,
  type CodeResult,
} from "./code-browser-driver"
afterAll(closeCodeBrowser)
const arbitrary = fc.record({
  font: fc.constantFrom(...codeFontIds),
  previous: fc.array(fc.constantFrom(...codeFontIds), { maxLength: 39 }),
  headingFont: fc.constantFrom(...codeFontIds),
  code: fc.constantFrom(`source-code-pro`, `space-mono`),
  weight: fc.constantFrom(400, 700),
  headingWeight: fc.constantFrom(400, 700),
  nativeWeight: fc.constantFrom(300, 400, 500, 700),
  depth: fc.integer({ min: 1, max: 3 }),
  reduced: fc.constantFrom(`sup` as const, `sub` as const),
  context: fc.boolean(),
  base: fc.double({ min: 12, max: 160, noNaN: true }),
  ratio: fc.double({ min: 1.2, max: 2.5, noNaN: true }),
  leading: fc.double({ min: 0.9, max: 1.8, noNaN: true }),
  block: fc.double({ min: 9, max: 28, noNaN: true }),
  blockLeading: fc.double({ min: 0.9, max: 1.8, noNaN: true }),
  deep: fc.boolean(),
  updates: fc.boolean(),
  paint: fc.boolean(),
  blockWidth: fc.integer({ min: 96, max: 480 }),
})
type H = typeof arbitrary extends fc.Arbitrary<infer T> ? T : never
function witness(h: H): H {
  return {
    ...h,
    font: `inter`,
    previous: [],
    headingFont: `josefin-sans`,
    code: `source-code-pro`,
    weight: 400,
    headingWeight: 700,
    nativeWeight: 700,
    depth: 1,
    reduced: `sup`,
    context: false,
    base: 16,
    ratio: 2,
    leading: 1.45,
    block: 14,
    blockLeading: 1.3,
    deep: false,
    updates: false,
    paint: false,
  }
}
const constructed = [
  ...(
    [
      {
        name: `native-source-absent`,
        font: `fraunces`,
        code: `source-code-pro`,
      },
      { name: `native-code-absent`, font: `josefin-sans`, code: `space-mono` },
      { name: `native-both-absent`, font: `fraunces`, code: `space-mono` },
    ] as const
  ).map(({ name, font, code }) => ({
    name,
    enters: [name],
    build: (h: H): H => ({
      ...witness(h),
      font,
      headingFont: font,
      code,
      nativeWeight: 300,
    }),
  })),
  {
    name: `real italic outlines`,
    enters: [`real-italic`],
    build: (h: H): H => ({
      ...witness(h),
      font: `literata`,
      headingFont: `literata`,
      code: `space-mono`,
      base: 160,
    }),
  },
  ...codeFontIds.map((font) => ({
    name: `font ` + font,
    enters: [`font ` + font],
    build: (h: H): H => ({ ...witness(h), font }),
  })),
  ...([400, 700] as const).flatMap((weight) =>
    ([`source-code-pro`, `space-mono`] as const).map((code) => ({
      name: `code ${code} ${weight}`,
      enters: [`code ` + code, `weight ` + weight],
      build: (h: H): H => ({ ...witness(h), code, weight }),
    }))
  ),
  {
    name: `deep update`,
    enters: [`deep`, `updates`],
    build: (h: H): H => ({ ...witness(h), deep: true, updates: true }),
  },
  ...([400, 700] as const).map((weight) => ({
    name: `paint Josefin ` + weight,
    enters: [`paint`],
    build: (h: H): H => ({
      ...witness(h),
      font: `josefin-sans`,
      weight,
      base: 160,
      paint: true,
    }),
  })),
]
constructed.push({
  name: `retained family history`,
  enters: [`font-history`],
  build: (h: H): H => ({
    ...witness(h),
    font: `fraunces`,
    previous: [`dm-serif-display`],
    paint: false,
  }),
})
constructed.push({
  name: `merged native code roots`,
  enters: [`merged-native-code-roots`],
  build: (h: H) => ({ ...witness(h), nativeWeight: 300, font: `josefin-sans` }),
})
constructed.push({
  name: `inverse native source roles`,
  enters: [`inverse-native-source-roles`],
  build: (h: H): H => ({
    ...witness(h),
    font: `josefin-sans`,
    headingFont: `literata`,
    headingWeight: 700,
    nativeWeight: 300,
  }),
})
constructed.push(
  ...([300, 400, 500, 700] as const).map((nativeWeight) => ({
    name: `native weight ` + nativeWeight,
    enters: [`native weight ` + nativeWeight],
    build: (h: H): H => ({
      ...witness(h),
      font: `josefin-sans`,
      headingFont: `josefin-sans`,
      nativeWeight,
    }),
  })),
  ...([`sup`, `sub`] as const).map((reduced) => ({
    name: `reduced ` + reduced,
    enters: [reduced],
    build: (h: H): H => ({ ...witness(h), depth: 3, reduced }),
  })),
  {
    name: `named context`,
    enters: [`context`],
    build: (h: H): H => ({
      ...witness(h),
      font: `josefin-sans`,
      context: true,
      updates: true,
    }),
  }
)
constructed.push({
  name: `unverified default source history`,
  enters: [`default-source-unverified`, `font-history`],
  build: (h: H): H => ({
    ...witness(h),
    weight: 700,
    previous: [`dm-serif-display`],
    code: h.code,
    context: h.context,
  }),
})
constructed.push(
  ...([`manrope`, `inter`] as const).map((font) => ({
    name: `small fractional paint ` + font,
    enters: [`small-painted`, `paint`, `updates`],
    build: (h: H): H => ({
      ...witness(h),
      font,
      code: h.code,
      base: 13.835937023162842,
      paint: true,
      updates: true,
    }),
  }))
)
const histories = {
  arbitrary,
  fixed: [
    {
      name: `missing default source recovery`,
      history: {
        font: `inter`,
        previous: [`dm-serif-display`],
        headingFont: `inter`,
        code: `source-code-pro`,
        weight: 700,
        headingWeight: 400,
        nativeWeight: 300,
        depth: 1,
        reduced: `sup`,
        context: false,
        base: 12,
        ratio: 1.2,
        leading: 0.9,
        block: 9,
        blockLeading: 0.9,
        deep: false,
        updates: false,
        paint: false,
        blockWidth: 96,
      } as H,
    },
    {
      name: `fractional Manrope raster`,
      history: {
        font: `manrope`,
        previous: [],
        headingFont: `inter`,
        code: `source-code-pro`,
        weight: 400,
        headingWeight: 400,
        nativeWeight: 300,
        depth: 1,
        reduced: `sup`,
        context: false,
        base: 13.835937023162842,
        ratio: 1.2,
        leading: 0.9,
        block: 9,
        blockLeading: 0.9,
        deep: false,
        updates: true,
        paint: true,
        blockWidth: 96,
      } as H,
    },
  ],
  runs: 25,
  fixedSeeds: [20261121],
  bases: 1,
  constructed,
  states: [
    ...codeFontIds.map((f) => `font ` + f),
    `code source-code-pro`,
    `code space-mono`,
    `weight 400`,
    `weight 700`,
    `deep`,
    `updates`,
    `paint`,
    `small-painted`,
    `font-history`,
    `native weight 300`,
    `native weight 400`,
    `native weight 500`,
    `native weight 700`,
    `sup`,
    `sub`,
    `context`,
    `real-italic`,
    `native-source-absent`,
    `native-code-absent`,
    `native-both-absent`,
    `default-source-unverified`,
    `merged-native-code-roots`,
    `inverse-native-source-roles`,
  ],
}
function phases(h: H) {
  return [
    ...h.previous.map((font) => ({ ...h, font, paint: false })),
    ...(h.updates ? [h.base, h.base + 0.5, h.base] : [h.base]).map((base) => ({
      ...h,
      base,
    })),
  ]
}
// Firefox 157's Q10 font-size rounding is independent browser behavior:
// mozilla-firefox/firefox@46118787421a, specified/font.rs#L1031-L1044. Firefox
// 159 snaps sizes below 1024px to app units instead (mozilla-firefox/firefox@
// 9a2dc53c369c, servo/components/style/values/specified/font.rs#L1002-L1005).
// Propagate its half-ULP, half-appUnit and f32 error at each actual semantic
// assignment, rather than allowing a blanket percentage of the final size.
const fontRoundError = (maximum: number) =>
  2 ** (Math.floor(Math.log2(maximum)) - 10) + 1 / 120 + maximum / 2 ** 24
// Availability is a premise for both the default and explicit native calls.
// A prior family in an A/B/A history can lack a requested exact bold face.
// The role's upright base face sets the em, so it is evidence too.
function evidence(font: string, code: string, weight: number, base = weight) {
  const missing = [
    ...(!anchor(font, weight) || !anchor(font, base) ? [`source`] : []),
    ...(!anchor(code, weight) ? [`code`] : []),
  ]
  return { status: missing.length ? `unverified` : `ready`, missing }
}
function model(history: H) {
  return phases(history).map((h) => {
    const nativeActual = h.nativeWeight === 400 ? h.weight : h.nativeWeight
    type Role = {
      font: string
      weight: number
      scale: number
      path: readonly string[]
      /** The role's upright base weight, whose face sets the em. */
      base: number
    }
    // Emphasis keeps the font designer's sizing: strong, em and a native
    // weight request render at the em of the role's upright base face, and
    // code matches the emphasized face's lowercase there. Decision by Kyle
    // Mathews (GitHub KyleAMathews), 2026-12-08.
    const role = (
      font = h.font,
      weight: number = h.weight,
      scale = 0,
      path: readonly string[] = [`code`],
      base: number = weight
    ): Role => ({ font, weight, scale, path, base })
    const roles: Record<string, Role> = {
      "semantic-body": role(),
      ...Object.fromEntries(
        ([`code`, `kbd`, `samp`, `native-code`] as const).flatMap((tag) =>
          ([`text`, `heading`] as const).flatMap((kind) =>
            ([`normal`, `italic`] as const).map((style) => [
              `radix-inline-root-${kind}-${tag}-${style}`,
              role(
                kind === `heading` ? h.headingFont : h.font,
                nativeActual,
                1,
                style === `italic` ? [`code`, `em`] : [`code`],
                kind === `heading` ? h.headingWeight : h.weight
              ),
            ])
          )
        )
      ),
      ...Object.fromEntries(
        ([`code`, `kbd`, `samp`, `native-code`] as const).flatMap((tag) =>
          ([`strong`, `em`] as const).map((emphasis) => [
            `radix-emphasis-root-${emphasis}-${tag}`,
            role(h.font, h.weight, 0, [emphasis, `code`]),
          ])
        )
      ),
      ...Object.fromEntries(
        ([`code`, `kbd`, `samp`, `native-code`] as const).flatMap((tag) =>
          ([`text`, `heading`] as const).flatMap((kind) =>
            ([`normal`, `italic`] as const).map((style) => [
              `radix-inline-inside-${kind}-${tag}-${style}`,
              role(
                kind === `heading` ? h.headingFont : h.font,
                nativeActual,
                1,
                style === `italic` ? [`code`, `em`] : [`code`],
                kind === `heading` ? h.headingWeight : h.weight
              ),
            ])
          )
        )
      ),
      // Native role requests supply the source before code substitutes its face.
      ...Object.fromEntries(
        ([`code`, `kbd`, `samp`] as const).flatMap((tag) =>
          ([`h1`, `caption`, `body1`] as const).flatMap((variant) =>
            ([`normal`, `italic`] as const).map((style) => [
              `mui-inline-inside-${variant}-${tag}-${style}`,
              role(
                variant === `h1` ? h.headingFont : h.font,
                variant === `h1` ? h.headingWeight : h.weight,
                variant === `h1` ? 1 : variant === `caption` ? -0.5 : 0,
                style === `italic` ? [`code`, `em`] : [`code`]
              ),
            ])
          )
        )
      ),
      nested: role(h.font, h.weight, 0, [`code`, `code`]),
      "strong-outside": role(h.font, h.weight, 0, [`strong`, `code`]),
      "strong-inside": role(h.font, h.weight, 0, [`code`, `strong`]),
      "italic-outside": role(h.font, h.weight, 0, [`em`, `code`]),
      "italic-inside": role(h.font, h.weight, 0, [`code`, `em`]),
      "bold-italic-outside": role(h.font, h.weight, 0, [
        `em`,
        `strong`,
        `code`,
      ]),
      "bold-italic-inside": role(h.font, h.weight, 0, [`code`, `strong`, `em`]),
      "semantic-heading": role(h.headingFont, h.headingWeight, 1),
      "radix-1": role(h.font, h.weight, -0.5),
      "radix-3": role(),
      "radix-7": role(h.font, h.weight, 1),
      "radix-heading": role(
        h.headingFont,
        nativeActual,
        1,
        [`code`],
        h.headingWeight
      ),
      "radix-weight": role(h.font, nativeActual, 0, [`code`], h.weight),
      "radix-parent-weight": role(h.font, nativeActual, 0, [`code`], h.weight),
      "radix-weight-size": role(h.font, nativeActual, 1, [`code`], h.weight),
      "radix-weight-reset": role(h.font, nativeActual, 0, [`code`], h.weight),
      "italic-radix": role(h.font, h.weight, 0, [`em`, `code`]),
      "italic-radix-inside": role(h.font, h.weight, 0, [`code`, `em`]),
      "italic-radix-inside-paragraph": role(h.font, h.weight, 0, [
        `code`,
        `em`,
      ]),
      "radix-reduced-weight": role(
        h.font,
        nativeActual,
        0,
        [`reduce`, `code`],
        h.weight
      ),
      "italic-radix-weight": role(
        h.font,
        nativeActual,
        0,
        [`em`, `code`],
        h.weight
      ),
      "italic-radix-weight-size": role(
        h.font,
        nativeActual,
        1,
        [`em`, `code`],
        h.weight
      ),
      "radix-solo-1": role(h.font, h.weight, -0.5, [`code`, `code`]),
      "radix-solo-7": role(h.font, h.weight, 1, [`code`, `code`]),
      ...Object.fromEntries(
        ([`h1`, `caption`, `body1`] as const).flatMap((variant) =>
          ([`em`, `strong`] as const).map((emphasis) => [
            `mui-native-${emphasis}-${variant}`,
            role(
              variant === `h1` ? h.headingFont : h.font,
              variant === `h1` ? h.headingWeight : h.weight,
              variant === `h1` ? 1 : variant === `caption` ? -0.5 : 0,
              emphasis === `em` ? [`code`, `em`] : [`code`]
            ),
          ])
        )
      ),
      "mui-reset": role(),
      "mui-strong": role(h.font, h.weight, 0, [`strong`, `code`]),
      "mui-caption": role(h.font, h.weight, -0.5),
      "mui-body1": role(),
      "mui-h1": role(h.headingFont, h.headingWeight, 1),
      "mui-standalone": role(h.headingFont, h.headingWeight, 1),
      reduced: role(h.font, h.weight, 0, [`reduce`, `code`]),
      "reduced-nested": role(h.font, h.weight, 0, [`code`, `reduce`, `code`]),
      "reduced-outside-nested": role(h.font, h.weight, 0, [
        `reduce`,
        `code`,
        `code`,
      ]),
      "reduced-strong": role(h.font, h.weight, 0, [`reduce`, `code`, `strong`]),
      ...(h.paint ? { "paint-code": role() } : {}),
      ...Object.fromEntries(
        [...codeOrders, ...nativeCodeOrders].map(({ id, steps }) => [
          id,
          role(h.font, h.weight, 0, steps),
        ])
      ),
    }
    const predictions = Object.fromEntries(
      Object.entries(roles).map(([id, r]) => {
        const start = h.base * h.ratio ** r.scale
        // The reference size is a snapped literal. Every later step multiplies,
        // so the shown chain is the raw chain times this factor.
        const literalFactor = literalSize(start) / start
        let size = start,
          error = 0,
          inCode = false,
          weight = r.weight,
          style: `normal` | `italic` = `normal`
        const baseFace = anchor(r.font, r.base, `normal`)
        const ratio = () => {
          const code = anchor(h.code, weight, style)
          if (!code) return 0.92
          const source = anchor(r.font, weight, style)
          // The emphasized source's lowercase at the base face's em.
          return source && baseFace
            ? (0.92 *
                appearancePhysical(1, baseFace) *
                (source.xHeight / source.unitsPerEm) *
                code.unitsPerEm) /
                code.xHeight
            : 0.92 * appearancePhysical(1, code)
        }
        const assign = (factor: number) => {
          error += fontRoundError((size + error) * factor) / factor
        }
        assign(1)
        for (const step of r.path) {
          if (step === `reduce`) {
            for (let n = 0; n < h.depth; n++) {
              size *= 0.75
              error *= 0.75
              assign(inCode ? ratio() : 1)
            }
          } else if (step === `code`) {
            inCode = true
            assign(ratio())
          } else {
            if (step === `native`) weight = nativeActual
            if (step === `strong`) weight = 700
            if (step === `em`) style = `italic`
            if (inCode) assign(ratio())
          }
        }
        // CSS font matching supplies 400 when the requested 300/500 code face is
        // unavailable. This predicts only unverified fallback geometry, not x fit.
        const face = anchor(h.code, weight, style) ?? anchor(h.code, 400, style)
        const physical = size * ratio()
        const shown = physical * literalFactor
        return [
          id,
          {
            physical,
            weight,
            style,
            // Native mui inline code is a literal of its own physical size;
            // radix code is a calc product of the snapped reference.
            advance:
              ((id.startsWith(`mui-`) ? literalSize(physical) : shown) *
                face.xAdvance) /
              face.unitsPerEm,
            rounding:
              (error * ratio() * face.xAdvance) / face.unitsPerEm + 1 / 60,
          },
        ]
      })
    )
    const blockFace = anchor(h.code, h.weight),
      blockPhysical = appearancePhysical(h.block, blockFace)
    return {
      expected: predictions,
      line: h.base * h.leading,
      headingLine: h.base * h.ratio * 1.1,
      blockLine: h.block * h.blockLeading,
      block: h.block,
      blocks: Object.fromEntries(
        [
          ...[
            `block`,
            `block-outside`,
            `mui-block`,
            `radix-code-pre`,
            `radix-block-outside`,
          ].map((id) => ({
            id,
            weight: h.weight,
            style: `normal` as const,
          })),
          {
            id: `mui-block-explicit`,
            weight: h.headingWeight,
            style: `normal` as const,
          },
          ...([`h1`, `caption`, `body1`] as const).flatMap((variant) =>
            [`code`, `plain`].map((mode) => ({
              id: `mui-block-native-${variant}-${mode}`,
              weight: variant === `h1` ? h.headingWeight : h.weight,
              style: `normal` as const,
            }))
          ),
          ...([`text`, `heading`] as const).flatMap((kind) =>
            [`code`, `plain`].map((mode) => ({
              id: `radix-block-native-${kind}-${mode}`,
              weight: kind === `heading` ? h.headingWeight : h.weight,
              style: `normal` as const,
            }))
          ),
          ...([`text`, `heading`] as const).flatMap((kind) =>
            [`code`, `plain`].flatMap((mode) =>
              ([`normal`, `italic`] as const).map((style) => ({
                id: `radix-block-weight-${kind}-${mode}-${style}`,
                weight: nativeActual,
                style,
              }))
            )
          ),
          ...([`text`, `heading`] as const).flatMap((kind) =>
            [`code`, `plain`].flatMap((mode) =>
              ([`normal`, `italic`] as const).map((style) => ({
                id: `radix-block-root-${kind}-${mode}-${style}`,
                weight: nativeActual,
                style,
              }))
            )
          ),
          ...([`strong`, `em`] as const).flatMap((emphasis) =>
            [`code`, `plain`].map((mode) => ({
              id: `radix-block-emphasis-root-${emphasis}-${mode}`,
              weight: emphasis === `strong` ? 700 : h.weight,
              style:
                emphasis === `em` ? (`italic` as const) : (`normal` as const),
            }))
          ),
          ...[`block`, `mui-block`, `radix-block`].flatMap((prefix) =>
            ([`strong`, `em`] as const).flatMap((emphasis) =>
              [`code`, `plain`].map((mode) => ({
                id: `${prefix}-${emphasis}-${mode}`,
                weight: emphasis === `strong` ? 700 : h.weight,
                style:
                  emphasis === `em` ? (`italic` as const) : (`normal` as const),
              }))
            )
          ),
        ].map(({ id, weight, style }) => {
          // The same CSS face matching as inline code: absent light/medium
          // resources render the loaded 400 face, while requested weight stays.
          const face =
            anchor(h.code, weight, style) ?? anchor(h.code, 400, style)
          return [
            id,
            {
              weight,
              style,
              advance: (blockPhysical * face.xAdvance) / face.unitsPerEm,
              rounding:
                (fontRoundError(blockPhysical) * face.xAdvance) /
                  face.unitsPerEm +
                1 / 60,
            },
          ]
        })
      ),
      blockRounding:
        (fontRoundError(blockPhysical) * blockFace.xAdvance) /
          blockFace.unitsPerEm +
        1 / 60,
      codeFont: h.code,
      sourceFont: h.font,
      nativeWeight: nativeActual,

      defaultEvidence: evidence(h.font, h.code, h.weight),
      nativeEvidence: Object.fromEntries(
        [
          [`body`, h.font],
          [`heading`, h.headingFont],
        ].map(([kind, font]) => [
          kind,
          evidence(
            font,
            h.code,
            nativeActual,
            kind === `heading` ? h.headingWeight : h.weight
          ),
        ])
      ),
      weight: h.weight,
      verifyPaint: h.paint && !!anchor(h.font, h.weight),
    }
  })
}
async function driver(h: H, observe: (k: string, v: unknown) => void) {
  let scenes: CodeScene[]
  const roles: {
    default: ReturnType<Typography[`codeRole`]>
    body: ReturnType<Typography[`codeRole`]>
    heading: ReturnType<Typography[`codeRole`]>
  }[] = []
  try {
    scenes = phases(h).map((h) => {
      const base = h.base
      const blockOptions = {
        codeBlockFontSize: `${h.block}px`,
        codeBlockLineHeight: h.blockLeading,
      }
      const dependencies = { fonts: codeAnchors }
      const t0 = new Typography(
        {
          baseFontSize: `${base}px`,
          baseLineHeight: h.leading,
          scaleRatio: h.ratio,
          bodyFontFamily: [h.font],
          headerFontFamily: [h.headingFont],
          codeFontFamily: [h.code],
          bodyWeight: h.weight,
          headerWeight: h.headingWeight,
          boldWeight: 700,
          profile: {
            above: h.deep ? 2.4 : 1.3,
            below: h.deep ? 0.7 : 0.3,
            bleed: 2,
          },
          ...blockOptions,
        } as TypographyOptions,
        dependencies
      )
      const t = h.context
        ? new Typography(
            { contexts: { selected: t0.options } },
            dependencies
          ).context(`selected`)
        : t0
      const nativeWeight = h.nativeWeight === 400 ? h.weight : h.nativeWeight
      roles.push({
        default: t.codeRole(),
        body: t.codeRole({ weight: nativeWeight }),
        heading: t.codeRole({ heading: true, weight: nativeWeight }),
      })
      const mui = createMuiThemeOptions(t)
      if (mui.status !== `ready`)
        throw new Error(`Unexpected unverified reference`)
      return {
        css: [
          t.toString({ scope: `.semantic` }),
          t.toString({ scope: `.radix`, adapter: `radix` }),
          t.toString({ scope: `.mui` }),
        ].join(`\n`),
        mui: prepareMuiCallback(mui.options),
        weight: h.weight,
        nativeWeight: h.nativeWeight,
        depth: h.depth,
        reduced: h.reduced,
        paint: h.paint,
        blockWidth: h.blockWidth,
      }
    })
  } catch (error) {
    observe(`rendered`, { error: String(error) })
    return
  }
  observe(`rendered`, { ...(await renderCode(scenes)), roles })
}
const reached = (h: H, trace: readonly Observation[]) => [
  ...(outcome(trace)?.results?.length &&
  outcome(trace)?.results?.every(
    (r) =>
      !!r.ink[`mui-inline-inside-h1-code-normal`] &&
      !!r.ink[`mui-inline-inside-caption-kbd-italic`] &&
      !!r.ink[`radix-inline-inside-heading-code-normal`]
  )
    ? [`inverse-native-source-roles`]
    : []),
  ...(outcome(trace)?.results?.every(
    (r) =>
      !!r.ink[`radix-block-root-text-code-normal`] &&
      !!r.ink[`radix-block-emphasis-root-em-code`] &&
      !!r.ink[`radix-inline-inside-text-code-normal`] &&
      !!r.ink[`radix-inline-root-text-code-normal`] &&
      !!r.ink[`radix-emphasis-root-strong-code`]
  )
    ? [`merged-native-code-roots`]
    : []),
  `font ` + h.font,
  `code ` + h.code,
  `weight ` + h.weight,
  ...(h.deep ? [`deep`] : []),
  ...(h.updates ? [`updates`] : []),
  ...(h.paint ? [`paint`] : []),
  ...(h.paint && h.base < 18 ? [`small-painted`] : []),
  ...(h.previous.length ? [`font-history`] : []),
  `native weight ` + h.nativeWeight,
  h.reduced,
  ...(h.context ? [`context`] : []),
  ...(phases(h).some((p) => !anchor(p.font, p.weight))
    ? [`default-source-unverified`]
    : []),
  ...(h.font === `literata` && h.code === `space-mono` ? [`real-italic`] : []),
  ...(!anchor(h.font, h.nativeWeight === 400 ? h.weight : h.nativeWeight) &&
  anchor(h.code, h.nativeWeight === 400 ? h.weight : h.nativeWeight)
    ? [`native-source-absent`]
    : []),
  ...(anchor(h.font, h.nativeWeight === 400 ? h.weight : h.nativeWeight) &&
  !anchor(h.code, h.nativeWeight === 400 ? h.weight : h.nativeWeight)
    ? [`native-code-absent`]
    : []),
  ...(!anchor(h.font, h.nativeWeight === 400 ? h.weight : h.nativeWeight) &&
  !anchor(h.code, h.nativeWeight === 400 ? h.weight : h.nativeWeight)
    ? [`native-both-absent`]
    : []),
]
type Outcome = {
  results?: CodeResult[]
  errors?: string[]
  error?: string
  roles?: {
    default: ReturnType<Typography[`codeRole`]>
    body: { status: string; missing?: readonly string[] }
    heading: { status: string; missing?: readonly string[] }
  }[]
}
const outcome = (trace: readonly Observation[]) =>
  trace.find((o) => o.checkpoint === `rendered`)?.value as Outcome | undefined
const common = {
  histories,
  model,
  driver,
  reached,
}
const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: automatic inline code uses actual lowercase matching followed by a 0.92 role scale; native requests precede substitution; blocks have separate controls and authored line height stays fixed; block size and line height override nested managed native text roles while explicit weight and slant remain available. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font designer's sizing; emphasis inherits the surrounding size, and only each role's base face is normalized.`
function usable(trace: readonly Observation[], count: number) {
  const o = outcome(trace)
  return o && !o.error && !o.errors?.length && o.results?.length === count
    ? o.results
    : undefined
}
// Chromium/WebKit retain subpixel geometry here. Firefox157 quantizes font
// sizes at every assignment; the independent model propagates those errors.
const geckoRounding =
  (process.env.CODE_BROWSER ?? process.env.ORACLE_BROWSER) === `firefox`
const closeAdvance = (a: number, b: number, allowance: number) =>
  Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= allowance
oracleProperty({
  ...common,
  owns: [
    `src/typography/stylesheet.ts#renderScalarStylesheet`,
    `src/typography/stylesheet.ts#renderStylesheetSnapshots`,
    `src/typography/typography.ts#Typography.context`,
    `src/typography/typography.ts#Typography.toJSON`,
    `src/typography/mui.ts#createMuiThemeOptions`,
    `src/typography/prose-styles.ts#createProseStyles`,
    `src/typography/code-styles.ts#createCodeStyles`,
    `src/typography/code-styles.ts#codeSourceStyle`,
    `src/typography/code-styles.ts#codeSubRatios`,
    `src/typography/stylesheet-groups.ts#serializeStylesheetRules`,
  ],
  id: `code-lowercase`,
  law: {
    statement: `For every measured source role, inline code has 92% of actual source lowercase x height without repeated nesting adjustment, across native source requests, emphasis and updates.`,
    authority,
    limits: `Loaded normal/bold plus real italic and 300/500 in a five-family subset; other italics synthetic; bounded native sizes, Firefox stage-wise rounding and 1px painted-height rounding (2px on Linux); no loading-stability or equal-width claim.`,
  },
  check: (_h, trace, m) => {
    const rs = usable(trace, m.length)
    const fail = (message: string) =>
      violation(`rendered`, message, `lowercase matching`)
    if (!rs)
      return fail(`code did not render: ` + JSON.stringify(outcome(trace)))
    for (const [i, r] of rs.entries()) {
      const roles = outcome(trace)?.roles?.[i]
      // The public no-argument call selects the body source. CSS compilation
      // also passes explicit role flags, so its output alone cannot check this.
      const defaultRole = roles?.default
      const defaultMissing =
        defaultRole?.status === `unverified` ? defaultRole.missing : []
      if (
        !defaultRole ||
        defaultRole.status !== m[i].defaultEvidence.status ||
        !Array.isArray(defaultMissing) ||
        JSON.stringify([...defaultMissing].sort()) !==
          JSON.stringify([...m[i].defaultEvidence.missing].sort()) ||
        defaultRole.physicalFontSize === null ||
        !Number.isFinite(defaultRole.physicalFontSize) ||
        Math.abs(
          defaultRole.physicalFontSize - m[i].expected[`semantic-body`].physical
        ) > 1e-8 ||
        (defaultRole.status === `ready` &&
          (defaultRole.source?.family !== m[i].sourceFont ||
            defaultRole.source.weight !== m[i].weight ||
            defaultRole.source.style !== `normal`))
      )
        return fail(
          `default code role is not the body: ` + JSON.stringify(defaultRole)
        )
      for (const kind of [`body`, `heading`] as const) {
        const a = roles?.[kind],
          e = m[i].nativeEvidence[kind]
        if (
          !a ||
          a.status !== e.status ||
          JSON.stringify([...(a.missing ?? [])].sort()) !==
            JSON.stringify([...e.missing].sort())
        )
          return fail(
            `native face readiness differs: ` + JSON.stringify({ kind, a, e })
          )
      }
      if (r.sourceWeight !== m[i].nativeWeight)
        return fail(`native heading weight reset failed: ` + r.sourceWeight)
      for (const [id, expected] of Object.entries(m[i].expected)) {
        const a = r.ink[id]
        if (
          !a ||
          !closeAdvance(
            a.advance,
            expected.advance,
            geckoRounding ? expected.rounding : 0.025
          ) ||
          !a.family.includes(m[i].codeFont) ||
          a.weight !== expected.weight ||
          a.style !== expected.style
        )
          return fail(
            `wrong code role ${id}: ` + JSON.stringify({ a, expected })
          )
      }
      if (
        m[i].verifyPaint &&
        (!r.paint ||
          !Number.isFinite(r.paint.code) ||
          !Number.isFinite(r.paint.source) ||
          r.paint.code <= 0 ||
          r.paint.source <= 0 ||
          !Number.isFinite(r.paint.target) ||
          r.paint.target <= 0 ||
          Math.abs(r.paint.code - r.paint.target) > paintedHeightTolerance())
      )
        return fail(`painted lowercase differs: ` + JSON.stringify(r.paint))
    }
    return pass
  },
  calibrations: [
    {
      name: `default source evidence absent`,
      law: `lowercase matching`,
      history: { constructed: `font inter` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as Outcome),
            roles: (o.value as Outcome).roles!.map((r) => ({
              ...r,
              default: { ...r.default, source: undefined },
            })),
          },
        })),
    },
    {
      name: `unverified default missing evidence absent`,
      law: `lowercase matching`,
      history: { constructed: `unverified default source history` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as Outcome),
            roles: (o.value as Outcome).roles!.map((r) => ({
              ...r,
              default:
                r.default.status === `unverified`
                  ? { ...r.default, missing: undefined }
                  : r.default,
            })),
          },
        })),
    },
    {
      name: `full-height raster target`,
      law: `lowercase matching`,
      history: { constructed: `paint Josefin 400` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as Outcome),
            results: (o.value as Outcome).results!.map((r) => ({
              ...r,
              paint: { ...r.paint!, target: r.paint!.source },
            })),
          },
        })),
    },
    {
      name: `nested code advance corrupted`,
      law: `lowercase matching`,
      history: { constructed: `font inter` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as Outcome),
            results: (o.value as Outcome).results!.map((r) => ({
              ...r,
              ink: { ...r.ink, nested: { ...r.ink.nested, advance: 1 } },
            })),
          },
        })),
    },
    ...([`absent`, `nonfinite-source`, `nonfinite-target`] as const).map(
      (fault) => ({
        name: `paint evidence ${fault}`,
        law: `lowercase matching`,
        history: { constructed: `paint Josefin 400` },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((o) => ({
            ...o,
            value: {
              ...(o.value as Outcome),
              results: (o.value as Outcome).results!.map((r) => ({
                ...r,
                paint:
                  fault === `absent`
                    ? undefined
                    : {
                        ...r.paint!,
                        [fault === `nonfinite-source` ? `source` : `target`]:
                          NaN,
                      },
              })),
            },
          })),
      })
    ),
    {
      name: `reported x height paint`,
      law: `lowercase matching`,
      history: { constructed: `paint Josefin 400` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as Outcome),
            results: (o.value as Outcome).results!.map((r) => ({
              ...r,
              paint: { ...r.paint!, code: 58 },
            })),
          },
        })),
    },
  ],
})
oracleProperty({
  ...common,
  owns: [
    `src/typography/typography.ts#Typography.toJSON`,
    `src/typography/mui.ts#createMuiThemeOptions`,
    `src/typography/prose-styles.ts#createProseStyles`,
  ],
  id: `code-inline-leading`,
  // A generated run takes 33-89s on a loaded 8-vCPU Linux host and has
  // reached the default 120s budget (2 of 19 recorded runs).
  timeout: 300000,
  law: {
    statement: `For every inline-code substitution, authored surrounding line height is preserved.`,
    authority,
    limits: `Explicit two-line semantic paragraphs, .12px baseline rounding; does not promise collision-free glyphs.`,
  },
  check: (_h, trace, m) => {
    const rs = usable(trace, m.length)
    if (!rs)
      return violation(`rendered`, `missing rendered lines`, `inline leading`)
    for (const [i, r] of rs.entries())
      for (const id of [
        `plain`,
        `mixed`,
        `em-code`,
        `strong-code`,
        `radix-mixed-em`,
      ]) {
        const a = r.lines[id]
        if (a?.length !== 2 || Math.abs(a[1] - a[0] - m[i].line) > 0.12)
          return violation(
            `rendered`,
            `line height changed: ` +
              JSON.stringify({ id, a, line: m[i].line }),
            `inline leading`
          )
      }
    for (const [i, r] of rs.entries())
      for (const [id, scale] of [
        [`radix-solo-1`, -0.5],
        [`radix-solo-7`, 1],
      ] as const) {
        const a = r.lines[id],
          expected = m[i].line * _h.ratio ** scale
        if (
          a?.length !== 2 ||
          !Number.isFinite(a[1] - a[0]) ||
          Math.abs(a[1] - a[0] - expected) > 0.12
        )
          return violation(
            `rendered`,
            `standalone Radix leading differs`,
            `inline leading`
          )
      }
    for (const [i, r] of rs.entries()) {
      const a = r.lines[`mui-standalone`]
      if (a?.length !== 2 || Math.abs(a[1] - a[0] - m[i].headingLine) > 0.12)
        return violation(
          `rendered`,
          `standalone MUI leading collapsed`,
          `inline leading`
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `inline code expands leading`,
      law: `inline leading`,
      history: { constructed: `deep update` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as Outcome),
            results: (o.value as Outcome).results!.map((r) => ({
              ...r,
              lines: { ...r.lines, mixed: [0, 1000] },
            })),
          },
        })),
    },
  ],
})
oracleProperty({
  ...common,
  owns: [
    `src/typography/font-normalization.ts#fontNormalizationRules`,
    `src/typography/typography.ts#Typography.toJSON`,
    `src/typography/mui.ts#createMuiThemeOptions`,
    `src/typography/prose-styles.ts#createProseStyles`,
  ],
  id: `code-block-controls`,
  // Generated and determinism tests take about 2 minutes on a loaded
  // 8-vCPU Linux host; the default 120s budget is too tight there.
  timeout: 300000,
  law: {
    statement: `For every code block, authored block reference size and line height override nested managed native text roles and survive code wrappers and updates; explicit weight and slant remain available.`,
    authority,
    limits: `Bounded semantic, Radix and MUI pre/code roles; managed native sizes, not arbitrary CSS overrides.`,
  },
  check: (_h, trace, m) => {
    const rs = usable(trace, m.length)
    if (!rs)
      return violation(`rendered`, `missing code block`, `block controls`)
    for (const [i, r] of rs.entries())
      for (const [id, expected] of Object.entries(m[i].blocks)) {
        const a = r.ink[id],
          lines = r.lines[id],
          e = m[i]
        if (
          !a ||
          !closeAdvance(
            a.advance,
            expected.advance,
            geckoRounding ? expected.rounding : 0.025
          ) ||
          !a.family.includes(e.codeFont) ||
          a.weight !== expected.weight ||
          a.style !== expected.style ||
          lines?.length !== 2 ||
          !Number.isFinite(lines[1] - lines[0]) ||
          Math.abs(lines[1] - lines[0] - e.blockLine) > 0.12
        )
          return violation(
            `rendered`,
            `block role differs: ` + JSON.stringify({ id, a, lines, expected }),
            `block controls`
          )
      }
    return pass
  },
  calibrations: [
    {
      name: `block code advance corrupted`,
      law: `block controls`,
      history: { constructed: `font inter` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as Outcome),
            results: (o.value as Outcome).results!.map((r) => ({
              ...r,
              ink: { ...r.ink, block: { ...r.ink.block, advance: 1 } },
            })),
          },
        })),
    },
  ],
})

// Scrolling has its own histories: code face, viewport endpoints and updates
// affect this promise; the paragraph font inventory is not its reach target.
oracleProperty({
  ...common,
  id: `code-block-scrolling`,
  // Generated and determinism tests near two minutes under load.
  timeout: 300000,
  owns: [`src/typography/code-styles.ts#createCodeStyles`],
  law: {
    statement: `For every bounded-width code block, long lines preserve authored newlines and remain horizontally scrollable within the available width without implicit wrapping.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-21: keep long code lines unwrapped with horizontal scrolling.`,
    limits: `Horizontal Latin lines in semantic pre, Radix Text as pre and MUI pre; widths96..480px, two loaded code fonts. No arbitrary whitespace/overflow overrides.`,
  },
  histories: {
    ...histories,
    states: [`narrow`, `wide`, `source-code-pro`, `space-mono`, `updates`],
    constructed: ([`source-code-pro`, `space-mono`] as const).flatMap((code) =>
      [96, 480].map((blockWidth) => ({
        name: `scroll ${code} ${blockWidth}`,
        enters: [code, blockWidth === 96 ? `narrow` : `wide`, `updates`],
        build: (h: H): H => ({
          ...witness(h),
          code,
          blockWidth,
          updates: true,
        }),
      }))
    ),
  },
  reached: (h) => [
    h.code,
    ...(h.blockWidth === 96 ? [`narrow`] : []),
    ...(h.blockWidth === 480 ? [`wide`] : []),
    ...(h.updates ? [`updates`] : []),
  ],
  check: (h, trace, m) => {
    const rs = usable(trace, m.length)
    const fail = (message: string) =>
      violation(`rendered`, message, `block scrolling`)
    if (!rs) return fail(`missing scrollable code blocks`)
    for (const [i, r] of rs.entries())
      for (const host of [`semantic`, `radix`, `radix-code`, `mui`]) {
        const a = r.overflow[host]
        if (
          !a ||
          a.width > h.blockWidth + 0.1 ||
          a.client <= 0 ||
          a.scroll <= a.client ||
          a.offset <= 0 ||
          ![`auto`, `scroll`].includes(a.overflow) ||
          a.fragments !== 1 ||
          a.lines.length !== 2 ||
          Math.abs(a.lines[1] - a.lines[0] - m[i].blockLine) > 0.12
        )
          return fail(
            `long code line escaped or wrapped: ` +
              JSON.stringify({
                host,
                a,
                width: h.blockWidth,
                line: m[i].blockLine,
              })
          )
      }
    return pass
  },
  calibrations: [
    {
      name: `long line cannot scroll`,
      law: `block scrolling`,
      history: { constructed: `scroll source-code-pro 96` },
      corrupt: (trace) =>
        trace.map((o) => ({
          ...o,
          value: {
            ...(o.value as Outcome),
            results: (o.value as Outcome).results!.map((r) => ({
              ...r,
              overflow: {
                ...r.overflow,
                semantic: { ...r.overflow.semantic, offset: 0 },
              },
            })),
          },
        })),
    },
  ],
})
