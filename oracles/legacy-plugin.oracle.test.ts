/**
 * The legacy Vite plugin (`capsizeRadixPlugin` in src/index.ts) writes one
 * Capsize stylesheet for Radix Themes on buildStart, and validates its
 * options first.
 *
 * ```ts
 * capsizeRadixPlugin({ outputPath, defaultFontStack: [inter, arial] })
 *   .buildStart() // → writes outputPath
 * ```
 *
 * These laws were the plugin's unit tests (tests/plugin.test.ts), each now
 * stated over generated inputs rather than the plugin's default scale alone.
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: unit tests are
 * folded into oracles and deleted. Each law keeps its unit test's claim: the
 * plugin's text, not its rendering, which the Radix receiving oracles own.
 */
import fc from "fast-check"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import inter from "@capsizecss/metrics/inter"
import arial from "@capsizecss/metrics/arial"
import { capsizeRadixPlugin } from "../src/index"

type Style = { fontSize: number; lineHeight: number }
/** A generated entry: the line height is the size plus a non-negative extra. */
type Spec = { fontSize: number; extra: number }
const style = ({ fontSize, extra }: Spec): Style => ({
  fontSize,
  lineHeight: fontSize + extra,
})

const runBuildStart = (plugin: ReturnType<typeof capsizeRadixPlugin>) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (plugin.buildStart as any)?.call({})

/** A valid entry: a positive whole-pixel size and a line no shorter than it. */
const validStyle: fc.Arbitrary<Spec> = fc.record({
  fontSize: fc.integer({ min: 6, max: 96 }),
  extra: fc.integer({ min: 0, max: 48 }),
})

const TEXT_WHERE = `:where(.rt-Text, .rt-Heading, .rt-Em, .rt-Quote, .rt-Link)`

type Generation = {
  mode: `default text styles` | `custom text styles`
  styles: Spec[]
}
const generationModes = [`default text styles`, `custom text styles`] as const

oracleProperty({
  id: `legacy-plugin-css`,
  owns: [`src/index.ts#capsizeRadixPlugin`],
  law: {
    statement: `For any valid options, buildStart writes the output file; every size variant's selector is :where(.rt-Text, .rt-Heading, .rt-Em, .rt-Quote, .rt-Link).rt-r-size-N and never the old .rt-r-size-1:not(.rt-DialogContent); no rule starts with a bare .rt-r-size-N, so Card, RadioCard and other sized non-text elements get no capsize styles; .rt-Text, .rt-Em, .rt-Quote and .rt-Code get rules; and the Radix theme variables --default-font-family, --heading-font-family, --font-size-1 and --line-height-1 are set.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: unit tests are folded into oracles and deleted. The laws are tests/plugin.test.ts's, from the plugin's .preserve-descenders work (f9d823e).`,
    limits: `Default font stack [Inter, Arial]; the plugin's default text styles or 3–12 whole-pixel entries of 6–96px with a line height of at least the size. The stylesheet's text only: its rendering belongs to the Radix receiving oracles.`,
  },
  histories: {
    arbitrary: fc.record({
      mode: fc.constantFrom(...generationModes),
      styles: fc.array(validStyle, { minLength: 3, maxLength: 12 }),
    }),
    runs: 40,
    fixedSeeds: [20261211],
    bases: 2,
    states: [...generationModes],
    constructed: generationModes.map((mode) => ({
      name: mode,
      enters: [mode],
      build: (h: Generation): Generation => ({ ...h, mode }),
    })),
  },
  reached: (h) => [h.mode],
  model: (h) => ({
    sizes: h.mode === `default text styles` ? 9 : h.styles.length,
  }),
  driver: (h, observe) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `legacy-plugin-`)),
      outputPath = path.join(dir, `test.css`)
    try {
      runBuildStart(
        capsizeRadixPlugin({
          outputPath,
          defaultFontStack: [inter, arial],
          ...(h.mode === `custom text styles`
            ? { textStyles: h.styles.map(style) }
            : {}),
        })
      )
      const written = fs.existsSync(outputPath)
      observe(`built`, {
        written,
        css: written ? fs.readFileSync(outputPath, `utf-8`) : ``,
      })
    } catch (error) {
      observe(`built`, { written: false, css: ``, error: String(error) })
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  },
  check: (_h, trace, m) => {
    const o = trace[0]?.value as {
      written: boolean
      css: string
      error?: string
    }
    if (!o?.written)
      return violation(
        `built`,
        `buildStart wrote no CSS file${o?.error ? `: ${o.error}` : ``}`,
        `css written`
      )
    const css = o.css
    for (let i = 1; i <= m.sizes; i++)
      if (!css.includes(`${TEXT_WHERE}.rt-r-size-${i}`))
        return violation(
          `built`,
          `size variant ${i} lacks the :where() text selector`,
          `text-scoped size variants`
        )
    if (css.includes(`.rt-r-size-1:not(.rt-DialogContent)`))
      return violation(
        `built`,
        `the old broad .rt-r-size-1:not(.rt-DialogContent) selector is emitted`,
        `text-scoped size variants`
      )
    const broad = css.match(/^\.rt-r-size-\d+/gm) ?? []
    if (broad.length)
      return violation(
        `built`,
        `rules start with a bare size selector: ${broad.join(`, `)}`,
        `no broad size selectors`
      )
    for (const rule of [`.rt-Text {`, `.rt-Em {`, `.rt-Quote {`, `.rt-Code {`])
      if (!css.includes(rule))
        return violation(`built`, `no ${rule} rule`, `element styles`)
    for (const variable of [
      `--default-font-family:`,
      `--heading-font-family:`,
      `--font-size-1:`,
      `--line-height-1:`,
    ])
      if (!css.includes(variable))
        return violation(`built`, `${variable} is not set`, `theme variables`)
    return pass
  },
  calibrations: [
    ...(
      [
        [
          `file not written`,
          `css written`,
          () => ({ written: false, css: `` }),
        ],
        [
          `old broad size selector`,
          `text-scoped size variants`,
          (css: string) =>
            css.replaceAll(
              `${TEXT_WHERE}.rt-r-size-1`,
              `.rt-r-size-1:not(.rt-DialogContent)`
            ),
        ],
        [
          `bare size selector`,
          `no broad size selectors`,
          (css: string) => `${css}\n.rt-r-size-2 {\n  display: table;\n}\n`,
        ],
        [
          `no quote rule`,
          `element styles`,
          (css: string) => css.replaceAll(`.rt-Quote {`, `.rt-Blockquote {`),
        ],
        [
          `no heading family`,
          `theme variables`,
          (css: string) =>
            css.replaceAll(`--heading-font-family:`, `--heading-family:`),
        ],
      ] as const
    ).map(([name, law, wrong]) => ({
      name,
      law,
      history: { constructed: `custom text styles` },
      corrupt: (trace: ReadonlyArray<{ checkpoint: string; value: unknown }>) =>
        trace.map((t) => {
          const o = t.value as { written: boolean; css: string }
          const css = wrong(o.css)
          return {
            ...t,
            value: typeof css === `string` ? { ...o, css } : css,
          }
        }),
    })),
  ],
})

const invalidKinds = [
  `too few text styles`,
  `non-positive fontSize`,
  `non-positive lineHeight`,
  `missing output directory`,
] as const
type Invalid = {
  kind: (typeof invalidKinds)[number]
  few: Spec[]
  styles: Spec[]
  index: number
  value: number
  missing: string
}

/** A relative directory that does not exist (the driver checks). */
const missingDir = (h: Invalid) => `legacy-plugin-missing-${h.missing}`

/** The plugin's message for the history's one invalid option. */
const expectedMessage = (h: Invalid) => {
  const index = h.index % h.styles.length
  switch (h.kind) {
    case `too few text styles`:
      return `[capsize-radix] textStyles must have at least 3 entries (found ${h.few.length})`
    case `non-positive fontSize`:
      return `[capsize-radix] textStyles[${index}].fontSize must be a positive number`
    case `non-positive lineHeight`:
      return `[capsize-radix] textStyles[${index}].lineHeight must be a positive number`
    case `missing output directory`:
      return `[capsize-radix] Output directory does not exist: ./${missingDir(h)}`
  }
}

const optionsFor = (h: Invalid, outputPath: string) => {
  const index = h.index % h.styles.length
  const styles = h.styles
    .map(style)
    .map((s, i) =>
      i !== index
        ? s
        : h.kind === `non-positive fontSize`
          ? { ...s, fontSize: h.value }
          : h.kind === `non-positive lineHeight`
            ? { ...s, lineHeight: h.value }
            : s
    )
  return {
    outputPath:
      h.kind === `missing output directory`
        ? `./${missingDir(h)}/test.css`
        : outputPath,
    defaultFontStack: [inter, arial],
    textStyles: h.kind === `too few text styles` ? h.few.map(style) : styles,
  }
}

oracleProperty({
  id: `legacy-plugin-validation`,
  owns: [`src/index.ts#capsizeRadixPlugin`],
  law: {
    statement: `For options with one invalid entry, buildStart throws the plugin's message for it: fewer than 3 textStyles names the count found; a non-positive fontSize or lineHeight names its entry's index and field; an output path in a missing directory names that directory.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-11: unit tests are folded into oracles and deleted. The laws are tests/plugin.test.ts's validation tests.`,
    limits: `One invalid option per history, the rest valid; non-positive numbers (zero, negative whole numbers and negative fractions), not non-numeric values; the message is matched as a substring, as the unit tests did.`,
  },
  histories: {
    arbitrary: fc.record({
      kind: fc.constantFrom(...invalidKinds),
      few: fc.array(validStyle, { minLength: 0, maxLength: 2 }),
      styles: fc.array(validStyle, { minLength: 3, maxLength: 9 }),
      index: fc.nat({ max: 8 }),
      value: fc.oneof(
        fc.constant(0),
        fc.integer({ min: -1000, max: -1 }),
        fc.double({ min: -1000, max: -1e-6, noNaN: true })
      ),
      missing: fc.stringMatching(/^[a-z]{1,8}$/),
    }),
    runs: 60,
    fixedSeeds: [20261211],
    bases: 2,
    states: [...invalidKinds],
    constructed: invalidKinds.map((kind) => ({
      name: kind,
      enters: [kind],
      build: (h: Invalid): Invalid => ({ ...h, kind }),
    })),
  },
  reached: (h) => [h.kind],
  model: (h) => ({ message: expectedMessage(h) }),
  driver: (h, observe) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `legacy-plugin-`))
    try {
      const options = optionsFor(h, path.join(dir, `test.css`))
      if (
        h.kind === `missing output directory` &&
        fs.existsSync(path.dirname(options.outputPath))
      )
        throw Error(`setup: ${path.dirname(options.outputPath)} exists`)
      try {
        runBuildStart(capsizeRadixPlugin(options))
        observe(`validated`, { threw: false, message: `` })
      } catch (error) {
        observe(`validated`, {
          threw: true,
          message: error instanceof Error ? error.message : String(error),
        })
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  },
  check: (h, trace, m) => {
    const o = trace[0]?.value as { threw: boolean; message: string }
    return o?.threw && o.message.includes(m.message)
      ? pass
      : violation(
          `validated`,
          o?.threw
            ? `threw ${JSON.stringify(o.message)}, expected ${JSON.stringify(m.message)}`
            : `buildStart did not throw; expected ${JSON.stringify(m.message)}`,
          h.kind
        )
  },
  calibrations: invalidKinds.map((kind) => ({
    name: `${kind}: wrong message`,
    law: kind,
    history: { constructed: kind },
    corrupt: (trace: ReadonlyArray<{ checkpoint: string; value: unknown }>) =>
      trace.map((t) => ({
        ...t,
        value: {
          threw: true,
          message: (t.value as { message: string }).message.replace(
            /\d+|fontSize|lineHeight|does not exist/,
            (s) =>
              /\d/.test(s)
                ? String(Number(s) + 1)
                : s === `fontSize`
                  ? `lineHeight`
                  : s === `lineHeight`
                    ? `fontSize`
                    : `is missing`
          ),
        },
      })),
  })),
})
