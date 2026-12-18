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

export interface Theme {
  size: number
  leading: number
  ratio: number
  spacing: number
  profile: keyof typeof verticalProfiles
  /** The body and heading face (Inter unless given). */
  family?: `inter` | `work-sans`
}
export interface ContainerPlan {
  theme: Theme
  /** The container's font-size override as a fraction of the inherited size. */
  override: number
  /** A container inside the container: once per container, never per role. */
  nested?: boolean
}
export type ElementName =
  | `p`
  | `ul`
  | `li`
  | `nestedLi`
  | `code`
  | `strong`
  | `pre`
  | `preRoot`
  | `h1`
  | `outside`
  | `outsideH1`
export interface Reading {
  fontSize: number
  lineHeight: number
  marginTop: number
  marginBottom: number
  paddingTop: number
  paddingBottom: number
  top: number
  height: number
  /** First and last baseline marks, relative to the element's top. */
  first: number | null
  last: number | null
}
export interface Render {
  ok: boolean
  errors: string[]
  scenario?: Record<ElementName, Reading>
  reference?: Record<ElementName, Reading>
  /** Line-box gap from the paragraph to the list, scenario and reference. */
  gap?: { scenario: number; reference: number }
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
export function theme(t: Theme, size = t.size): Typography {
  return new Typography(
    {
      baseFontSize: `${size}px` as const,
      baseLineHeight: t.leading,
      headerLineHeight: 1.1,
      scaleRatio: t.ratio,
      blockMarginBottom: t.spacing,
      bodyFontFamily: [t.family ?? `inter`],
      headerFontFamily: [t.family ?? `inter`],
      headerWeight: 400,
      profile: verticalProfiles[t.profile],
    },
    { fonts: codeAnchors }
  )
}
const marker = `<i data-mark style="display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline"></i>`
/** The one document shape, with or without the container wrapper. */
function body(withContainer: boolean, plan: ContainerPlan) {
  const percent = plan.override * 100
  const wrap = (inner: string) =>
    withContainer
      ? `<div class="toc" style="font-size:${percent}%">${
          plan.nested
            ? `<div class="toc" style="font-size:${percent}%">${inner}</div>`
            : inner
        }</div>`
      : inner
  // A pre directly in the container and one beside it: typography.js sized
  // code absolutely (adjustFontSizeTo("85%") of the base size), so block code
  // follows a container override only through a surrounding prose role.
  const rootPre = `<pre data-el="preRoot">${marker}Agypqj</pre>`
  return (
    wrap(
      [
        `<p data-el="p">${marker}Agypqj <code data-el="code">Agypqj</code> <strong data-el="strong">Agypqj</strong></p>`,
        `<ul data-el="ul"><li data-el="li">${marker}Agypqj<ul data-el="nested"><li data-el="nestedLi">${marker}Agypqj</li></ul></li><li>${marker}Agypqj</li></ul>`,
        `<pre data-el="pre">${marker}Agypqj</pre>`,
        `<h1 data-el="h1">${marker}Agypqj</h1>`,
      ].join(``)
    ) + rootPre
  )
}
const outside = `<p data-el="outside">${marker}Agypqj</p><h1 data-el="outsideH1">${marker}Agypqj</h1>`
/** Renders the contained scenario and the theme compiled at the inherited size. */
export async function renderContainerSize(
  plan: ContainerPlan,
  scenarioCSS: string,
  referenceCSS: string
): Promise<Render> {
  const errors: string[] = []
  try {
    return await histories.run(historySignal(), async (p, check) => {
      let scenario: Record<ElementName, Reading> | undefined
      let reference: Record<ElementName, Reading> | undefined
      let gap: { scenario: number; reference: number } | undefined
      await withHistoryCleanup(
        async () => {
          const mounted = await p.evaluate(
            (docs) => {
              const readRoot = (root: Element) => {
                const elements: Record<string, unknown> = {}
                for (const el of root.querySelectorAll(`[data-el]`)) {
                  const r = el.getBoundingClientRect(),
                    marks = [...el.querySelectorAll(`[data-mark]`)].map(
                      (m) => m.getBoundingClientRect().top
                    ),
                    es = getComputedStyle(el)
                  elements[el.getAttribute(`data-el`)!] = {
                    fontSize: parseFloat(es.fontSize),
                    lineHeight: parseFloat(es.lineHeight),
                    marginTop: parseFloat(es.marginTop),
                    marginBottom: parseFloat(es.marginBottom),
                    paddingTop: parseFloat(es.paddingTop),
                    paddingBottom: parseFloat(es.paddingBottom),
                    top: r.top,
                    height: r.height,
                    first: marks.length ? marks[0] - r.top : null,
                    last: marks.length ? marks[marks.length - 1] - r.top : null,
                  }
                }
                return elements
              }
              const readings: Record<
                string,
                { elements: Record<string, unknown>; gap: number | null }
              > = {}
              for (const [id, doc] of Object.entries(docs)) {
                const host = document.createElement(`div`)
                host.id = id
                host.innerHTML = `<style>${doc.css}</style>${doc.html}`
                document.body.append(host)
                const root = host.querySelector(`[data-typography-scope]`)!
                const elements = readRoot(root)
                // The uncontained siblings are inside the scope root, beside
                // the container.
                for (const name of [`outside`, `outsideH1`]) {
                  const el = root.querySelector(`[data-el="${name}"]`)
                  if (el) elements[name] = readRoot(el.parentElement!)[name]
                }
                const pEl = root.querySelector(`[data-el="p"]`),
                  ulEl = root.querySelector(`[data-el="ul"]`)
                readings[id] = {
                  elements,
                  gap:
                    pEl && ulEl
                      ? ulEl.getBoundingClientRect().top -
                        pEl.getBoundingClientRect().bottom
                      : null,
                }
              }
              return readings
            },
            {
              scenario: {
                css: scenarioCSS,
                html: `<div class="cs" data-typography-scope style="width:600px">${body(true, plan)}${outside}</div>`,
              },
              reference: {
                css: referenceCSS,
                html: `<div class="cs" data-typography-scope style="width:600px">${body(false, plan)}</div>`,
              },
            }
          )
          scenario = JSON.parse(
            JSON.stringify(mounted.scenario.elements)
          ) as Record<ElementName, Reading>
          reference = JSON.parse(
            JSON.stringify(mounted.reference.elements)
          ) as Record<ElementName, Reading>
          if (mounted.scenario.gap !== null && mounted.reference.gap !== null)
            gap = {
              scenario: mounted.scenario.gap,
              reference: mounted.reference.gap,
            }
          check()
        },
        () =>
          p.evaluate(() => {
            for (const id of [`scenario`, `reference`])
              document.getElementById(id)?.remove()
          })
      )
      return { ok: true, errors, scenario, reference, gap }
    })
  } catch (error) {
    return { ok: false, errors: [...errors, describeHistoryFailure(error)] }
  }
}
export async function closeContainerSize() {
  await withHistoryCleanup(
    () => histories.close(),
    () => browser.close()
  )
}
