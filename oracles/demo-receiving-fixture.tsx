import React from "react"
import { DecorationSamples, OutsideSamples } from "./demo-decoration-fixture"
import { sampleDecoration } from "./demo-decoration-sample"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import * as H from "../demo/headless-components"
import { Switch } from "../demo/shadcn/switch"
import { Badge } from "../demo/shadcn/badge"
import { Input } from "../demo/shadcn/input"
import { Typography, verticalProfiles } from "../src/typography"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import "../demo/styles.css"
import "virtual:typography-tailwind"
const root = createRoot(document.getElementById(`root`)!)
type Anchor = {
  family: string
  weight: number
  style: string
  capHeight: number
  xHeight: number
  resource: string
}
export type DemoPlan = {
  host: `base-ui` | `shadcn`
  halfSize: number
  body: string
  heading: string
  leading: number
  shape: `plain` | `marked` | `icon`
  updates: boolean
  alternate: boolean
  marginStep?: `0` | `1` | `2` | `3` | `4`
  marginKind?: `mt` | `my`
  badgeMode?: `default` | `align` | `gap` | `both`
  marginBottomOverride?: boolean
  profile?: `compact` | `regular` | `extended`
}
async function mount({ h, anchors }: { h: DemoPlan; anchors: Anchor[] }) {
  const phases = []
  for (let phase = 0; phase < (h.updates ? 2 : 1); phase++) {
    const family = phase ? h.heading : h.body,
      heading = phase ? h.body : h.heading,
      size = h.halfSize / 2 + phase / 2
    const theme = new Typography(
      {
        baseFontSize: `${size}px`,
        baseLineHeight: h.leading,
        headerLineHeight: 1.1,
        bodyFontFamily: [family],
        headerFontFamily: [heading],
        codeFontFamily: [`source-code-pro`],
        scaleRatio: 2,
        profile: verticalProfiles[h.profile ?? `regular`],
      },
      { fonts: anchors as never }
    )
    const packet =
      h.host === `shadcn`
        ? createShadcnThemeOptions(theme)
        : createBaseUIThemeOptions(theme)
    if (packet.status !== `ready`) throw Error(`Missing numeric fixture packet`)
    const primary = h.alternate ? `rgb(23, 76, 117)` : `rgb(168, 77, 52)`
    flushSync(() =>
      root.render(
        <>
          <div id="outside" className="bg-primary p-2">
            Outside
          </div>
          <div
            {...packet.rootProps}
            className={`${packet.rootProps.className} ${h.host === `shadcn` ? `shadcn-preview` : ``}`}
            style={{ "--color-primary": primary } as React.CSSProperties}
          >
            <style>{packet.css}</style>
            <H.HeadlessPreviewProvider host={h.host} theme={theme}>
              <DecorationSamples h={h} />
              {([`regular`, `bold`, `light`, `medium`] as const).map(
                (weight) => (
                  <React.Fragment key={weight}>
                    <H.Text
                      data-role="text"
                      data-weight={weight}
                      size="3"
                      weight={weight}
                    >
                      x <code>x</code>{" "}
                      <em>
                        <code>x</code>
                      </em>
                    </H.Text>
                    <H.Heading
                      data-role="heading"
                      data-weight={weight}
                      size="3"
                      weight={weight}
                    >
                      x <code>x</code>{" "}
                      <em>
                        <code>x</code>
                      </em>
                    </H.Heading>
                  </React.Fragment>
                )
              )}
              <H.Button id="target">
                {h.shape === `plain` ? (
                  `New project`
                ) : h.shape === `marked` ? (
                  <span className="type-control-label">New project</span>
                ) : (
                  <>
                    <svg data-icon width="16" height="16" viewBox="0 0 16 16">
                      <path d="M0 8h16" />
                    </svg>
                    <span className="type-control-label">New project</span>
                  </>
                )}
              </H.Button>
              {h.host === `shadcn` && (
                <>
                  <Badge id="badge" variant="secondary">
                    Badge
                  </Badge>
                  <Input id="input" />
                  <Switch id="checked" checked />
                  <Switch id="unchecked" checked={false} />
                </>
              )}
            </H.HeadlessPreviewProvider>
          </div>
          <OutsideSamples h={h} theme={theme} />
        </>
      )
    )
    await document.fonts.ready
    document.body.getBoundingClientRect()
    await Promise.all(document.getAnimations().map((a) => a.finished))
    phases.push(sample(h, anchors))
  }
  return phases
}
function sample(h: DemoPlan, anchors: Anchor[]) {
  const roles = [...document.querySelectorAll(`[data-role]`)].map((el) => {
    const s = getComputedStyle(el),
      f = s.fontFamily.split(`,`)[0].replaceAll(`"`, ``).trim(),
      weight = Number(s.fontWeight)
    const anchor = anchors.find(
      (a) => a.family === f && a.weight === weight && a.style === s.fontStyle
    )
    const probe = document.createElement(`span`)
    Object.assign(probe.style, {
      position: `absolute`,
      fontFamily: s.fontFamily,
      fontWeight: s.fontWeight,
      fontStyle: s.fontStyle,
      fontSize: `512px`,
      fontSizeAdjust: s.fontSizeAdjust,
      width: `1cap`,
    })
    document.body.append(probe)
    const lower = anchor
      ? ((probe.getBoundingClientRect().width / 512) *
          parseFloat(s.fontSize) *
          anchor.xHeight) /
        anchor.capHeight
      : null
    probe.remove()
    return {
      role: el.getAttribute(`data-role`),
      weight: el.getAttribute(`data-weight`),
      family: f,
      actualWeight: weight,
      style: s.fontStyle,
      resource: anchor?.resource ?? null,
      size: parseFloat(s.fontSize),
      line: parseFloat(s.lineHeight),
      lower,
      ...(Object.fromEntries(
        [`code`, `emCode`].map((kind) => {
          const code = el.querySelector(
            kind === `code` ? `:scope > code` : `em code`
          )
          if (!code) return [kind, null]
          const style = getComputedStyle(code)
          return [
            kind,
            {
              physical: parseFloat(style.fontSize),
              family: style.fontFamily.replaceAll(`"`, ``).split(`,`)[0].trim(),
              weight: Number(style.fontWeight),
              style: style.fontStyle,
            },
          ]
        })
      ) as Record<
        `code` | `emCode`,
        {
          physical: number
          family: string
          weight: number
          style: string
        } | null
      >),
    }
  })
  const button = document.getElementById(`target`)!,
    label = button.querySelector(`.type-control-label`)!,
    icon = button.querySelector(`[data-icon]`),
    frame = button.getBoundingClientRect(),
    lr = label.getBoundingClientRect(),
    ir = icon?.getBoundingClientRect()
  const colors = (id: string) => {
    const s = getComputedStyle(document.getElementById(id)!)
    return { bg: s.backgroundColor, color: s.color, border: s.borderTopColor }
  }
  return {
    roles,
    decoration: sampleDecoration(),
    button: {
      height: frame.height,
      labels: button.querySelectorAll(`.type-control-label`).length,
      icon: ir
        ? {
            left: ir.left - frame.left,
            right: ir.right - frame.left,
            top: ir.top - frame.top,
            bottom: ir.bottom - frame.top,
          }
        : null,
      label: {
        left: lr.left - frame.left,
        top: lr.top - frame.top,
        bottom: lr.bottom - frame.top,
      },
    },
    palette:
      h.host === `shadcn`
        ? {
            button: colors(`target`),
            badge: colors(`badge`),
            input: colors(`input`),
            checked: colors(`checked`),
            unchecked: colors(`unchecked`),
          }
        : null,
    outside: colors(`outside`),
  }
}
async function receive({
  h,
  html,
  anchors,
}: {
  h: DemoPlan
  html: string[]
  anchors: Anchor[]
}) {
  flushSync(() => root.render(null))
  const target = document.createElement(`div`)
  document.body.append(target)
  const phases = []
  try {
    for (const content of html) {
      target.innerHTML = content
      await document.fonts.ready
      document.body.getBoundingClientRect()
      await Promise.all(document.getAnimations().map((a) => a.finished))
      phases.push(sample(h, anchors))
    }
    return phases
  } finally {
    target.remove()
  }
}
function clear() {
  flushSync(() => root.render(null))
}
Object.assign(window, { demoReceiving: { mount, receive, clear } })
export type DemoObservation = Awaited<ReturnType<typeof mount>>
