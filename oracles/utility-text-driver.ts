import { createRequire } from "node:module"

import path from "node:path"
import fs from "node:fs"
import { launchReceivingBrowser } from "./browser-launch"
import { Typography, verticalProfiles } from "../src/typography/typography"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"

/** Tailwind 4's text utilities. */
export const textUtilities = [
  `xs`,
  `sm`,
  `base`,
  `lg`,
  `xl`,
  `2xl`,
  `3xl`,
  `4xl`,
  `5xl`,
  `6xl`,
  `7xl`,
  `8xl`,
  `9xl`,
] as const
/** Elements the theme styles as text roles. */
export const styledTags = [
  `p`,
  `li`,
  `ul`,
  `ol`,
  `blockquote`,
  `h1`,
  `h2`,
  `h3`,
] as const
export const headingTags = [`h1`, `h2`, `h3`] as const
export const themes = [
  { size: 16, leading: 1.5, family: `inter`, profile: `regular` },
  { size: 19, leading: 1.35, family: `work-sans`, profile: `extended` },
] as const
export interface UtilityTextPlan {
  utility: number
  theme: number
}
export type Text = { size: number; line: number }
export interface UtilityTextReading {
  /** The utility on an element the theme does not style: its step. */
  reference: Text
  /** The same utility on each styled element. */
  styled: Record<string, Text>
  /**
   * The same utility on a span inside each plain heading: it carries that
   * heading face's family, weight and normalization at the step, and no
   * element rule reaches it.
   */
  headingReference: Record<string, Text>
}

const require = createRequire(
  new URL(`../example/package.json`, import.meta.url)
)
const browser = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
let tailwind: Promise<string> | undefined
function tailwindCSS() {
  tailwind ??= (async () => {
    const { compile } = require(`tailwindcss`) as {
      compile: (
        css: string,
        options: {
          loadStylesheet: (
            id: string,
            base: string
          ) => Promise<{ path: string; base: string; content: string }>
        }
      ) => Promise<{ build: (candidates: string[]) => string }>
    }
    const compiled = await compile(`@import "tailwindcss/index.css";`, {
      loadStylesheet: async (id, base) => {
        const file = id.startsWith(`.`)
          ? path.resolve(base, id)
          : require.resolve(id)
        return {
          path: file,
          base: path.dirname(file),
          content: fs.readFileSync(file, `utf8`),
        }
      },
    })
    return compiled.build(textUtilities.map((u) => `text-${u}`))
  })()
  return tailwind
}
async function initialize(owner: HistoryOwner) {
  const b = await browser.get()
  owner.check()
  const p = await owner.own(
    await b.newPage({ viewport: { width: 1000, height: 1000 } })
  )
  await p.setContent(`<!doctype html><html lang="en"><body></body></html>`)
  await p.evaluate(
    async (sources) => {
      for (const s of sources) {
        const f = await new FontFace(
          s.family,
          `url(data:font/woff2;base64,${s.base64})`,
          { weight: String(s.weight), style: s.style }
        ).load()
        document.fonts.add(f)
      }
      await document.fonts.ready
    },
    codeFontSources().filter((s) => [`inter`, `work-sans`].includes(s.family))
  )
  return p
}
/** The calibration's defect: the theme's body element rule wins anyway. */
export function elementRuleWins(t: Typography) {
  const json = t.toJSON({ scope: `.utility-scope` }) as Record<
    string,
    Record<string, string>
  >
  const key = Object.keys(json).find((k) =>
    /^:where\(\.utility-scope\) p:where\(/.test(k)
  )
  if (!key) throw Error(`body element rule not found`)
  const { "font-size": size, "line-height": line } = json[key]
  return `.utility-scope :is(${styledTags.join(`, `)})[class]{font-size:${size}!important;line-height:${line}!important}`
}
export async function renderUtilityText(
  h: UtilityTextPlan,
  inject: (t: Typography) => string = () => ``
): Promise<{ ok: boolean; errors: string[]; reading?: UtilityTextReading }> {
  const errors: string[] = []
  try {
    return await histories.run(historySignal(), async (p, check) => {
      const s = themes[h.theme],
        t = new Typography(
          {
            baseFontSize: `${s.size}px`,
            baseLineHeight: s.leading,
            headerLineHeight: 1.1,
            scaleRatio: 2,
            bodyFontFamily: [s.family],
            headerFontFamily: [s.family],
            profile: verticalProfiles[s.profile],
          },
          { fonts: codeAnchors }
        ),
        packet = createShadcnThemeOptions(t, { className: `utility-scope` })
      if (packet.status !== `ready`) throw Error(`Unexpected unverified theme`)
      const u = `text-${textUtilities[h.utility]}`,
        styled = styledTags
          .map((tag) =>
            tag === `li`
              ? `<ul><li class="${u}" data-tag="li">Hgyp</li></ul>`
              : tag === `ul` || tag === `ol`
                ? `<${tag} class="${u}" data-tag="${tag}"><li>Hgyp</li></${tag}>`
                : `<${tag} class="${u}" data-tag="${tag}">Hgyp</${tag}>`
          )
          .join(``),
        headings = headingTags
          .map(
            (tag) =>
              `<${tag}><span class="${u}" data-heading-ref="${tag}">Hgyp</span></${tag}>`
          )
          .join(``)
      let reading: UtilityTextReading | undefined
      await withHistoryCleanup(
        async () => {
          reading = await p.evaluate(
            ({ html, css }) => {
              const host = document.createElement(`div`)
              host.id = `utility-text`
              host.innerHTML = `<style>${css}</style>${html}`
              document.body.append(host)
              const text = (el: Element) => {
                const c = getComputedStyle(el)
                return {
                  size: parseFloat(c.fontSize),
                  line: parseFloat(c.lineHeight),
                }
              }
              return {
                reference: text(host.querySelector(`[data-ref]`)!),
                styled: Object.fromEntries(
                  [...host.querySelectorAll(`[data-tag]`)].map((el) => [
                    el.getAttribute(`data-tag`)!,
                    text(el),
                  ])
                ),
                headingReference: Object.fromEntries(
                  [...host.querySelectorAll(`[data-heading-ref]`)].map((el) => [
                    el.getAttribute(`data-heading-ref`)!,
                    text(el),
                  ])
                ),
              }
            },
            {
              css: `${await tailwindCSS()}\n${packet.css}\n${inject(t)}`,
              html: `<div class="utility-scope" data-typography-scope><span class="${u}" data-ref>Hgyp</span>${styled}${headings}</div>`,
            }
          )
          check()
        },
        () =>
          p.evaluate(() => document.getElementById(`utility-text`)?.remove())
      )
      return { ok: true, errors, reading }
    })
  } catch (error) {
    return { ok: false, errors: [...errors, describeHistoryFailure(error)] }
  }
}
export async function closeUtilityText() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
