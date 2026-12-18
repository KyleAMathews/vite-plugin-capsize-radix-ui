import { launchReceivingBrowser } from "./browser-launch"
import { Typography, verticalProfiles } from "../src/typography/typography"
import { codeAnchors, codeFontSources } from "./code-font-inputs"
import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  describeHistoryFailure,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"

/** An author margin: unset (the engine's default) or a raw CSS length. */
export const marginValues = [null, 0, 3, 6, -4, 13] as const
export type Margin = (typeof marginValues)[number]
export interface Item {
  /** A flow block (p, h1, a two-line p) or a non-flow 10px div. */
  kind: `p` | `h1` | `p2` | `div`
  top: Margin
  bottom: Margin
}
export interface Theme {
  size: number
  leading: number
  ratio: number
  spacing: number
  profile: keyof typeof verticalProfiles
  /** The body and heading face (Inter unless given). */
  family?: `inter` | `work-sans`
}
export interface MarginPlan {
  theme: Theme
  layout: `block` | `flex` | `grid`
  items: Item[]
}
export interface Box {
  top: number
  bottom: number
  first: number | null
  last: number | null
  /** Computed margins, for rules that set them without a layout effect. */
  marginTop: number
  marginBottom: number
  fontSize: number
  lineHeight: number
  paddingTop: number
  paddingBottom: number
}
export interface MarginReading {
  /** The container's content-box top and bottom. */
  content: { top: number; bottom: number }
  items: Box[]
}

const browser = createBrowserHost(() => launchReceivingBrowser())
const histories = createBrowserHistory(initialize)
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
export function theme(
  t: Theme,
  extra: Record<string, unknown> = {}
): Typography {
  return new Typography(
    {
      baseFontSize: `${t.size}px`,
      baseLineHeight: t.leading,
      headerLineHeight: 1.1,
      scaleRatio: t.ratio,
      blockMarginBottom: t.spacing,
      bodyFontFamily: [t.family ?? `inter`],
      headerFontFamily: [t.family ?? `inter`],
      headerWeight: 400,
      profile: verticalProfiles[t.profile],
      ...extra,
    },
    { fonts: codeAnchors }
  )
}
const marker = `<i data-mark style="display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline"></i>`
const style = (top: Margin, bottom: Margin) =>
  [
    top === null ? `` : `margin-top:${top}px`,
    bottom === null ? `` : `margin-bottom:${bottom}px`,
  ]
    .filter(Boolean)
    .join(`;`)
export function itemHTML(item: Item) {
  const s = style(item.top, item.bottom)
  if (item.kind === `div`)
    return `<div data-item style="height:10px;${s}"></div>`
  const tag = item.kind === `h1` ? `h1` : `p`,
    lines =
      item.kind === `p2`
        ? `${marker}Agypqj<br>${marker}Agypqj`
        : `${marker}Agypqj`
  return `<${tag} data-item style="white-space:nowrap;${s}">${lines}</${tag}>`
}
/** Renders `body` inside a theme scope's padded container and reads it. */
export async function renderMargins(
  plan: { theme: Theme; layout: MarginPlan[`layout`] },
  body: string,
  css: string
): Promise<{ ok: boolean; errors: string[]; reading?: MarginReading }> {
  const errors: string[] = []
  try {
    return await histories.run(historySignal(), async (p, check) => {
      const layout =
        plan.layout === `block`
          ? `display:block`
          : plan.layout === `flex`
            ? `display:flex;flex-direction:column`
            : `display:grid`
      let reading: MarginReading | undefined
      await withHistoryCleanup(
        async () => {
          reading = await p.evaluate(
            ({ html, css }) => {
              const host = document.createElement(`div`)
              host.id = `author-margins`
              host.innerHTML = `<style>${css}</style>${html}`
              document.body.append(host)
              const c = host.querySelector(`[data-container]`)!,
                cs = getComputedStyle(c),
                cr = c.getBoundingClientRect()
              const items = [...host.querySelectorAll(`[data-item]`)].map(
                (el) => {
                  const r = el.getBoundingClientRect(),
                    marks = [...el.querySelectorAll(`[data-mark]`)].map(
                      (m) => m.getBoundingClientRect().top
                    )
                  const es = getComputedStyle(el)
                  return {
                    marginTop: parseFloat(es.marginTop),
                    marginBottom: parseFloat(es.marginBottom),
                    fontSize: parseFloat(es.fontSize),
                    lineHeight: parseFloat(es.lineHeight),
                    paddingTop: parseFloat(es.paddingTop),
                    paddingBottom: parseFloat(es.paddingBottom),
                    top: r.top,
                    bottom: r.bottom,
                    first: marks.length ? marks[0] : null,
                    last: marks.length ? marks[marks.length - 1] : null,
                  }
                }
              )
              return {
                content: {
                  top: cr.top + parseFloat(cs.paddingTop),
                  bottom: cr.bottom - parseFloat(cs.paddingBottom),
                },
                items,
              }
            },
            {
              css,
              html: `<div class="am" data-typography-scope style="width:600px"><div data-container style="${layout};padding:10px 0">${body}</div></div>`,
            }
          )
          check()
        },
        () =>
          p.evaluate(() => document.getElementById(`author-margins`)?.remove())
      )
      return { ok: true, errors, reading }
    })
  } catch (error) {
    return { ok: false, errors: [...errors, describeHistoryFailure(error)] }
  }
}
export async function closeMargins() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
