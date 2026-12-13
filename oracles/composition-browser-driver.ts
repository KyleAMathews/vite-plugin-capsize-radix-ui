import { launchReceivingBrowser } from "./browser-launch"
import { scale as appearanceScale } from "./apparent-size-model"

import {
  createBrowserHistory,
  createBrowserHost,
  withHistoryCleanup,
  type HistoryOwner,
} from "./browser-history"
import { historySignal } from "./browser-test-scope"
import { fontSources, outlineAnchor } from "./font-fixtures"
export type CompositionNode =
  | { kind: `paragraph`; lines: number }
  | { kind: `bare-quote`; lines: number }
  | { kind: `bare-list`; lines: number }
  | { kind: `quote`; children: CompositionNode[] }
  | { kind: `list`; items: CompositionNode[][] }
export interface CompositionHistory {
  size: number
  leading: number
  ratio: number
  spacing: number
  inset: number
  above: number
  below: number
  bleed: number
  font: string
  shape: `paragraphs` | `heading` | `nested` | `tree` | `flow`
  tree?: CompositionNode[]
}
const host = createBrowserHost(() =>
  launchReceivingBrowser(
    process.env.COMPOSITION_BROWSER ?? process.env.ORACLE_BROWSER
  )
)
async function initialize(owner: HistoryOwner) {
  const browser = await host.get()
  owner.check()
  const p = await owner.own(
    await browser.newPage({ viewport: { width: 1200, height: 1500 } })
  )
  await p.setContent(
    `<!doctype html><html lang="en"><style>body{margin:0}</style><div id="mount"></div>`
  )
  await p.evaluate(async (sources) => {
    for (const s of sources)
      document.fonts.add(
        await new FontFace(
          s.family,
          `url(data:font/woff2;base64,${s.base64})`,
          { weight: String(s.weight) }
        ).load()
      )
    await document.fonts.ready
  }, fontSources())
  return p
}
const histories = createBrowserHistory(initialize)
export async function renderComposition(
  css: string,
  h: CompositionHistory,
  signal = historySignal()
) {
  return histories.run(signal, async (p) =>
    p.evaluate(
      async ({ css, h, expectedScale }) => {
        const loaded = await document.fonts.load(
          `400 16px "` + h.font + `"`,
          `Agypqj Åë`
        )
        if (!loaded.length)
          throw new Error(`Composition fixture font is not loaded: ` + h.font)
        const marker = `<span data-baseline style="display:inline;font:0px/0 Inter;font-size-adjust:none;vertical-align:baseline"></span>`
        const lines = `${marker}Agypqj Åë<br>${marker}Second line gjpqy`
        const textLines = (count: number) =>
          Array.from({ length: count }, () => `${marker}Agypqj Åë`).join(`<br>`)
        const renderNode = (node: CompositionNode): string =>
          node.kind === `paragraph`
            ? `<p>${textLines(node.lines)}</p>`
            : node.kind === `bare-quote`
              ? `<blockquote>${textLines(node.lines)}</blockquote>`
              : node.kind === `bare-list`
                ? `<ul><li>${textLines(node.lines)}</li></ul>`
                : node.kind === `quote`
                  ? `<blockquote>${node.children.map(renderNode).join(``)}</blockquote>`
                  : `<ul>${node.items.map((item) => `<li>${item.map(renderNode).join(``)}</li>`).join(``)}</ul>`
        const content =
          h.shape === `tree`
            ? h.tree!.map(renderNode).join(``)
            : h.shape === `heading`
              ? `<h1>${lines}</h1><p>${lines}</p>`
              : h.shape === `nested`
                ? `<p>${lines}</p><ul><li><p>${lines}</p><p>${lines}</p><ul><li>${lines}</li><li>${lines}</li></ul></li><li>${lines}</li></ul><blockquote><p>${lines}</p><p>${lines}</p></blockquote><p>${lines}</p>`
                : `<p>${lines}</p><p>${lines}</p>`
        document.querySelector(`#mount`)!.innerHTML =
          `<style>${css}</style><div id="managed">${
            // Each managed article is its own .typography scope root (the CSS is
            // compiled for .managed-root), so its edges are the flow root's;
            // .type-flow sits inside a root (decision 2026-12-13: flow at any
            // depth; the scope root is the flow root).
            h.shape === `flow`
              ? `<div class="managed-root"><article class="type-flow">${content}</article></div>`
              : `<article class="managed-root">${content}</article>`
          }${
            // Layout-agnostic flow (decision 2026-12-13): the same prose in a
            // flex column (no gap) and a grid, inside the same scope, must
            // place text identically.
            h.shape === `flow`
              ? ``
              : `<div id="managed-flex"><article class="managed-root" style="display:flex;flex-direction:column">${content}</article></div><div id="managed-grid"><article class="managed-root" style="display:grid">${content}</article></div><div id="managed-nested"><article class="managed-root"><main><article>${content}</article></main></article></div>`
          }</div><article id="control">${content}</article>`
        const style = document.createElement(`style`)
        style.textContent = `:is(#managed,#managed-flex,#managed-grid,#managed-nested) > article,#managed .type-flow,#control{white-space:nowrap;width:480px;padding:${h.inset}px;margin:0;border:0} #managed .type-flow{gap:${h.size * h.spacing}px} #managed,#managed-flex,#managed-grid,#managed-nested{font-family:"${h.font}"} #control{font:400 ${h.size}px/${h.size * h.leading}px Inter;${h.shape === `flow` ? `display:flex;flex-direction:column` : `display:block`}} #control :where(p,h1,ul,ol,blockquote){padding:0;margin:0 0 ${h.size * h.spacing}px} #control :where(ul,ol){margin-left:${1.5 * h.size}px;list-style-position:outside} #control h1{font-size:${h.size * h.ratio}px;line-height:${h.size * h.ratio * 1.1}px;font-weight:400} #control li{margin:0 0 ${(h.size * h.spacing) / 2}px;padding:0} #control li>p{margin-bottom:${(h.size * h.spacing) / 2}px} #control li>:is(ul,ol){margin-block:${(h.size * h.spacing) / 2}px} #control :where(blockquote,li)>:last-child,#control li:last-child${h.shape === `flow` ? `,#control>:last-child` : ``}{margin-bottom:0} #control blockquote{margin-inline:${1.5 * h.size}px} #control li::marker{line-height:0}`
        document.querySelector(`#mount`)!.append(style)
        // Settle a face first used after the wait (oracles/settle.ts#settleInPage).
        for (let wait = 0; ; wait++) {
          document.documentElement.getBoundingClientRect()
          await document.fonts.ready
          if (![...document.fonts].some((face) => face.status === `loading`))
            break
          if (wait === 100)
            throw new Error(`Fonts still loading after 100 waits`)
        }
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        )
        const read = (id: string) => {
          const root = (
              id.startsWith(`managed`)
                ? document.querySelector(`#${id} article`)
                : document.getElementById(id)
            )!,
            rect = root.getBoundingClientRect()
          // An open end edge (block flow without bottom padding or border)
          // lets the last child's end margin collapse out of the root; that
          // margin is part of the flow's extent (decision 2026-12-12: the flow
          // root's end edge is open, as in typography.js).
          const rs = getComputedStyle(root),
            last = root.lastElementChild,
            open =
              rs.display === `block` &&
              parseFloat(rs.paddingBottom) < 1 / 64 &&
              parseFloat(rs.borderBottomWidth) < 1 / 64,
            trailing =
              open && last ? parseFloat(getComputedStyle(last).marginBottom) : 0
          return {
            height: rect.height + trailing,
            baselines: [...root.querySelectorAll(`[data-baseline]`)].map(
              (e) => e.getBoundingClientRect().top - rect.top
            ),
            blocks: [...root.children].map((e, i) => {
              const r = e.getBoundingClientRect(),
                markers = [...e.querySelectorAll(`[data-baseline]`)],
                first = markers[0].getBoundingClientRect().top,
                last = markers.at(-1)!.getBoundingClientRect().top
              // Independent CSS-unit premise: a zero-bleed minimum profile
              // cannot make padding negative at the font's native trimmed edge.
              const trimProbe = document.createElement(`div`)
              Object.assign(trimProbe.style, {
                position: `absolute`,
                fontFamily: h.font,
                fontSize: `${(h.shape === `heading` && i === 0 ? h.size * h.ratio : h.size) * expectedScale}px`,
                fontWeight: `400`,
                fontSizeAdjust: `none`,
                height: `1ex`,
                padding: `0`,
                margin: `0`,
                border: `0`,
              })
              document.body.append(trimProbe)
              const trimUnit = trimProbe.getBoundingClientRect().height
              trimProbe.remove()
              return {
                trimUnit,
                first: first - rect.top,
                last: last - rect.top,
                above: first - r.top,
                below: r.bottom - last,
                fontSize: parseFloat(getComputedStyle(e).fontSize),
              }
            }),
          }
        }
        const variant = (id: string) =>
          document.getElementById(id) ? read(id).baselines : null
        return {
          managed: read(`managed`),
          control: read(`control`),
          containers: {
            flex: variant(`managed-flex`),
            grid: variant(`managed-grid`),
            // Flow at any depth (decision 2026-12-13): unpadded wrappers pass
            // their edges through, so nesting places text as the root does.
            nested: variant(`managed-nested`),
          },
        }
      },
      {
        css,
        h,
        expectedScale: appearanceScale(outlineAnchor(h.font, `regular`)),
      }
    )
  )
}
export async function closeCompositionBrowser() {
  await withHistoryCleanup(
    () => histories.close(),
    () => host.close()
  )
}
