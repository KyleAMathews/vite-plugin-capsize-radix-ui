/**
 * This oracle owns prepared input-family assembly and its handoff to Typography
 * at returned build results, selected contexts and emitted stylesheets.
 * Original typography and known exact faces remain authoritative.
 *
 * ```ts
 * prepareNativeInputFamily([regular, bold], anchors)
 * // → one unscaled input family retaining both exact source identities
 * new Typography(options, { fonts: anchors, inputSources: [prepared] })
 * // → input-only family selection; ordinary size, leading and spacing survive
 * // → missing or conflicting faces stay unverified with CSS-only use retained
 * ```
 * Registering only regular can make a bold input choose a nearby prepared face
 * instead of its original bold source. Family completeness is therefore checked
 * against real measured faces before binding; synthetic anchors do not invent
 * an asset. For every supported complete family, assembly preserves each source
 * identity and measurement with one CSS family and no added glyph scaling;
 * for every incomplete or conflicting premise, no partial binding is certified.
 * For every theme using prepared metadata, only native text-input selection
 * changes; ordinary text geometry and named-context metadata remain intact.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: the four adopted
 * protected-input source, geometry, confinement and missing-evidence laws.
 *
 * The model reads requested identities, anchors and fault mode. The driver calls
 * the public build entry and Typography, records order reversal, parsed faces,
 * status and ordinary typography. A preservation relation compares ordinary
 * style output after removing the input-family selection channel. Source-byte
 * preservation and browser paint/editing belong to their separate oracles.
 * Initial assembly supports one static resource per weight/style; duplicate
 * subset resources remain visibly unsupported. Declared italic metadata here
 * uses fixture outlines and does not certify real italic native paint.
 */
import fc from "fast-check"
import { afterAll } from "vitest"
import {
  receiveInputFamilyCSS,
  closeInputFamilyReceiver,
} from "./native-input-family-receiver"
afterAll(closeInputFamilyReceiver)
import postcss from "postcss"
import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import { isDeepStrictEqual } from "node:util"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import * as build from "../src/typography/font-source-build"
import { Typography } from "../src/typography/typography"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import type { NativeInputFamily } from "../src/typography/native-input-family"
import type { CodeFontAnchor } from "../src/typography/code-roles"
import type { FontSourceAsset } from "../src/typography/font-source-build"

const modes = [
  `complete`,
  `missing-bytes`,
  `wrong-anchor`,
  `duplicate`,
  `mixed`,
  `partial`,
  `conflicting`,
  `none`,
  `empty`,
  `no-context`,
] as const
const arbitrary = fc.record({
  family: fc.constantFrom(`josefin-sans`, `epilogue`),
  mode: fc.constantFrom(...modes),
  base: fc.double({ min: 12, max: 22, noNaN: true, noDefaultInfinity: true }),
  leading: fc.constantFrom(1.1, 1.45, 1.9),
  italic: fc.boolean(),
  headingDifferent: fc.boolean(),
  contextSwitch: fc.boolean(),
  catalogue: fc.constantFrom(
    `single` as const,
    `both` as const,
    `duplicate` as const
  ),
})
type H = {
  family: string
  mode: (typeof modes)[number]
  base: number
  leading: number
  italic: boolean
  headingDifferent: boolean
  contextSwitch: boolean
  catalogue: `single` | `both` | `duplicate`
}
type Face = {
  resource: string
  provenance: Record<string, unknown>
  measurement: CodeFontAnchor
}
type Family = {
  status: string
  family?: string
  sourceFamily?: string
  css: string
  faces?: Face[]
  reason?: string
  requested?: unknown[]
}
const require = createRequire(import.meta.url)
type CssValue = {
  type: string
  value?: string
  name?: string
  children?: CssValue[]
}
const cssTree = createRequire(require.resolve(`stylelint`))(`css-tree`) as {
  parse(value: string, options: { context: string }): unknown
  toPlainObject(value: unknown): {
    children: CssValue[]
  }
  ident: { decode(value: string): string }
  lexer: {
    matchAtruleDescriptor(
      rule: string,
      property: string,
      value: string
    ): { matched: unknown }
  }
}
function cssToken(value: string) {
  const token = cssTree.toPlainObject(
    cssTree.parse(value, { context: `value` })
  ).children[0]
  return token.type === `Identifier`
    ? cssTree.ident.decode(token.name!)
    : token.value!
}
function cssRanges(value: string | undefined) {
  return value?.split(`,`).map((part) => {
    const match = /^\s*U\+([0-9a-f]+)(?:-([0-9a-f]+))?\s*$/i.exec(part)
    return match
      ? [parseInt(match[1], 16), parseInt(match[2] ?? match[1], 16)]
      : null
  })
}
const sources = codeFontSources()
function request(h: H) {
  const anchors = codeAnchors
    .filter(
      (a) =>
        a.family === h.family &&
        [400, 700].includes(a.weight) &&
        a.style === `normal`
    )
    .map((a) => ({ ...a }))
  let assets: FontSourceAsset[] = anchors.map((a) => ({
    family: a.family,
    weight: a.weight,
    style: a.style,
    instance: `static`,
    resource: a.resource,
    bytes: Buffer.from(
      sources.find(
        (s) =>
          s.family === a.family && s.weight === a.weight && s.style === a.style
      )!.base64,
      `base64`
    ),
    descriptors: { display: `swap`, unicodeRanges: [{ start: 32, end: 255 }] },
  }))
  if (h.italic) {
    anchors.push(...anchors.map((a) => ({ ...a, style: `italic` as const })))
    assets.push(...assets.map((a) => ({ ...a, style: `italic` as const })))
  }
  const fonts = anchors.map((a) => ({ ...a }))
  if (h.mode === `missing-bytes`) assets[0] = { ...assets[0], bytes: undefined }
  if (h.mode === `wrong-anchor`)
    anchors[0] = { ...anchors[0], resource: `sha256:missing` }
  if (h.mode === `duplicate`) assets.push({ ...assets[0] })
  if (h.mode === `mixed`) assets[0] = { ...assets[0], family: `other` }
  if (h.mode === `partial`) assets = assets.filter((a) => a.weight !== 700)
  if (h.mode === `conflicting`)
    fonts[0] = { ...fonts[0], resource: `sha256:different` }
  fonts.push(
    ...codeAnchors
      .filter(
        (a) =>
          a.family !== h.family &&
          [`josefin-sans`, `epilogue`].includes(a.family) &&
          [400, 700].includes(a.weight) &&
          a.style === `normal`
      )
      .map((a) => ({ ...a }))
  )
  if (h.mode === `empty`) assets = []
  if (h.mode === `no-context`) fonts.length = 0
  return { assets, anchors, fonts }
}
const identity = (asset: FontSourceAsset) => ({
  family: asset.family,
  weight: asset.weight,
  style: asset.style,
  resource: asset.resource,
  instance: asset.instance,
})
const sort = (values: unknown[]) => values.map((v) => JSON.stringify(v)).sort()
const withoutChannel = (style: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(style).filter(([key]) => key !== `--type-input-family`)
  )
type Reading = {
  result?: Family
  other?: Family
  reversed?: Family
  statuses?: Typography[`inputSourceStatus`]
  contexts?: Typography[`inputSourceStatus`]
  plainStatuses?: Typography[`inputSourceStatus`]
  immutable?: boolean
  ordinary?: boolean
  available: boolean
  error?: string
  faces?: {
    family: string
    weight: number
    style: string
    resource: string
    scale?: string
    display?: string
    ranges?: string
    descriptors: string[]
    topLevel: boolean
    params: string
    important: boolean
    format: string | undefined
    values: Record<string, string>
  }[]
  emittedFaces?: { topLevel: boolean }[]
  received?: Awaited<ReturnType<typeof receiveInputFamilyCSS>>
  contextReceived?: Awaited<ReturnType<typeof receiveInputFamilyCSS>>
  faceCount?: number
}
for (const law of [`family assembly`, `input binding`] as const)
  oracleProperty({
    id: `native-input-${law.replace(/ /g, `-`)}`,
    owns: [
      `src/typography/native-input-family-build.ts`,
      `src/typography/native-input-family.ts`,
      `src/typography/typography.ts`,
    ],
    law: {
      statement:
        law === `family assembly`
          ? `For every supported supplied static family, returned assembly retains every exact source identity and measurement under one unscaled CSS family; incomplete or ambiguous assembly is visibly unverified without mutating inputs.`
          : `For every prepared family matching all known real context faces, Typography confines selection to native text inputs while preserving ordinary geometry and context metadata; absent or conflicting evidence remains unverified.`,
      authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: four protected-input asset laws.`,
      limits: `Static one-resource-per-weight/style assembly and emitted CSS handoff. Browser paint, native matching and scope receiving are checked separately; this is not all-font certification.`,
    },
    histories: {
      arbitrary,
      runs: 15,
      fixedSeeds: [20261123],
      bases: 1,
      states: [
        ...modes,
        `italic`,
        `different headings`,
        `context family switch`,
        `same family context`,
        `both ready catalogue`,
        `duplicate ready catalogue`,
      ],
      constructed: [
        {
          name: `both ready catalogue`,
          enters: [`both ready catalogue`, `complete`],
          build: (h: H): H => ({
            ...h,
            mode: `complete`,
            catalogue: `both`,
            headingDifferent: true,
            contextSwitch: true,
          }),
        },
        {
          name: `duplicate ready catalogue`,
          enters: [`duplicate ready catalogue`, `complete`],
          build: (h: H): H => ({
            ...h,
            mode: `complete`,
            catalogue: `duplicate`,
          }),
        },
        ...modes.map((mode) => ({
          name: mode,
          enters: [mode],
          build: (h: H): H => ({ ...h, mode }),
        })),
        {
          name: `same family context`,
          enters: [`same family context`, `complete`],
          build: (h: H): H => ({
            ...h,
            mode: `complete`,
            headingDifferent: false,
            contextSwitch: false,
            catalogue: `single`,
          }),
        },
        {
          name: `different headings`,
          enters: [`different headings`, `complete`],
          build: (h: H): H => ({
            ...h,
            mode: `complete`,
            headingDifferent: true,
          }),
        },
        {
          name: `context family switch`,
          enters: [`context family switch`, `complete`],
          build: (h: H): H => ({ ...h, mode: `complete`, contextSwitch: true }),
        },
        {
          name: `italic family`,
          enters: [`italic`, `complete`],
          build: (h: H): H => ({ ...h, mode: `complete`, italic: true }),
        },
      ],
    },
    model: (h: H) => {
      const p = request(h)
      const catalogue =
        h.mode === `none`
          ? []
          : h.catalogue === `both`
            ? [0, 1]
            : h.catalogue === `duplicate`
              ? [0, 0]
              : [0]
      const present = (id: number) =>
        catalogue.filter((value) => value === id).length === 1
      const bindings = [
        h.mode === `complete` && present(0),
        h.mode !== `no-context` && present(1),
      ]
      const heading = h.headingDifferent ? 1 : 0
      return {
        ready: [
          `complete`,
          `partial`,
          `conflicting`,
          `none`,
          `no-context`,
        ].includes(h.mode),
        bound: bindings[0],
        headingBound: bindings[heading],
        contextBound: bindings[h.contextSwitch ? 1 : 0],
        contextHeadingBound: bindings[h.contextSwitch ? 1 : heading],
        headingIndex: heading,
        contextIndex: h.contextSwitch ? 1 : 0,
        contextHeadingIndex: h.contextSwitch ? 1 : heading,
        faceCount:
          (bindings[0] ? p.assets.length : 0) +
          (heading === 1 && bindings[1] ? 2 : 0),
        requested: p.assets.map(identity),
        anchors: p.assets.map(
          (a) =>
            p.anchors.find(
              (f) => f.resource === a.resource && f.style === a.style
            )!
        ),
      }
    },
    reached: (h: H) => [
      h.mode,
      ...(h.catalogue === `both`
        ? [`both ready catalogue`]
        : h.catalogue === `duplicate`
          ? [`duplicate ready catalogue`]
          : []),
      ...(h.italic ? [`italic`] : []),
      ...(h.headingDifferent ? [`different headings`] : []),
      ...(h.contextSwitch
        ? [`context family switch`]
        : [`same family context`]),
    ],
    driver: async (h: H, observe) => {
      const p = request(h)
      const snapshot = () => ({
        ...p,
        assets: p.assets.map((a) => ({
          ...a,
          bytes: a.bytes ? Array.from(a.bytes) : undefined,
        })),
      })
      const before = structuredClone(snapshot())
      const prepare = Reflect.get(
        build,
        `prepareNativeInputFamily`
      ) as unknown as
        | undefined
        | ((a: FontSourceAsset[], e: CodeFontAnchor[]) => Promise<Family>)
      const o: Reading = { available: typeof prepare === `function` }
      try {
        if (prepare) {
          o.result = await prepare(p.assets, p.anchors)
          o.reversed = await prepare([...p.assets].reverse(), p.anchors)
          const other =
            h.family === `josefin-sans` ? `epilogue` : `josefin-sans`
          if (h.catalogue === `both`) {
            const aux = request({
              ...h,
              family: other,
              mode: `complete`,
              italic: false,
            })
            o.other = await prepare(aux.assets, aux.anchors)
          }
          const catalogue =
            h.mode === `none`
              ? []
              : h.catalogue === `both`
                ? [o.result, o.other!]
                : h.catalogue === `duplicate`
                  ? [o.result, o.result]
                  : [o.result]
          const config = {
            baseFontSize: `${h.base}px` as `${number}px`,
            baseLineHeight: h.leading,
            bodyFontFamily: [h.family],
            headerFontFamily: [h.headingDifferent ? other : h.family],
            contexts: {
              article: {
                baseFontSize: `${h.base + 2}px` as `${number}px`,
                ...(h.contextSwitch
                  ? { bodyFontFamily: [other], headerFontFamily: [other] }
                  : {}),
              },
            },
          }
          const context = {
            fonts: p.fonts,
            inputSources: catalogue as unknown as readonly NativeInputFamily[],
          }
          const theme = new Typography(config, context),
            plain = new Typography(config, { fonts: p.fonts })
          o.statuses = Reflect.get(theme, `inputSourceStatus`)
          o.contexts = Reflect.get(
            theme.context(`article`),
            `inputSourceStatus`
          )
          o.plainStatuses = Reflect.get(plain, `inputSourceStatus`)
          o.ordinary =
            isDeepStrictEqual(
              withoutChannel(theme.fontStyle()),
              withoutChannel(plain.fontStyle())
            ) &&
            isDeepStrictEqual(theme.tokens, plain.tokens) &&
            theme.rhythm() === plain.rhythm() &&
            isDeepStrictEqual(
              theme.codeRole({ fontSize: h.base }),
              plain.codeRole({ fontSize: h.base })
            )
          o.faces = []
          postcss.parse(o.result.css).walkAtRules(`font-face`, (rule) => {
            const d = Object.fromEntries(
              rule
                .nodes!.filter((n) => n.type === `decl`)
                .map((n) => [n.prop, n.value])
            )
            const data = cssToken(d.src).split(`;base64,`)[1]
            o.faces!.push({
              family: cssToken(d[`font-family`]),
              weight: Number(d[`font-weight`]),
              style: d[`font-style`],
              resource: `sha256:${createHash(`sha256`)
                .update(Buffer.from(data ?? ``, `base64`))
                .digest(`hex`)}`,
              scale: d[`size-adjust`],
              display: d[`font-display`],
              ranges: d[`unicode-range`],
              descriptors: Object.keys(d).sort(),
              topLevel: rule.parent?.type === `root`,
              params: rule.params,
              important: rule.nodes!.some(
                (n) => n.type === `decl` && n.important
              ),
              format: (() => {
                const f = cssTree
                  .toPlainObject(cssTree.parse(d.src, { context: `value` }))
                  .children.find(
                    (n) => n.type === `Function` && n.name === `format`
                  )?.children?.[0]
                return f?.value ?? f?.name
              })(),
              values: d,
            })
          })
          o.emittedFaces = []
          postcss.parse(theme.toString()).walkAtRules(`font-face`, (rule) => {
            o.emittedFaces!.push({ topLevel: rule.parent?.type === `root` })
          })
          o.faceCount = o.emittedFaces.length
          if (law === `input binding`) {
            const originalFaces = sources
              .filter(
                (f) =>
                  [`josefin-sans`, `epilogue`].includes(f.family) &&
                  [400, 700].includes(f.weight)
              )
              .map(
                (f) =>
                  `@font-face {font-family:${JSON.stringify(f.family)};font-weight:${f.weight};font-style:${f.style};src:url("data:font/woff2;base64,${f.base64}") format("woff2");}`
              )
              .join(`\n`)
            const nested = new Typography({
              bodyFontFamily: [`serif`],
            }).toString({ scope: `.inner` })
            o.received = await receiveInputFamilyCSS(
              plain.toString(),
              theme.toString(),
              originalFaces,
              nested
            )
            o.contextReceived = await receiveInputFamilyCSS(
              plain.context(`article`).toString(),
              theme.context(`article`).toString(),
              originalFaces,
              nested
            )
          }
        }
      } catch (error) {
        o.error = String(error)
      }
      o.immutable = isDeepStrictEqual(before, snapshot())
      observe(`handoff`, o)
    },
    check: (h, trace, m) => {
      const o = trace[0].value as Reading,
        r = o.result
      const fail = (message: string) => violation(`handoff`, message, law)
      if (o.error || !o.available || !r)
        return fail(o.error ?? `family preparer unavailable`)
      if (!o.immutable) return fail(`source inputs mutated`)
      if (law === `family assembly`) {
        if ((r.status === `ready`) !== m.ready)
          return fail(`assembly evidence differs`)
        if (!m.ready)
          return r.css === `` &&
            !!r.reason &&
            isDeepStrictEqual(sort(r.requested ?? []), sort(m.requested))
            ? pass
            : fail(`unverified assembly emitted partial CSS`)
        if (
          !r.family ||
          r.family.toLowerCase() === h.family ||
          !r.faces ||
          !o.faces ||
          r.faces.length !== m.requested.length ||
          o.faces.length !== m.requested.length
        )
          return fail(`missing isolated family faces`)
        if (!isDeepStrictEqual(r, o.reversed))
          return fail(`source order changed assembly`)
        if (
          !isDeepStrictEqual(
            sort(r.faces.map((f) => f.provenance)),
            sort(m.requested)
          )
        )
          return fail(`original identity lost`)
        if (
          !isDeepStrictEqual(
            sort(r.faces.map((f) => f.measurement)),
            sort(m.anchors)
          )
        )
          return fail(`original measurement lost`)
        for (const f of r.faces) {
          const rule = o.faces.find(
            (d) =>
              d.weight === f.measurement.weight &&
              d.style === f.measurement.style
          )
          if (
            !rule ||
            rule.family !== r.family ||
            rule.resource !== f.resource ||
            rule.scale !== undefined ||
            rule.display !== `swap` ||
            !isDeepStrictEqual(cssRanges(rule.ranges), [[32, 255]]) ||
            !isDeepStrictEqual(
              rule.descriptors,
              [
                `font-display`,
                `font-family`,
                `font-style`,
                `font-weight`,
                `src`,
                `unicode-range`,
              ].sort()
            ) ||
            !rule.topLevel ||
            rule.params.trim() !== `` ||
            rule.important ||
            rule.format?.toLowerCase() !== `truetype` ||
            Object.entries(rule.values).some(
              ([property, value]) =>
                !cssTree.lexer.matchAtruleDescriptor(
                  `font-face`,
                  property,
                  value
                ).matched
            )
          )
            return fail(`unscaled source descriptor handoff differs`)
        }
      } else {
        if (!o.ordinary) return fail(`ordinary typography changed`)
        if (
          !o.statuses ||
          !o.contexts ||
          !o.plainStatuses ||
          o.statuses.length !== 2 ||
          o.contexts.length !== 2 ||
          o.plainStatuses.some((s) => s.status !== `unverified`)
        )
          return fail(`missing binding evidence`)
        if (
          (o.statuses[0].status === `ready`) !== m.bound ||
          (o.statuses[1].status === `ready`) !== m.headingBound ||
          (o.contexts[0].status === `ready`) !== m.contextBound ||
          (o.contexts[1].status === `ready`) !== m.contextHeadingBound
        )
          return fail(`binding completeness or context differs`)
        if (o.faceCount !== m.faceCount)
          return fail(`active face rules missing or duplicated`)
        const aliases = [r.family, o.other?.family]
        for (const [status, selected, expected] of [
          [o.statuses[0], m.bound, 0],
          [o.statuses[1], m.headingBound, m.headingIndex],
          [o.contexts[0], m.contextBound, m.contextIndex],
          [o.contexts[1], m.contextHeadingBound, m.contextHeadingIndex],
        ] as const)
          if (
            selected &&
            (status.status !== `ready` || status.family !== aliases[expected])
          )
            return fail(`selected catalogue identity differs`)
        if (o.emittedFaces?.some((f) => !f.topLevel))
          return fail(`active faces hidden in a conditional scope`)
        for (const [receiving, body, heading, bodyIndex, headingIndex] of [
          [o.received, m.bound, m.headingBound, 0, m.headingIndex],
          [
            o.contextReceived,
            m.contextBound,
            m.contextHeadingBound,
            m.contextIndex,
            m.contextHeadingIndex,
          ],
        ] as const) {
          if (!receiving) return fail(`CSS receiver missing`)
          for (const id of [`radix`, `mui`, `base`, `headingInput`]) {
            const active = id === `headingInput` ? heading : body
            const actual = receiving.prepared[id]
            if (
              active
                ? !actual.family.includes(
                    aliases[id === `headingInput` ? headingIndex : bodyIndex]!
                  )
                : !isDeepStrictEqual(actual, receiving.original[id])
            )
              return fail(`input selection differs for ${id}`)
          }
          for (const id of [
            `prose`,
            `strong`,
            `heading`,
            `email`,
            `code`,
            `codeInput`,
            `pre`,
            `preInput`,
            `innerProse`,
            `innerInput`,
          ])
            if (
              !isDeepStrictEqual(receiving.original[id], receiving.prepared[id])
            )
              return fail(
                `ordinary CSS changed for ${id}: ${JSON.stringify({ original: receiving.original[id], prepared: receiving.prepared[id] })}`
              )
        }
      }
      return pass
    },
    calibrations: [
      ...(law === `family assembly`
        ? [`params`, `important`, `format`].map((fault) => ({
            name: `invalid face ${fault}`,
            law,
            history: { constructed: `same family context` },
            corrupt: (trace: readonly Observation[]) =>
              structuredClone(trace).map((entry) => {
                const face = (entry.value as Reading).faces![0]
                if (fault === `params`) face.params = `invalid`
                else if (fault === `important`) face.important = true
                else face.format = `woff2`
                return entry
              }),
          }))
        : []),
      ...(law === `input binding`
        ? [`selection`, `confinement`, `placement`].map((fault) => ({
            name: `emitted CSS ${fault}`,
            law,
            history: { constructed: `same family context` },
            corrupt: (trace: readonly Observation[]) =>
              structuredClone(trace).map((entry) => {
                const o = entry.value as Reading
                if (fault === `selection`)
                  o.received!.prepared.radix.family = `original`
                else if (fault === `confinement`)
                  o.received!.prepared.prose.family = o.result!.family!
                else o.emittedFaces![0].topLevel = false
                return entry
              }),
          }))
        : []),
      ...(law === `family assembly`
        ? [
            {
              name: `changed subset`,
              law,
              history: { constructed: `same family context` },
              corrupt: (trace: readonly Observation[]) =>
                structuredClone(trace).map((entry) => {
                  ;(entry.value as Reading).faces![0].ranges = `U+10FFFF`
                  return entry
                }),
            },
          ]
        : []),
      {
        name: `corrupt ${law}`,
        law,
        history: { constructed: `same family context` },
        corrupt: (trace: readonly Observation[]) =>
          structuredClone(trace).map((entry) => {
            const o = entry.value as Reading
            if (law === `family assembly`)
              o.result!.faces![0].provenance.resource = `lost`
            else o.ordinary = false
            return entry
          }),
      },
    ],
  })
