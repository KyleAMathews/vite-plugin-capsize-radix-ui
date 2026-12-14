/**
 * Widget lists inside `.typography` follow the theme without taking prose list
 * layout.
 *
 * Principle, quoted from Kyle Mathews (GitHub KyleAMathews): "the point of
 * this library is that you setup your typography settings somewhere and then
 * everything follows it". Decision by Kyle Mathews (GitHub KyleAMathews),
 * 2026-12-14: prose layout (list indent, markers, list-item margins, the
 * list's outer trim) is for content lists, not widgets; a component's text
 * still follows the theme, through its adapter, or by inheritance when there
 * is no adapter.
 *
 * ```ts
 * createMuiThemeOptions(theme, { className }) // → a Menu's items take body1
 * theme.toString({ scope }) // → <ul role="listbox"> items inherit body text
 * ```
 * A MUI Menu (role="menu") and an unstyled list with each ARIA widget role
 * (menu, menubar, listbox, tree, tablist, radiogroup, grid, toolbar) render in
 * the scope. Each item's text has the family, size and line height the theme
 * gives that role: MUI's adapter variant (body1, as a MUI Typography in the
 * same scope receives it) or inherited body text (a `p` in the same scope).
 * The list and its items keep the layout they have outside any scope, and a
 * nested scope as the list's last line keeps the height it has alone, so the
 * outer theme's list trim cannot reach it.
 *
 * Chromium, Firefox and WebKit on macOS; two themes; finite role table.
 * Styled widget libraries' own list CSS and arbitrary author CSS are outside
 * the law.
 */
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import {
  closeWidgetList,
  proseListOnWidgets,
  renderWidgetList,
  themes,
  widgetRoles,
  type WidgetPlan,
} from "./widget-list-driver"
import type { WidgetReading } from "./widget-list-fixture"

const enumerated: WidgetPlan[] = themes.flatMap((_, theme) => [
  { host: `mui` as const, role: 0, theme },
  ...widgetRoles.map((_, role) => ({ host: `aria` as const, role, theme })),
])
const states = [
  `host-mui`,
  `host-aria`,
  ...widgetRoles.map(([r]) => `role-${r}`),
  ...themes.map((_, i) => `theme-${i}`),
]
// The authored reference line box; the face's normalized size is measured.
const model = (h: WidgetPlan) => ({
  line: themes[h.theme].size * themes[h.theme].leading,
})
const law = `widget lists follow the theme`
afterAll(closeWidgetList)
oracleProperty<WidgetPlan, ReturnType<typeof model>>({
  id: `widget-list-theme`,
  owns: [
    `src/typography/prose-styles.ts#createProseStyles`,
    `src/typography/block-flow.ts`,
    `src/typography/mui.ts`,
  ],
  law: {
    statement: `Inside .typography, every widget list's item text has the family, size and line height the theme gives its role (MUI's adapter variant, or inherited body text), the list and its items keep their layout outside any scope, and a nested scope as its last line keeps its own height.`,
    authority: `Kyle Mathews (GitHub KyleAMathews): "the point of this library is that you setup your typography settings somewhere and then everything follows it". Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-14: prose layout (list indent, markers, list-item margins, the list's outer trim) is for content lists, not widgets; a component's text follows the theme through its adapter, or by inheritance without one.`,
    limits: `MUI Menu and unstyled ARIA widget lists (eight roles), two themes, macOS engines. Styled widget libraries' own list CSS and author CSS are not covered.`,
  },
  histories: { enumerated, states },
  model,
  reached: (h) => [
    `host-${h.host}`,
    ...(h.host === `aria` ? [`role-${widgetRoles[h.role][0]}`] : []),
    `theme-${h.theme}`,
  ],
  driver: async (h, observe) => observe(`mounted`, await renderWidgetList(h)),
  check: (h, trace, m) => {
    const o = trace[0]?.value as
      | { ok: boolean; errors: string[]; reading?: WidgetReading }
      | undefined
    const fail = (s: string) => violation(`mounted`, s, law)
    if (!o?.ok || !o.reading || o.errors.length)
      return fail(`receiving failed: ${JSON.stringify(o?.errors)}`)
    const r = o.reading
    const near = (a: number, b: number) =>
      Number.isFinite(a) && Math.abs(a - b) < 0.05
    // Premise: the reference role has the authored line box.
    if (!near(r.reference.line as number, m.line))
      return fail(
        `reference role line ${r.reference.line} != authored ${m.line}`
      )
    if (r.items.length !== 2) return fail(`items missing`)
    for (const [i, item] of r.items.entries())
      if (
        item.family !== r.reference.family ||
        !near(item.size as number, r.reference.size as number) ||
        !near(item.line as number, r.reference.line as number)
      )
        return fail(
          `item ${i} text ${JSON.stringify(item)} != theme role ${JSON.stringify(r.reference)}`
        )
    if (JSON.stringify(r.layout.scoped) !== JSON.stringify(r.layout.control))
      return fail(
        `widget list layout ${JSON.stringify(r.layout.scoped)} != outside any scope ${JSON.stringify(r.layout.control)}`
      )
    if (!near(r.nested.scoped, r.nested.solo))
      return fail(
        `nested scope height ${r.nested.scoped} != alone ${r.nested.solo}`
      )
    return pass
  },
  timeout: 120000,
  calibrations: [
    {
      name: `widget list takes prose list styles`,
      law,
      history: { enumerated: 1 },
      driver: async (h, observe) =>
        observe(`mounted`, await renderWidgetList(h, proseListOnWidgets)),
    },
    {
      name: `MUI Menu takes prose list styles`,
      law,
      history: { enumerated: 0 },
      driver: async (h, observe) =>
        observe(`mounted`, await renderWidgetList(h, proseListOnWidgets)),
    },
  ],
})
