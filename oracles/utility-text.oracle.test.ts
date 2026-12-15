/**
 * A Tailwind text utility on an element the theme styles renders at the
 * theme's step for that utility.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-15: the
 * shadcn/Tailwind adapter maps utilities. It emits unlayered `.text-*` rules
 * with the class's weight, which set the theme's size, line height and trim
 * for that step on the elements the theme styles, so the author's utility
 * wins and the text still follows the theme. (Tailwind's utilities sit in
 * `@layer utilities`; unlayered element rules beat any layer, so without the
 * mapping a `<p class="text-sm">` in a scope took the body role.)
 *
 * ```ts
 * createShadcnThemeOptions(theme) // → <p class="text-sm"> = <span class="text-sm">
 * ```
 * For each Tailwind 4 text utility, inside a shadcn-adapter scope:
 * - on p, li, ul, ol and blockquote the font size and line height equal the
 *   same utility's on a body span in the scope, which no element rule
 *   reaches (the utility-integration law checks that span's step);
 * - on h1, h2 and h3 the font size equals the same utility's on a span inside
 *   a plain heading of that level, which carries the heading face's family,
 *   weight and normalization at the step, and the line height equals the
 *   body span's. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-15:
 *   a heading with a .text-* utility gets its heading face's normalization of
 *   that step; every role normalizes its own face.
 *
 * Two themes; Chromium, Firefox and WebKit on macOS and Linux Chrome. Only
 * the unprefixed utilities; responsive prefixes share the rule shape. The
 * step's trim is emitted with it but not measured here.
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  closeUtilityText,
  elementRuleWins,
  renderUtilityText,
  styledTags,
  textUtilities,
  themes,
  type UtilityTextPlan,
  type UtilityTextReading,
  headingTags,
} from "./utility-text-driver"

const enumerated: UtilityTextPlan[] = themes.flatMap((_, theme) =>
  textUtilities.map((_, utility) => ({ utility, theme }))
)
const states = [
  ...textUtilities.map((u) => `text-${u}`),
  ...themes.map((_, i) => `theme-${i}`),
]
const law = `utilities follow the theme`
afterAll(closeUtilityText)
oracleProperty<UtilityTextPlan, null>({
  id: `utility-text-steps`,
  owns: [`src/typography/shadcn.ts`],
  law: {
    statement: `Inside a shadcn-adapter scope, every Tailwind text utility gives p, li, ul, ol and blockquote the font size and line height it gives a body span in the scope, and gives h1, h2 and h3 the font size it gives a span carrying that heading's face and the body span's line height.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-15: the shadcn/Tailwind adapter emits unlayered .text-* rules with the class's weight that set the theme's size, line height and trim for that step on the elements the theme styles, so the author's utility wins and the text still follows the theme. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-15: a heading with a .text-* utility gets its heading face's normalization of that step; every role normalizes its own face.`,
    limits: `Unprefixed Tailwind 4 text utilities, five element roles, two themes. Trim is not measured; responsive prefixes and leading-* utilities are not covered.`,
  },
  histories: { enumerated, states },
  model: () => null,
  reached: (h) => [`text-${textUtilities[h.utility]}`, `theme-${h.theme}`],
  driver: async (h, observe) => observe(`mounted`, await renderUtilityText(h)),
  check: (_h, trace) => {
    const o = trace[0]?.value as
      | { ok: boolean; errors: string[]; reading?: UtilityTextReading }
      | undefined
    const fail = (s: string) => violation(`mounted`, s, law)
    if (!o?.ok || !o.reading || o.errors.length)
      return fail(`receiving failed: ${JSON.stringify(o?.errors)}`)
    const { reference, styled, headingReference } = o.reading
    const near = (a: number, b: number) =>
      Number.isFinite(a) && Math.abs(a - b) < 0.05
    for (const tag of styledTags) {
      const t = styled[tag]
      if (!t) return fail(`${tag} missing`)
      const heading = (headingTags as readonly string[]).includes(tag),
        size = heading ? headingReference[tag]?.size : reference.size
      if (size === undefined) return fail(`${tag} heading reference missing`)
      if (!near(t.size, size) || !near(t.line, reference.line))
        return fail(
          `${tag} ${JSON.stringify(t)} != utility step size ${size}, line ${reference.line}`
        )
    }
    return pass
  },
  timeout: 120000,
  calibrations: [
    {
      // A heading takes the body face's physical size for the step.
      name: `heading at the body span's size`,
      law,
      history: { enumerated: 1 },
      corrupt: (trace) =>
        trace.map((item) => {
          const o = structuredClone(item.value) as {
            reading: UtilityTextReading
          }
          o.reading.styled.h1 = {
            ...o.reading.styled.h1,
            size: o.reading.reference.size,
          }
          return { ...item, value: o }
        }),
    },
    {
      name: `the element rule wins over the utility`,
      law,
      history: { enumerated: 1 },
      driver: async (h, observe) =>
        observe(`mounted`, await renderUtilityText(h, elementRuleWins)),
    },
  ],
})
