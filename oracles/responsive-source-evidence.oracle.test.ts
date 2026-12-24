// oracle-browsers: chromium

/**
 * Native responsive source/code rendering follows the active scalar theme when
 * exact font-weight evidence becomes absent or returns. This strengthens the
 * existing cumulative SSR/source-evidence promise at retained resize cuts.
 *
 * ```ts
 * theme.toString({adapter:'radix',scope:'.theme'})
 * // → source and code use the active400/450/700weight context at each minimum
 * ```
 * A legal authored450weight has no exact400/700face in this provider. Missing
 * evidence must keep its existing fallback while native prefixes still change
 * the source request; a ready capture can therefore become a fallback capture.
 * For every finite source-evidence history here, responsive native computed
 * typography equals an independently mounted active scalar theme and body
 * weight retains the authored active value, including return below the minimum.
 * Authority: the existing2026-11-21/22source/code and2026-11-24cumulative SSR
 * decisions by Kyle Mathews (GitHub KyleAMathews), as maintained by the native
 * source and recipe receiving oracles. No claim about450face paint is made.
 *
 * The model selects the authored weight and scalar index from the input width.
 * The driver mounts native Radix CSS and public packets, then compares ordinary
 * computed properties across prefix and recipe minima. It never observes token
 * names, serialized declarations or interner state. Four weight transitions and
 * two query axes include both directions and a nearby exact-face continuation.
 * Ten additional histories compose scalar, responsive, or throwing responsive
 * public emission after public toJSON returns. Composition applies either to
 * the root or to every authored scalar theme returned by responsiveVariants.
 * The outer callback catches the authored inner failure. Only outer rendering
 * is judged; no hook identity or internal invocation count is asserted.
 * This is Chromium/macOS computed-style receiving. Font paint/loading, fallback
 * glyph identity, arbitrary weights, other hosts and other OS remain separate.
 */
import fs from "node:fs"
import { createRequire } from "node:module"
import { beforeAll, afterAll } from "vitest"
import { chromium, type Browser } from "playwright"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { Typography, type StylesheetOptions } from "../src/typography"
import { codeAnchors } from "./code-font-inputs"
const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const radixCSS = fs.readFileSync(
  require.resolve(`@radix-ui/themes/styles.css`),
  `utf8`
)
const transitions = [
  [400, 450],
  [450, 400],
  [400, 700],
  [400, 400],
] as const
type History = {
  base: number
  patch: number
  container: boolean
  reenter:
    | boolean
    | `responsive`
    | `throwing-responsive`
    | `all-snapshots-responsive`
    | `all-snapshots-throwing-responsive`
}
const histories: History[] = transitions.flatMap(([base, patch]) =>
  [false, true].map((container) => ({ base, patch, container, reenter: false }))
)
histories.push(
  ...[false, true].map((container) => ({
    base: 400,
    patch: 400,
    container,
    reenter: true,
  }))
)
for (const reenter of [
  `responsive`,
  `throwing-responsive`,
  `all-snapshots-responsive`,
  `all-snapshots-throwing-responsive`,
] as const)
  histories.push(
    ...[false, true].map((container) => ({
      base: 400,
      patch: 400,
      container,
      reenter,
    }))
  )
const widths = [519, 520, 599, 600, 601, 768, 599]
const model = (h: History) =>
  widths.map((width) => ({
    width,
    index: width < 600 ? 0 : 1,
    weight: width < 600 ? h.base : h.patch,
  }))
let browser: Browser
beforeAll(async () => {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
    headless: true,
  })
})
afterAll(async () => browser?.close())
const roles = `<span class="probe-body rt-Text">Body <code>code</code></span><p class="rt-Text rt-r-size-5 xs:rt-r-size-9">Sized <code><em>code</em></code></p><h2 class="rt-Heading rt-r-size-6 sm:rt-r-size-2">Heading <code>code</code></h2><button class="rt-Button rt-BaseButton rt-r-size-3 xs:rt-r-size-1">Button <code>code</code></button><span class="rt-Text"><strong><em>Mixed <code>code</code></em></strong></span>`
const properties = [
  `font-size`,
  `font-family`,
  `font-weight`,
  `font-style`,
  `line-height`,
  `padding-top`,
  `padding-bottom`,
  `margin-top`,
  `margin-bottom`,
]
type Frame = {
  width: number
  weight: string
  actual: string[][]
  scalar: string[][]
}
oracleProperty<History, ReturnType<typeof model>>({
  id: `responsive-native-source-evidence`,
  owns: [
    `src/typography/stylesheet.ts#renderStylesheetSnapshots`,
    `src/typography/native-control-source.ts`,
  ],
  law: {
    statement: `For every finite exact/missing-weight history, cumulative responsive native rendering equals its active scalar rendering and retains the authored body weight at each resize and return.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews),2026-11-21/22: native source/code inheritance and fallback remain;2026-11-24: cumulative viewport/container SSR recipes preserve source evidence and apply identically across hosts.`,
    limits: `Chromium/macOS computed styles,400/450/700weights, four transitions, ten composed-emission histories and two query axes;450paint, glyph fallback identity, loading, arbitrary weights and other hosts/OS are not certified.`,
  },
  histories: {
    enumerated: histories,
    states: [
      `ready-to-fallback`,
      `fallback-to-ready`,
      `exact-continuation`,
      `stable-weight`,
      `viewport`,
      `container`,
      `return`,
      `reentrant-emission`,
      `nested-responsive-emission`,
      `caught-nested-generation`,
      `all-snapshots-composed`,
    ],
  },
  label: (h) => `${h.base}-${h.patch}/${h.container}/${h.reenter}`,
  model,
  reached: (h, trace) => [
    ...((trace[0]?.value as { nested?: boolean })?.nested
      ? [`reentrant-emission`]
      : []),
    ...((trace[0]?.value as { nested?: boolean })?.nested &&
    typeof h.reenter === `string`
      ? [`nested-responsive-emission`]
      : []),
    ...((trace[0]?.value as { nested?: boolean })?.nested &&
    (h.reenter === `throwing-responsive` ||
      h.reenter === `all-snapshots-throwing-responsive`)
      ? [`caught-nested-generation`]
      : []),
    ...((
      trace[0]?.value as { compositions?: string[] }
    )?.compositions?.includes(`base`) &&
    (trace[0]?.value as { compositions?: string[] })?.compositions?.includes(
      `patch-0`
    )
      ? [`all-snapshots-composed`]
      : []),
    h.container ? `container` : `viewport`,
    h.base === 400 && h.patch === 450
      ? `ready-to-fallback`
      : h.base === 450
        ? `fallback-to-ready`
        : h.patch === 700
          ? `exact-continuation`
          : `stable-weight`,
    ...((trace[0]?.value as { frames?: Frame[] })?.frames?.length ===
    widths.length
      ? [`return`]
      : []),
  ],
  driver: async (h, observe) => {
    const page = await browser.newPage()
    try {
      const scalarOptions = (index: number) => ({
        bodyFontFamily: [`work-sans`],
        headerFontFamily: [`work-sans`],
        codeFontFamily: [`source-code-pro`],
        baseFontSize: (index ? `18px` : `16px`) as `${number}px`,
        baseLineHeight: 1.5,
        headerLineHeight: 1.25,
        bodyWeight: index ? h.patch : h.base,
        headerWeight: index ? h.patch : h.base,
        boldWeight: index ? h.patch : h.base,
      })
      let afterJSON = false
      let nestedStarted = false
      let nestedCompleted = false
      const compositions = new Set<string>()
      const everySnapshot =
        h.reenter === `all-snapshots-responsive` ||
        h.reenter === `all-snapshots-throwing-responsive`
      const throwing =
        h.reenter === `throwing-responsive` ||
        h.reenter === `all-snapshots-throwing-responsive`
      const compose = (tag: string) => {
        let innerAfterJSON = false
        class NestedTypography extends Typography {
          toJSON(options?: StylesheetOptions) {
            const rules = super.toJSON(options)
            innerAfterJSON = true
            return rules
          }
          fontStyle(...args: Parameters<Typography[`fontStyle`]>) {
            if (throwing && innerAfterJSON)
              throw Error(`intentional nested public fontStyle failure`)
            return super.fontStyle(...args)
          }
        }
        try {
          new NestedTypography({
            baseFontSize: `13px`,
            ...(typeof h.reenter === `string`
              ? {
                  responsive: {
                    breakpoints: [
                      { minWidth: 700, options: { baseFontSize: `14px` } },
                    ],
                  },
                }
              : {}),
          }).toString({ adapter: `radix`, scope: `.nested-${tag}` })
          nestedCompleted = !throwing
        } catch (error) {
          if (
            !throwing ||
            !(error instanceof Error) ||
            error.message !== `intentional nested public fontStyle failure`
          )
            throw error
          nestedCompleted = true
        }
        if (nestedCompleted) compositions.add(tag)
      }
      // Each authored theme keeps the ordinary public method results. The
      // wrapper composes one nested public emission after that theme's toJSON;
      // it does not inspect hooks or schedule by an internal callback count.
      class ComposedTypography extends Typography {
        get responsiveVariants(): Typography[`responsiveVariants`] {
          const variants = super.responsiveVariants
          if (!everySnapshot) return variants
          return variants.map((variant, index) => {
            const theme = variant.theme
            const json = theme.toJSON.bind(theme)
            const font = theme.fontStyle.bind(theme)
            let ready = false
            let started = false
            theme.toJSON = (options?: StylesheetOptions) => {
              const rules = json(options)
              ready = true
              return rules
            }
            theme.fontStyle = (
              ...args: Parameters<Typography[`fontStyle`]>
            ) => {
              if (ready && !started) {
                started = true
                compose(`patch-${index}`)
              }
              return font(...args)
            }
            return variant
          })
        }
        toJSON(options?: StylesheetOptions) {
          const rules = super.toJSON(options)
          afterJSON = true
          return rules
        }
        fontStyle(...args: Parameters<Typography[`fontStyle`]>) {
          if (h.reenter && afterJSON && !nestedStarted) {
            nestedStarted = true
            compose(`base`)
          }
          return super.fontStyle(...args)
        }
      }
      const theme = new ComposedTypography(
        {
          ...scalarOptions(0),
          responsive: {
            ...(h.container ? { container: `article` } : {}),
            breakpoints: [{ minWidth: 600, options: scalarOptions(1) }],
          },
        },
        { fonts: codeAnchors }
      )
      const css = theme.toString({ adapter: `radix`, scope: `.actual` })
      await page.setContent(
        `<!doctype html><html lang="en"><style>${radixCSS}</style><style>.container{container:article / inline-size}</style><style>${css}</style><style id="scalar-css"></style><div class="container"><div class="actual radix-themes" data-is-root-theme="true" data-typography-scope>${roles}</div></div><div class="scalar radix-themes" data-is-root-theme="true" data-typography-scope>${roles}</div>`
      )
      const frames: Frame[] = []
      for (const selected of model(h)) {
        await page.setViewportSize({
          width: h.container ? 1200 : selected.width,
          height: 1000,
        })
        await page.locator(`.container`).evaluate((element, width) => {
          ;(element as HTMLElement).style.width = `${width}px`
        }, selected.width)
        const scalar = new Typography(scalarOptions(selected.index), {
          fonts: codeAnchors,
        }).toString({ adapter: `radix`, scope: `.scalar` })
        await page.locator(`#scalar-css`).evaluate((element, css) => {
          element.textContent = css
        }, scalar)
        frames.push(
          await page.evaluate(
            ({ width, properties }) => {
              const collect = (root: string) =>
                [
                  ...document.querySelectorAll(
                    `${root} :is(.rt-Text,.rt-Heading,.rt-Button,code,strong,em)`
                  ),
                ].map((element) => {
                  const style = getComputedStyle(element)
                  return properties.map((property) =>
                    style.getPropertyValue(property)
                  )
                })
              return {
                width,
                weight: getComputedStyle(
                  document.querySelector(`.actual .probe-body`)!
                ).fontWeight,
                actual: collect(`.actual`),
                scalar: collect(`.scalar`),
              }
            },
            { width: selected.width, properties }
          )
        )
      }
      observe(`resized`, {
        frames,
        nested: nestedCompleted,
        compositions: [...compositions],
      })
    } catch (error) {
      observe(`resized`, { error: String(error) })
    } finally {
      await page.close()
    }
  },
  check: (_h, trace, expected) => {
    const result = trace[0]?.value as { error?: string; frames?: Frame[] }
    const fail = (message: string) =>
      violation(`resized`, message, `active native source evidence`)
    if (result?.error || result?.frames?.length !== expected.length)
      return fail(`receiving:${JSON.stringify(result)}`)
    for (const [index, frame] of result.frames.entries()) {
      if (frame.weight !== String(expected[index].weight))
        return fail(
          `body weight ${frame.width}:${frame.weight} != ${expected[index].weight}`
        )
      if (frame.actual.length !== frame.scalar.length)
        return fail(`sample count ${frame.width}`)
      for (let i = 0; i < frame.actual.length; i++)
        for (let j = 0; j < properties.length; j++) {
          const a = frame.actual[i][j],
            b = frame.scalar[i][j]
          if (
            a !== b &&
            !(
              a.endsWith(`px`) &&
              b.endsWith(`px`) &&
              Math.abs(parseFloat(a) - parseFloat(b)) < 0.02
            )
          )
            return fail(`${frame.width}/${i}/${properties[j]}:${a} != ${b}`)
        }
    }
    return pass
  },
  calibrations: [
    {
      name: `missing active weight on both paths`,
      law: `active native source evidence`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((observation) => {
          const value = structuredClone(observation.value) as {
            frames: Frame[]
          }
          value.frames[3].weight = `400`
          return { ...observation, value }
        }),
    },
  ],
})
