/**
 * Native inherited text keeps its parent's measured font scale and source
 * role at each resize and theme update. This owns createMuiThemeOptions at
 * the actual MUI Typography receiving boundary, including semantic tags and
 * explicit Code/Em root composition.
 *
 * ```ts
 * createMuiThemeOptions(theme) // → inherited native roles retain the parent face and visual size
 * // → inline code matches 92% of the selected source lowercase height once
 * // → authored body/heading line heights survive inheritance and theme updates
 * ```
 * An inherit Typography rendered as em inherits a normal parent face; the tag
 * adds no new emphasis. Code composed onto Em, or Em onto code, explicitly
 * requests italic code and keeps the corresponding source-role size policy.
 * For every tested native inherit role, the requested face and rendered run
 * agree with the parent's family, weight, slant and reference size. For every
 * inline-code continuation, the code face matches the source lowercase height
 * once, including reductions within code. For every observed outer role, line
 * height remains the authored reference distance, independent of face/profile.
 * Authorities: docs/component-integrations.md and docs/apparent-size-law.md;
 * Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: integrations
 * preserve role fidelity, normalized appearance and explicit leading; inline
 * code automatically matches actual lowercase height at the adopted92%factor.
 *
 * The pure model reads authored recipes and exact independent font inputs.
 * Native inherit tags add no weight/slant; explicit Code/Em composition adds
 * slant to the code/source-role sizing policy, without changing the ancestor.
 * Whole-run advances predict glyph scale without prescribing computed em,
 * custom properties, CSS selectors or the native style slot used to implement it.
 * The receiver mounts real SSR/CSR MUI, retains nodes through each resize and
 * CSR update, and records source requests, actual advances and line markers.
 * Exact selected resources are corroborated through Chromium platform-font
 * evidence; other engines record that capability as unavailable. No private
 * sizing declaration or output-byte count is a verdict.
 * Finite two source/two code families,400/700normal/italic,16/18.5px recipes,
 * neutral authored shaping, two profiles,0/3authored75%sub reductions and the documented
 * 14checkpoints. Raw font-size overrides, loading, native input paint and
 * arbitrary descendant styling belong to other boundaries.
 */
import { afterAll } from "vitest"
import {
  oracleProperty,
  pass,
  violation,
  type Observation,
} from "@tanstack/oracles"
import {
  nativeInheritanceHistories,
  nativeInheritanceTargets,
} from "./native-inheritance-plan"
import { nativeInheritanceModel } from "./native-inheritance-model"
import {
  receiveNativeInheritance,
  closeNativeInheritanceReceiver,
} from "./native-inheritance-driver"
import type { NativeInheritanceOutcome } from "./native-inheritance-observation"

afterAll(closeNativeInheritanceReceiver)
// A Vitest process receives one fixed production source. Reuse a raw history
// only across different laws. A repeated invocation of the same law always
// receives fresh production, so determinism and calibration remain actual
// receiving rather than replaying a cached outcome. Checks never mutate it.
const receiving = new Map<
  string,
  { result: Promise<NativeInheritanceOutcome>; used: Set<string> }
>()
const receive = (
  h: (typeof nativeInheritanceHistories)[number],
  law: string
) => {
  const key = JSON.stringify(h)
  const cached = receiving.get(key)
  if (cached && !cached.used.has(law)) {
    cached.used.add(law)
    return cached.result
  }
  const result = receiveNativeInheritance(h)
  if (!cached) receiving.set(key, { result, used: new Set([law]) })
  return result
}
const families = (value: string) =>
  value.split(`,`).map((x) => x.trim().replace(/^["']|["']$/g, ``))
const lawNames = [
  `inherited native role`,
  `automatic code match`,
  `authored native leading`,
] as const
const states = [
  `ssr`,
  `csr`,
  `viewport`,
  `container`,
  `source-order`,
  `reversed-source-order`,
  `source-code-pro`,
  `space-mono`,
  `integer-base`,
  `fractional-base`,
  `no-reduction`,
  `nested-reduction`,
  `body`,
  `heading`,
  `plain`,
  `em`,
  `strong`,
  `b`,
  `strong-em`,
  `inherited-em`,
  `inherited-i`,
  `inherited-strong`,
  `inherited-b`,
  `code-on-em`,
  `em-on-code`,
  `inclusive-query`,
  `query-return`,
  `theme-update`,
  `theme-restore`,
]
// These are acquisition premises for independently measured advances, not
// CSS implementation requirements. Unexpected loss of a sensor or a malformed
// fixture record is a receiving failure, never a successful typography proof.
function acquiredFrame(
  received: NativeInheritanceOutcome,
  frame: NativeInheritanceOutcome[`frames`][number],
  planned: ReturnType<typeof nativeInheritanceModel>[number],
  h: (typeof nativeInheritanceHistories)[number],
  previousVersion?: number
) {
  const require = (value: unknown, message: string) => {
    if (!value) throw Error(`Native acquisition:${frame.index}/${message}`)
  }
  const requested = received.browser.requested as { engine?: string }
  require(requested.engine ===
    received.browser.engine, `browser identity contradicts request`)
  const capability =
    received.browser.engine === `chromium`
      ? `cdp-platform-fonts`
      : `controlled-fontface-only`
  require(received.browser.resourceEvidence ===
    capability, `browser selected-font capability lost`)
  require(h.axis === `viewport`
    ? frame.viewport === planned.width
    : frame.viewport === 1100 &&
        Math.abs(frame.articleWidth - planned.width) <=
          0.1, `query width premise`)
  require(Math.abs(frame.interveningWidth - 320) <=
    0.1, `unrelated named-container premise`)
  for (const expected of planned.targets) {
    const inputs = received.fontInputs.filter(
      (f) => f.resource === expected.resource
    )
    require(inputs.length ===
      1, `missing/ambiguous original asset:${expected.resource}`)
    const input = inputs[0]
    require(input.resource === `sha256:${input.sha256}` &&
      input.family === expected.family &&
      input.weight === expected.weight &&
      input.style === expected.style, `original asset identity`)
    require(input.glyphCoverage.text === `Agypqj` &&
      input.glyphCoverage.codePoints.join(`,`) === `65,103,121,112,113,106` &&
      input.glyphCoverage.present.length === 6 &&
      input.glyphCoverage.present.every(
        Boolean
      ), `original asset specimen coverage`)
    require(received.fontDelivery.some(
      (f) =>
        f.family === input.family &&
        Number(f.weight) === input.weight &&
        f.style === input.style &&
        f.sha256 === input.sha256 &&
        f.status === `loaded` &&
        f.attached &&
        f.phase <= frame.phase
    ), `original bytes not delivered before layout`)
  }
  if (h.receiver === `csr`) {
    require(frame.retained.samplesFromMount, `CSR samples remounted`)
    if (frame.index > 0)
      require(frame.retained.samplesFromPreviousFrame &&
        frame.retained.rootFromPreviousFrame &&
        frame.retained.cacheFromPreviousFrame, `CSR node/root/cache continuity`)
  } else if (frame.index > 0 && planned.version === previousVersion) {
    require(frame.retained.samplesFromPreviousFrame &&
      frame.retained.rootFromPreviousFrame, `SSR width-only node continuity`)
  }
  for (const sample of frame.samples) {
    const continuation = sample.id.endsWith(`/continuation`)
    const targetId = continuation
      ? sample.id.slice(0, -`/continuation`.length)
      : sample.id
    const target = nativeInheritanceTargets.find((t) => t.id === targetId)
    require(target &&
      sample.targetId === targetId &&
      sample.part ===
        (continuation
          ? `continuation`
          : `primary`), `target identity:${sample.id}`)
    require(sample.topology.sourceRole === target!.role &&
      sample.topology.targetTag === target!.tag &&
      sample.topology.continuationSubCount ===
        (continuation ? h.depth : 0), `target topology:${sample.id}`)
    require(sample.resourceEvidence ===
      capability, `sample sensor capability lost:${sample.id}`)
    require(sample.text === `Agypqj`, `specimen text:${sample.id}`)
    const f = sample.font,
      zero = (value: string) =>
        value === `normal` || Number.parseFloat(value) === 0
    require(zero(f.tracking) &&
      zero(f.wordSpacing) &&
      f.transform === `none` &&
      [`normal`, `100%`].includes(f.stretch) &&
      f.kerning === `normal` &&
      f.features === `normal` &&
      f.variations === `normal` &&
      f.ligatures === `normal` &&
      f.variant === `normal` &&
      f.optical === `none` &&
      f.synthesis === `none` &&
      f.direction === `ltr` &&
      f.writingMode === `horizontal-tb`, `neutral shaping:${sample.id}`)
  }
}
for (const law of lawNames)
  oracleProperty({
    id: `native-inheritance-${law.replaceAll(` `, `-`)}`,
    owns: [`src/typography/mui.ts#createMuiThemeOptions`],
    law: {
      statement:
        law === `inherited native role`
          ? `For every tested source-font native inherit role, the requested face and rendered run agree with the parent family, weight, slant and reference size at every resize/update checkpoint.`
          : law === `automatic code match`
            ? `For every tested inline code run, its selected code face matches92%of source lowercase height once, including inherited code and nested reductions, at every resize/update checkpoint.`
            : `For every tested outer native body/heading role, actual line height equals the authored reference distance at every resize/update checkpoint.`,
      authority: `docs/component-integrations.md; docs/apparent-size-law.md; Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-22/23: shared role fidelity, exact source normalization,92%automatic inline code and explicit reference leading. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03 (final): literal font sizes the library writes are snapped to Firefox's storage grid; Firefox models store each computed size, Chrome and WebKit models stay exact. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: bold and italic emphasis keeps the font designer's sizing; emphasis inherits the surrounding size, and only each role's base face is normalized.`,
      limits: `Bounded exhaustive64histories: SSR/CSR, viewport/named-container, two source-family orders, two code families,16/18.5px and0/3sub reductions;88native inheritance/Code-Em targets,14checkpoints. Neutral authored shaping. Exact actual resource evidence requires Chromium CDP; non-CDP selection remains unverified. Raw CSS size, loading/fallback and native-input paint are separate.`,
    },
    histories: { enumerated: nativeInheritanceHistories, states },
    reached: (h) => [
      h.receiver,
      h.axis,
      h.reverse ? `reversed-source-order` : `source-order`,
      h.code,
      h.base === 16 ? `integer-base` : `fractional-base`,
      h.depth ? `nested-reduction` : `no-reduction`,
      ...nativeInheritanceTargets.flatMap((t) => [
        t.role,
        t.parent,
        t.merger ?? `inherited-${t.tag}`,
      ]),
      `inclusive-query`,
      `query-return`,
      `theme-update`,
      `theme-restore`,
    ],
    model: nativeInheritanceModel,
    // One raw receiving result is shared across the three independent laws. The
    // driver has no expected values or semantic assertions; capture errors retain
    // a structured partial outcome and remain receiving failures.
    driver: async (h, observe) => {
      try {
        observe(`native layout`, await receive(h, law))
      } catch (error) {
        const partial = (error as { outcome?: NativeInheritanceOutcome })
          .outcome
        if (partial) observe(`native layout`, partial)
        throw error
      }
    },
    check: (h, trace, expected) => {
      const received = trace.find((x) => x.checkpoint === `native layout`)
        ?.value as NativeInheritanceOutcome | undefined
      if (!received)
        throw Error(`Missing native inheritance receiving observation`)
      const fail = (message: string) => violation(`native layout`, message, law)
      for (const [i, frame] of received.frames.entries()) {
        const planned = expected[i]
        if (!planned) throw Error(`Unexpected native receiving checkpoint:${i}`)
        if (
          frame.index !== i ||
          frame.width !== planned.width ||
          frame.version !== planned.version
        )
          throw Error(
            `Native receiving checkpoint does not match authored plan:${i}`
          )
        acquiredFrame(received, frame, planned, h, expected[i - 1]?.version)
        if (law === `authored native leading`) {
          for (const role of [`body`, `heading`] as const) {
            const distances = frame.lines.filter((x) => x.role === role)
            if (distances.length !== 1)
              throw Error(`Missing native role markers:${i}/${role}`)
            if (
              !Number.isFinite(distances[0].distance) ||
              Math.abs(distances[0].distance - planned.lines[role]) > 0.1
            )
              return fail(
                `${i}/${role}:line height ${distances[0].distance} expected ${planned.lines[role]}`
              )
          }
          continue
        }
        if (frame.samples.length !== planned.targets.length)
          throw Error(`Missing received native samples:${i}`)
        for (const sample of planned.targets) {
          const target = nativeInheritanceTargets.find(
            (t) => sample.id === t.id || sample.id === `${t.id}/continuation`
          )!
          const continuation = sample.id.endsWith(`/continuation`)
          const code = continuation || target.context === `code`
          if ((law === `automatic code match`) !== code) continue
          const matches = frame.samples.filter((x) => x.id === sample.id)
          if (matches.length !== 1)
            throw Error(`Missing/duplicate native sample:${i}/${sample.id}`)
          const actual = matches[0]
          if (
            !families(actual.font.family).includes(sample.family) ||
            Number(actual.font.weight) !== sample.weight ||
            actual.font.style !== sample.style
          )
            return fail(
              `${i}/${sample.id}:face request ${JSON.stringify(actual.font)} expected ${sample.family}/${sample.weight}/${sample.style}`
            )
          if (
            !Number.isFinite(actual.advance) ||
            Math.abs(actual.advance - sample.advance) > sample.allowance
          )
            return fail(
              `${i}/${sample.id}:advance ${actual.advance} expected ${sample.advance}; diagnostic physical em ${actual.font.size}/${sample.idealEm}`
            )
          // Requests and outline advances alone cannot distinguish every same-width
          // monospace face. Preserve all raw reported fonts and judge actual glyph
          // resources when the browser exposes that sensor.
          if (actual.resourceEvidence === `cdp-platform-fonts`) {
            const used = actual.platformFonts.filter((f) => f.glyphCount > 0)
            if (
              !used.length ||
              used.some(
                (f) => !f.isCustomFont || f.resource !== sample.resource
              )
            )
              return fail(
                `${i}/${sample.id}:selected resources ${JSON.stringify(used)} expected ${sample.resource}`
              )
          }
        }
      }
      if (received.productErrors.length)
        return fail(`Product errors:${JSON.stringify(received.productErrors)}`)
      if (received.factories.some((x) => x.result !== `returned`))
        return fail(`Native factory failed`)
      if (received.frames.length !== expected.length)
        throw Error(
          `Incomplete native receiving:${received.frames.length}/${expected.length}`
        )
      return pass
    },
    calibrations: [
      ...(law === `authored native leading` ||
      (process.env.ORACLE_BROWSER ?? `chromium`) !== `chromium`
        ? []
        : [
            {
              name: `wrong selected resource with unchanged advance`,
              law,
              history: { enumerated: 0 },
              corrupt: (trace: readonly Observation[]) =>
                trace.map((item) => {
                  if (item.checkpoint !== `native layout`) return item
                  const value = structuredClone(
                    item.value
                  ) as NativeInheritanceOutcome
                  const id =
                    law === `automatic code match`
                      ? `body/body/plain/em/continuation`
                      : `body/body/plain/em`
                  const sample = value.frames[0].samples.find(
                    (x) => x.id === id
                  )!
                  sample.platformFonts = sample.platformFonts.map((f) => ({
                    ...f,
                    resource: `sha256:` + `0`.repeat(64),
                  }))
                  return { ...item, value }
                }),
            },
          ]),
      {
        name: `wrong ${law}`,
        law,
        history: { enumerated: 0 },
        corrupt: (trace: readonly Observation[]) =>
          trace.map((item) => {
            if (item.checkpoint !== `native layout`) return item
            const value = structuredClone(
              item.value
            ) as NativeInheritanceOutcome
            if (law === `authored native leading`)
              value.frames[0].lines[0].distance += 1
            else {
              const id =
                law === `automatic code match`
                  ? `body/body/plain/em/continuation`
                  : `body/body/plain/em`
              value.frames[0].samples.find((x) => x.id === id)!.advance += 1
            }
            return { ...item, value }
          }),
      },
    ],
  })
