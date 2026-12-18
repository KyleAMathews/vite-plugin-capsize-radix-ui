/**
 * Font-size grid: every font size the library writes literally sits on
 * Firefox's storage grid, and every element a literal sizes computes to exactly
 * that literal in every engine.
 *
 * ```ts
 * new Typography({ baseFontSize: `16px` })
 * // every literal font-size the library writes is on the grid, and each
 * // element it sizes computes to that literal
 * ```
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03 (final), with
 * two updates on 2026-12-07: the grid is current Firefox's (158+: 1/60px from
 * 0.1 to 1024px, else 10 significant bits), and "exactly" means within one
 * float32 step, the precision WebKit and Firefox store a size in (974/60px is
 * 16.233334px in WebKit).
 * 1. Snap every font size the library writes literally to Firefox's grid at
 *    generation time. Then every engine renders literal sizes identically.
 * 2. No runtime round() copies.
 * 3. Models of Firefox store computed sizes on the grid (firefoxStored); Chrome
 *    and WebKit models stay exact. No tolerance changes.
 * 4. Author overrides are out of scope.
 */
import { afterAll } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { codeAnchors } from "./code-font-inputs"
import * as current from "./css-lowering-current"
import type { LoweringModule } from "./css-lowering-baseline"
import { compile } from "./css-lowering-driver"
import { gridStep, offGrid } from "./font-size-grid-model"
import { launchReceivingBrowser } from "./browser-launch"
import type { Browser } from "playwright"

/** Radix's own stylesheet: its button and text sizes come from the library's --font-size tokens. */
const radixCss = fs.readFileSync(
  createRequire(path.resolve(`example/package.json`)).resolve(
    `@radix-ui/themes/styles.css`
  ),
  `utf8`
)

let browser: Browser | undefined
afterAll(async () => {
  await browser?.close()
})

const authority = `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-03 (final): every font size the library writes literally is snapped to Firefox's storage grid at generation time, so every engine renders it identically. Models of Firefox store computed sizes on that grid; Chrome and WebKit models stay exact. No round() copies; no tolerance is loosened; author overrides are out of scope. Decisions by Kyle Mathews, 2026-12-07: test against current Firefox and snap to its grid, 1/60px (Firefox 158+); a computed size within one float32 step of its literal is that literal.`

/** One float32 step at `px`: the precision WebKit and Firefox store a font size in. */
const float32Step = (px: number) =>
  2 ** (Math.floor(Math.log2(Math.abs(px))) - 23)

interface History {
  baseFontSize: number
  baseLineHeight: number
  headerLineHeight: number
  scaleRatio: number
}
const histories: History[] = [
  {
    baseFontSize: 16,
    baseLineHeight: 1.5,
    headerLineHeight: 1.2,
    scaleRatio: 1.25,
  },
  {
    baseFontSize: 16,
    baseLineHeight: 1.45,
    headerLineHeight: 1.1,
    scaleRatio: 1.2,
  },
  {
    baseFontSize: 18,
    baseLineHeight: 1.6,
    headerLineHeight: 1.25,
    scaleRatio: 1.333,
  },
  {
    baseFontSize: 20,
    baseLineHeight: 1.3,
    headerLineHeight: 1.1,
    scaleRatio: 1.5,
  },
]
const label = (h: History) =>
  `${h.baseFontSize}px/${h.baseLineHeight}/${h.headerLineHeight}x${h.scaleRatio}`

/** The fixture: headings, body, strong and em, code, and Radix size classes. */
const fixture = `<div id="frame" class="typography" data-typography-scope>
<h1 class="rt-Heading rt-r-size-9" data-block="display">Display</h1>
<h2 class="rt-Heading rt-r-size-6" data-block="heading">Heading</h2>
<h3 class="rt-Heading rt-r-size-4" data-block="subheading">Subheading</h3>
<p class="rt-Text rt-r-size-3" data-block="body">Body with <strong>strong</strong>, <em>emphasis</em> and <code>code</code>.</p>
<p class="rt-Text rt-r-size-1" data-block="small">Small text</p>
<pre class="rt-Code rt-r-size-2" data-block="pre">const x = 1</pre>
<button class="rt-reset rt-BaseButton rt-r-size-2 rt-variant-solid" data-control="button">Continue</button>
<div class="rt-TextFieldRoot rt-r-size-2" data-control="field"><input class="rt-reset rt-TextFieldInput" value="Field"></div>
</div>`

function themeCss(h: History) {
  const options = {
    baseFontSize: `${h.baseFontSize}px`,
    baseLineHeight: h.baseLineHeight,
    headerLineHeight: h.headerLineHeight,
    scaleRatio: h.scaleRatio,
    codeFontFamily: [`Source Code Pro`, `monospace`],
    bodyWeight: 400,
    paragraphSeparation: { mode: `gap` as const },
    profile: {},
  }
  return compile(
    current as unknown as LoweringModule,
    {
      options,
      history: {
        adapter: `radix`,
        className: `typography`,
        density: 1,
        normalization: `css`,
      },
    } as never,
    codeAnchors
  ).css
}

/** Every px literal the emitted CSS gives a font size: `font-size` and `--*size*` custom properties. */
function emittedLiterals(css: string) {
  return [
    ...css.matchAll(
      /(?<![\w-])(font-size|--[\w-]*size[\w-]*)\s*:\s*(-?[\d.]+)px/g
    ),
  ].map((m) => ({ name: m[1], value: Number(m[2]) }))
}

interface Element {
  /** The computed font-size in px. */
  computed: number
  /** The literal px sizes declared on the element's matching rules; empty when any matching rule declares a non-literal size or none declares one. */
  literals: number[]
}

/** Every element's computed size and its literal declarations, in document order. */
async function elementsOf(css: string): Promise<Record<string, Element>> {
  browser ??= await launchReceivingBrowser()
  const page = await browser.newPage()
  try {
    await page.setContent(
      `<!doctype html><html lang="en"><head><style>${radixCss}</style><style id="typography">${css}</style></head><body style="margin:0">${fixture}</body></html>`
    )
    return await page.evaluate(() => {
      // The library's own sheet: Radix's rules are not library literals. Each
      // rule's elements come from document.querySelectorAll, which resolves
      // :scope against the document as the stylesheet does.
      const library = document.getElementById(`typography`) as HTMLStyleElement
      const matched = new Map<
        Element,
        { literals: number[]; relative: boolean }
      >()
      const literal = (value: string) =>
        /^-?[\d.]+px$/.test(value) ? parseFloat(value) : null
      const visit = (list: CSSRuleList) => {
        for (const rule of Array.from(list)) {
          const selector = (rule as CSSStyleRule).selectorText
          if (selector !== undefined) {
            const value = (rule as CSSStyleRule).style
              .getPropertyValue(`font-size`)
              .trim()
            if (value) {
              let elements: Element[] = []
              try {
                elements = Array.from(document.querySelectorAll(selector))
              } catch {
                // An unsupported selector matches nothing in this engine.
              }
              for (const el of elements) {
                const entry = matched.get(el) ?? {
                  literals: [],
                  relative: false,
                }
                const px = literal(value)
                if (px === null) entry.relative = true
                else entry.literals.push(px)
                matched.set(el, entry)
              }
            }
          }
          const nested = (rule as CSSGroupingRule).cssRules
          if (nested) visit(nested)
        }
      }
      visit(library.sheet!.cssRules)
      return Object.fromEntries(
        [...document.querySelectorAll(`#frame, #frame *`)].map((el, i) => {
          const element = el as HTMLElement
          const id =
            element.dataset.block ??
            element.dataset.control ??
            `${i}:${element.tagName.toLowerCase()}`
          const entry = matched.get(element)
          return [
            id,
            {
              computed: parseFloat(getComputedStyle(element).fontSize),
              literals: entry && !entry.relative ? entry.literals : [],
            },
          ]
        })
      )
    })
  } finally {
    await page.close()
  }
}

interface Compared {
  emitted: { name: string; value: number }[]
  elements: Record<string, Element>
}

oracleProperty({
  id: `font-size-grid`,
  owns: [`src/typography/typography.ts#Typography`],
  law: {
    statement: `Every font size the library writes literally (font-size and --size custom properties with px values) is on current Firefox's storage grid: 1/60px from 0.1 to 1024px, else 2^(floor(log2 size) - 9) px. And every element a literal sizes computes to one of its literal declarations, within one float32 step, in every engine.`,
    authority,
    limits: `Chromium, Firefox and WebKit engines on a fixture of headings, body with strong and em, code and pre, a button and a text field, and Radix size classes. Only literal sizes are checked for equality; calc products and author overrides are not library literals and are out of scope. Passing shows the library's literals sit on Firefox's grid, not that the browser's calc products do.`,
  },
  histories: { enumerated: histories, states: [`compared`] },
  reached: () => [`compared`],
  model: () => ({ gridStep }),
  label,
  driver: async (h, observe) => {
    const css = themeCss(h)
    const compared: Compared = {
      emitted: emittedLiterals(css),
      elements: await elementsOf(css),
    }
    observe(`compared`, compared)
  },
  check: (h, trace) => {
    const compared = trace.find((t) => t.checkpoint === `compared`)?.value as
      | Compared
      | undefined
    if (!compared || Object.keys(compared.elements).length === 0)
      return violation(`compared`, `missing observation`, `font-size grid`)
    for (const { name, value } of compared.emitted) {
      const off = offGrid(value)
      if (off > 1e-6)
        return violation(
          `compared`,
          `${label(h)}: ${name} literal ${value}px is ${off.toFixed(4)}px off the ${gridStep(value)}px grid`,
          `font-size grid`,
          { actual: value }
        )
    }
    for (const [id, el] of Object.entries(compared.elements)) {
      if (el.literals.length === 0) continue
      const matched = el.literals.some(
        (px) => Math.abs(px - el.computed) <= Math.max(1e-6, float32Step(px))
      )
      if (!matched || !Number.isFinite(el.computed))
        return violation(
          `compared`,
          `${label(h)}: ${id} computes ${el.computed}px, not one of its literals ${el.literals.join(`, `)}px`,
          `font-size grid`,
          { actual: el.computed, expected: el.literals[0] }
        )
    }
    return pass
  },
  calibrations: [
    {
      name: `an off-grid emitted literal`,
      law: `font-size grid`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) =>
          t.checkpoint === `compared`
            ? {
                ...t,
                value: {
                  ...(t.value as Compared),
                  emitted: [
                    ...(t.value as Compared).emitted,
                    { name: `font-size`, value: 16.03 },
                  ],
                },
              }
            : t
        ),
    },
    {
      // Restated by decision by Kyle Mathews (GitHub KyleAMathews),
      // 2026-12-12: with measured faces, prose and code sizes are relative
      // calc products, so this fixture may hold no literal-sized element;
      // the corruption plants one computing off its literal, which the check
      // must report.
      name: `a literal element computing off its literal`,
      law: `font-size grid`,
      history: { enumerated: 0 },
      corrupt: (trace) =>
        trace.map((t) => {
          if (t.checkpoint !== `compared`) return t
          const value = t.value as Compared
          const elements = { ...value.elements }
          const id =
            Object.keys(elements).find(
              (k) => elements[k].literals.length > 0
            ) ?? Object.keys(elements)[0]!
          elements[id] = {
            literals: [16],
            computed: elements[id].computed + 1 / 64,
          }
          return { ...t, value: { ...value, elements } }
        }),
    },
  ],
  timeout: 300000,
})
