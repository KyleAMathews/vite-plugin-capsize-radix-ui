/**
 * This oracle owns the size of a `sub` or `sup` that is itself inline-code
 * text, checked on `Typography.toString()` CSS in a real browser. It owns the
 * reduced-code rule in `src/typography/code-styles.ts#createCodeStyles`.
 *
 * ```ts
 * new Typography(options, { fonts }).toString()
 * // → <code>… <sub class="rt-Strong">x</sub></code> has the font-size of <span class="rt-Strong">
 * ```
 *
 * Why would a tag change the size? `sub` and `sup` redefine the registered
 * `--type-code-<variant>-size` lengths as `1em × ratio`, so that code inside
 * them scales from the reduced text. When the `sub` is also code text, its own
 * `font-size` reads those lengths, and their `em` reads its `font-size`: a
 * cycle. Chromium and WebKit treat the cycle as invalid and inherit the
 * parent's size; Firefox resolves it, and differently by rule order.
 *
 * Reduced code: for every `sub` and `sup` that is inline-code text (a Radix or
 * MUI role class inside `code`), its computed `font-size` equals that of the
 * same element as a `span`, within 0.1px. It takes its sizes from the enclosing
 * code. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-30: option 1,
 * derive the sizes from the inherited value instead of a cycle.
 *
 * Histories enumerate both tags and the five role classes the code-text rule
 * names. The driver renders both elements in one document and reads their
 * computed `font-size`; the check compares the pair. Code inside a plain `sub`
 * keeps its reduced size; `code-rendering` owns that relationship.
 *
 * Limits: one theme (Inter body, Source Code Pro code, prepared CSS sources) and
 * the browser chosen by `ORACLE_BROWSER`; descendants of a code-text `sub` use
 * the enclosing code's sizes, which is not separately judged here.
 */
import fs from "node:fs"
import path from "node:path"
import { afterAll } from "vitest"
import { oracleProperty, pass, violation } from "@tanstack/oracles"
import { Typography } from "../src/typography/typography"
import { codeAnchors } from "./code-font-inputs"
import { launchReceivingBrowser } from "./browser-launch"
import { createBrowserHost } from "./browser-history"
import { tolerates } from "./css-lowering-driver"

// A crashed browser is relaunched by the next history (createBrowserHost).
const host = createBrowserHost(() => launchReceivingBrowser())
afterAll(() => host.close())

const roles = [
  `rt-Strong`,
  `rt-Em`,
  `rt-Text`,
  `rt-Heading`,
  `MuiTypography-root`,
]
const histories = ([`sub`, `sup`] as const).flatMap((tag) =>
  roles.map((role) => ({ tag, role }))
)
type History = (typeof histories)[number]
const css = new Typography(
  {
    bodyFontFamily: [`Inter`],
    codeFontFamily: [`Source Code Pro`],
    baseFontSize: `12px`,
  },
  {
    fonts: structuredClone(codeAnchors),
    // Prepared faces measure bold separately, so normal and bold code sizes
    // differ and the cycle is visible.
    preparedSources: JSON.parse(
      fs.readFileSync(
        path.resolve(`prototype/dist/demo/prepared-font-sources.json`),
        `utf8`
      )
    ).cssSources,
  }
).toString()

oracleProperty<History, null>({
  id: `code-reduced-consumer`,
  owns: [`src/typography/code-styles.ts#createCodeStyles`],
  law: {
    statement: `For every sub or sup that is inline-code text, its computed font-size equals that of the same element as a span, within 0.1px.`,
    authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-30: derive reduced code sizes from the inherited value instead of an em cycle (option 1).`,
    limits: `One theme; the engine chosen by ORACLE_BROWSER; descendants of a code-text sub are not separately judged.`,
  },
  histories: { enumerated: histories, states: [`sub`, `sup`] },
  label: (h) => `${h.tag}.${h.role}`,
  reached: (h) => [h.tag],
  model: () => null,
  driver: async (h, observe) => {
    const page = await (await host.get()).newPage()
    try {
      await page.setContent(
        `<!doctype html><html lang="en"><style>${css}</style><div class="typography" data-typography-scope><p>Text <code>code <${h.tag} id="reduced" class="${h.role}">x</${h.tag}> <span id="plain" class="${h.role}">x</span></code></p></div>`
      )
      observe(
        `sizes`,
        await page.evaluate(() => ({
          reduced: getComputedStyle(document.getElementById(`reduced`)!)
            .fontSize,
          plain: getComputedStyle(document.getElementById(`plain`)!).fontSize,
        }))
      )
    } finally {
      await page.close()
    }
  },
  check: (_h, trace) => {
    const s = trace[0]?.value as { reduced: string; plain: string }
    return s && tolerates(s.reduced, s.plain)
      ? pass
      : violation(
          `sizes`,
          `code-text ${s?.reduced} differs from the same element as a span (${s?.plain})`,
          `reduced code`
        )
  },
  calibrations: [
    {
      name: `cycle inherits the parent size`,
      law: `reduced code`,
      history: { enumerated: 0 },
      corrupt: (trace) => [
        {
          ...trace[0],
          value: { reduced: `12.4007px`, plain: `11.6915px` },
        },
      ],
    },
  ],
})
