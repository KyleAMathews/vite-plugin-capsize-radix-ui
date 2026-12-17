import {
  inlineBaseline,
  withMeasurementProbe,
  withMeasurementProbes,
} from "./measurement-probes"
import { physical as appearancePhysical } from "./apparent-size-model"
import { CacheProvider } from "@emotion/react"
import createCache from "@emotion/cache"
import { createReceivingCache } from "./receiving-cache"
import { controlGeometry } from "./integration-control-geometry"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import type { CompiledThemes } from "./integration-compiler"
import type { IntegrationPlan } from "./integration-plan"
export type { IntegrationPlan } from "./integration-plan"
import {
  integrationHosts,
  integrationRootContexts,
  integrationContextId,
} from "./integration-hosts"
import { RegisteredIntegrationFixture } from "./integration-native-fixtures"

// Whether a block sits in ordinary block flow inside its scope: no ancestor up
// to the scope is a list, quote, definition, table or figure part, or a stack.
// From the DOM, not the stylesheet (decision by Kyle Mathews, GitHub
// KyleAMathews, 2026-12-16: flow blocks are reference line boxes).
function inBlockFlow(el: Element, scope: Element) {
  if (getComputedStyle(el).display.startsWith(`inline`)) return false
  for (
    let a = el.parentElement;
    a && a !== scope.parentElement;
    a = a.parentElement
  ) {
    if (
      a.matches(
        `ul, ol, dl, li, blockquote, dd, dt, table, thead, tbody, tfoot, tr, td, th, figure, figcaption, .type-flow, .rt-Flex, .rt-Grid, .MuiStack-root`
      )
    )
      return false
    if (getComputedStyle(a).display.match(/flex|grid/)) return false
    if (a === scope) break
  }
  return true
}

type OutlineInput = {
  family: string
  weight: number
  style: string
  capHeight: number
  xHeight: number
  unitsPerEm: number
  appearance?: { meanGlyphWidth: number }
}
const codeAnchors = (window as unknown as { __oracleAnchors: OutlineInput[] })
  .__oracleAnchors
const root = createRoot(document.getElementById(`root`)!)
const styleCache = createReceivingCache(
  () => createCache({ key: `typography-oracle` }),
  (cache) => cache.sheet.flush()
)
async function reference(sizes: number[]) {
  const table: Record<string, number> = {}
  for (const size of sizes) {
    const el = document.createElement(`div`)
    Object.assign(el.style, {
      font: `400 ${size}px Inter`,
      lineHeight: `normal`,
      position: `absolute`,
      whiteSpace: `pre`,
      padding: `0`,
      margin: `0`,
      border: `0`,
    })
    el.textContent = `Hg\nHg`
    document.body.append(el)
    table[String(size)] = el.getBoundingClientRect().height / 2
    el.remove()
  }
  return table
}
// Independent browser input provider: ordinary blocks trim to ex, control
// labels trim to cap. Measure both from authored
// font/weight/reference sizes outside every generated typography scope. As
// with raw Inter normal leading, these are browser inputs, not adapter output.
function trimInputs(h: IntegrationPlan) {
  const steps = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2],
    nodes: HTMLDivElement[] = []
  for (const kind of [`body`, `heading`, `labels`] as const)
    for (const step of steps) {
      const heading = kind === `heading`
      const el = document.createElement(`div`)
      Object.assign(el.style, {
        position: `absolute`,
        display: `block`,
        width: kind === `labels` ? `1cap` : `1ex`,
        height: `0px`,
        padding: `0px`,
        border: `0px`,
        margin: `0px`,
        fontFamily: JSON.stringify(heading ? h.headingFont : h.font),
        fontWeight: String(heading ? h.headingWeight : h.bodyWeight),
        fontSize: (() => {
          const size = h.base * h.ratio ** step
          const face = codeAnchors.find(
            (f) =>
              f.family === (heading ? h.headingFont : h.font) &&
              f.weight === (heading ? h.headingWeight : h.bodyWeight) &&
              f.style === `normal`
          )
          return `${face ? appearancePhysical(size, face) : size}px`
        })(),
        fontSizeAdjust: `none`,
      })
      nodes.push(el)
    }
  document.body.append(...nodes)
  try {
    const values = nodes.map((el) => el.getBoundingClientRect().width)
    return {
      body: values.slice(0, 9),
      heading: values.slice(9, 18),
      labels: values.slice(18),
    }
  } finally {
    nodes.forEach((el) => el.remove())
  }
}
function geometry(id: string) {
  const scope = document.getElementById(id)!
  const rect = (el: Element) => {
    const r = el.getBoundingClientRect()
    return {
      x: r.x,
      y: r.y,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom,
    }
  }
  const text = (el: Element | null) => {
    if (!el) return null
    const s = getComputedStyle(el),
      r = rect(el),
      fontSize = parseFloat(s.fontSize)
    const marker = el.querySelector(`[data-native-baseline]`),
      baseline = marker?.getBoundingClientRect().top,
      above = baseline === undefined ? null : baseline - r.y,
      below = baseline === undefined ? null : r.bottom - baseline
    const cap = withMeasurementProbe(`cap`, (probe) => {
      probe.style.cssText = `position:absolute;visibility:hidden;width:1cap;height:0`
      Object.assign(probe.style, {
        fontFamily: s.fontFamily,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        fontStyle: s.fontStyle,
        fontSizeAdjust: s.fontSizeAdjust,
      })
      return probe.getBoundingClientRect().width
    })
    const fontId = s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim()
    const evidence = codeAnchors.find(
      (f) =>
        f.family === fontId &&
        f.weight === Number(s.fontWeight) &&
        f.style === s.fontStyle
    )
    let lowercase: number | null = null
    if (evidence) {
      const context = document.createElement(`canvas`).getContext(`2d`)!
      // Finest scale that stays under Firefox's canvas saturation (~2048px):
      // 64x for small text, 1024px at most for large text.
      const unitPx = (cap * evidence.unitsPerEm) / evidence.capHeight
      const scale = Math.min(64, 1024 / unitPx)
      context.font = `${s.fontStyle} ${s.fontWeight} ${scale * unitPx}px "${fontId}"`
      const metrics = context.measureText(`x`)
      // Canvas ink is outline evidence only under the exact-size premise; on
      // Linux Chrome it is hinted, so the cap unit and the outline's
      // x/cap ratio give the x-height instead (oracles/platform-text.ts).
      lowercase =
        (window as { __canvasInkIsOutline?: boolean }).__canvasInkIsOutline ===
        false
          ? (cap * evidence.xHeight) / evidence.capHeight
          : (metrics.actualBoundingBoxAscent +
              metrics.actualBoundingBoxDescent) /
            scale
    }
    const scopeRoot = el.closest(`section[id], [data-typography-scope]`)
    return {
      above,
      below,
      lowercase,
      flow: scopeRoot ? inBlockFlow(el, scopeRoot) : false,
      family: s.fontFamily,
      size: fontSize,
      weight: s.fontWeight,
      lineHeight: parseFloat(s.lineHeight),
      referenceLineHeight: parseFloat(
        getComputedStyle(
          el.closest(`.rt-TextFieldRoot,.MuiInputBase-root`) || el
        ).lineHeight
      ),
      adjust: s.fontSizeAdjust,
      height: r.height,
      color: s.color,
      paddingTop: parseFloat(s.paddingTop),
      paddingBottom: parseFloat(s.paddingBottom),
    }
  }
  const layout = (el: Element | null) => {
    if (!el) return null
    const s = getComputedStyle(el),
      r = rect(el),
      a = rect(el.children[0]),
      b = rect(el.children[1])
    return {
      gap: s.gap === `normal` ? 0 : parseFloat(s.gap),
      distance:
        el.getAttribute(`data-layout`) === `stack`
          ? b.y - a.bottom
          : b.x - a.right,
      inset: a.x - r.x,
      padding: parseFloat(s.paddingLeft),
    }
  }
  const portal = document.querySelector(`[data-portal="${id}"]`)
  if (!id.endsWith(`main`))
    return {
      controls: controlGeometry(scope),
      body: text(scope.querySelector(`[data-role="body"]`)),
    }
  const composition = (selector: string) => {
    const el = scope.querySelector(selector)!,
      r = el.getBoundingClientRect()
    return {
      height: r.height,
      lineCounts: [...el.children].map((e) =>
        [...e.querySelectorAll(`[data-composition-line]`)].reduce(
          (n, line) => n + line.getClientRects().length,
          0
        )
      ),
      baselines: [...el.querySelectorAll(`[data-composition-baseline]`)].map(
        (e) => inlineBaseline(e) - r.top
      ),
      bounds: [...el.children].map((e) => {
        const b = e.getBoundingClientRect(),
          markers = [...e.querySelectorAll(`[data-composition-baseline]`)]
        const cs = getComputedStyle(e)
        return {
          above: inlineBaseline(markers[0]) - b.top,
          below: b.bottom - inlineBaseline(markers[1]),
          size: cs.fontSize,
          line: cs.lineHeight,
          marginStart: cs.marginBlockStart,
          marginEnd: cs.marginBlockEnd,
          beforeOffset: cs.getPropertyValue(`--type-before-offset`),
          afterOffset: cs.getPropertyValue(`--type-after-offset`),
        }
      }),
    }
  }
  return {
    controls: controlGeometry(scope),
    isolatedControls: document.querySelector(`[data-isolated="${id}"]`)
      ? controlGeometry(document.querySelector(`[data-isolated="${id}"]`)!)
      : [],
    body: text(scope.querySelector(`[data-role="body"]`)),
    heading: text(scope.querySelector(`[data-role="heading"]`)),
    isolated: {
      button: text(
        document.querySelector(
          `[data-isolated="${id}"] [data-isolated-role="button"]`
        )
      ),
      input: text(document.querySelector(`[data-isolated="${id}"] input`)),
      controlBox: text(
        document.querySelector(
          `[data-isolated="${id}"] [data-isolated-role="input"]`
        )
      ),
      select: text(
        document.querySelector(
          `[data-isolated="${id}"] [data-isolated-role="select"]`
        )
      ),
      label: text(document.querySelector(`[data-isolated-label="${id}"]`)),
      code: text(
        document.querySelector(
          `[data-isolated="${id}"] [data-isolated-role="code"]`
        )
      ),
      body: text(
        document.querySelector(
          `[data-isolated="${id}"] [data-isolated-role="body"]`
        )
      ),
      heading: text(
        document.querySelector(
          `[data-isolated="${id}"] [data-isolated-role="heading"]`
        )
      ),
    },
    composition: composition(`[data-composition]`),
    flowComposition: id.startsWith(`radix`)
      ? composition(`[data-composition="flow"]`)
      : null,
    defaultComposition: id.startsWith(`radix`)
      ? composition(`[data-composition="flow-default"]`)
      : null,
    nativeRoles: Object.fromEntries(
      Array.from(scope.querySelectorAll(`[data-native-role]`)).map((el) => [
        el.getAttribute(`data-native-role`),
        text(el),
      ])
    ),
    portalLabel: text(document.querySelector(`[data-portal-label="${id}"]`)),
    menuLabel: text(document.querySelector(`[data-menu-label="${id}"]`)),
    menuRole: text(document.querySelector(`[data-menu-role="${id}"]`)),
    code: text(scope.querySelector(`[data-role="code"]`)),
    button: text(scope.querySelector(`[data-role="button"]`)),
    input: text(scope.querySelector(`input`)),
    controlBox: text(scope.querySelector(`[data-role="input"]`)),
    select: text(scope.querySelector(`[data-role="select"]`)),
    stack: layout(scope.querySelector(`[data-layout="stack"]`)),
    grid: layout(scope.querySelector(`[data-layout="grid"]`)),
    margin: parseFloat(
      getComputedStyle(scope.querySelector(`[data-layout="margin"]`)!)
        .marginLeft
    ),
    spaces: Array.from(scope.querySelectorAll(`:scope > [data-space]`)).map(
      (el) => parseFloat(getComputedStyle(el).gap)
    ),
    portal: portal
      ? {
          heading: text(portal.querySelector(`[data-role="portal-heading"]`)),
          layout: layout(portal.querySelector(`[data-layout="portal"]`)),
        }
      : null,
  }
}
async function mount({
  h,
  themes,
}: {
  h: IntegrationPlan
  themes: CompiledThemes
}) {
  flushSync(() =>
    root.render(
      <CacheProvider value={styleCache.get()}>
        {integrationRootContexts.flatMap((context) =>
          integrationHosts.map((host) => (
            <RegisteredIntegrationFixture
              key={`${host}-${context}`}
              host={host}
              h={context === `main` ? h : { ...h, portal: false }}
              themes={themes}
              id={integrationContextId(host, context)}
            />
          ))
        )}
      </CacheProvider>
    )
  )
  const status = themes[`radix-main`].status
  const compiled = Object.fromEntries(
    integrationHosts.map((host) => {
      const adapter = themes[integrationContextId(host, `main`)][host]
      return [
        host,
        {
          status: adapter.status,
          cssBytes:
            `css` in adapter && typeof adapter.css === `string`
              ? new TextEncoder().encode(adapter.css).length
              : 0,
          missingSizes: `missingSizes` in adapter ? adapter.missingSizes : [],
        },
      ]
    })
  )
  const core = themes[`radix-main`]
  const referenceEvidence = {
    status: core.status,
    missingSizes: core.missingSizes,
    cssBytes: core.css.length,
  }
  const codeEvidence = core.codeEvidence
  if (status !== `ready`)
    return { status, compiled, referenceEvidence, codeEvidence }
  // Batch identical zero-size baseline markers before the checkpoint. The
  // observer then reads without invalidating layout between native roles.
  for (const old of document.querySelectorAll(`[data-native-baseline]`))
    old.remove()
  for (const el of document.querySelectorAll(
    `[data-native-role], [data-role="portal-heading"]`
  )) {
    const marker = document.createElement(`span`)
    marker.setAttribute(`data-native-baseline`, ``)
    Object.assign(marker.style, {
      display: `inline`,
      fontSize: `0px`,
      lineHeight: `0px`,
      fontSizeAdjust: `none`,
      verticalAlign: `baseline`,
    })
    el.prepend(marker)
  }
  if (h.controlStyleOrder)
    for (const host of integrationHosts) {
      const id = integrationContextId(host, `main`)
      const style = document.getElementById(`styles-${id}`)!
      style.parentElement!.append(style)
    }
  await document.fonts.ready
  await new Promise(requestAnimationFrame)
  return withMeasurementProbes(() => ({
    status,
    compiled,
    referenceEvidence,
    codeEvidence,
    caps: trimInputs(h),
    ...Object.fromEntries(
      integrationHosts.map((host) => [
        host,
        geometry(integrationContextId(host, `main`)),
      ])
    ),
    nested: Object.fromEntries(
      integrationHosts.map((host) => [
        host,
        geometry(integrationContextId(host, `nested`)),
      ])
    ),
    neighbor: Object.fromEntries(
      integrationHosts.map((host) => [
        host,
        geometry(integrationContextId(host, `neighbor`)),
      ])
    ),
    styles: document.querySelectorAll(`style[id^="styles-"]`).length,
  }))
}
function clear() {
  styleCache.clear(() => flushSync(() => root.render(null)))
}
Object.assign(window, { integrationFixture: { reference, mount, clear } })
