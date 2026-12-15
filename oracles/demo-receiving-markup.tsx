import React from "react"
import { DecorationSamples, OutsideSamples } from "./demo-decoration-fixture"
import { renderToStaticMarkup } from "react-dom/server"
import * as H from "../demo/headless-components"
import { Badge } from "../demo/shadcn/badge"
import { Switch } from "../demo/shadcn/switch"
import { Input } from "../demo/shadcn/input"
import { Typography, verticalProfiles } from "../src/typography"
import { createBaseUIThemeOptions } from "../src/typography/base-ui"
import { createShadcnThemeOptions } from "../src/typography/shadcn"
import { codeAnchors } from "./code-font-inputs"
import type { DemoPlan } from "./demo-receiving-fixture"
// Direct imports let the mutation runner reach the actual wrappers. Browser
// measurement below checks the resulting native markup with the real CSS.
export function renderDemoMarkup(h: DemoPlan) {
  return Array.from({ length: h.updates ? 2 : 1 }, (_, phase) => {
    const theme = new Typography(
      {
        baseFontSize: `${h.halfSize / 2 + phase / 2}px`,
        baseLineHeight: h.leading,
        headerLineHeight: 1.1,
        bodyFontFamily: [phase ? h.heading : h.body],
        headerFontFamily: [phase ? h.body : h.heading],
        codeFontFamily: [`source-code-pro`],
        scaleRatio: 2,
        profile: verticalProfiles[h.profile ?? `regular`],
      },
      { fonts: codeAnchors }
    )
    const packet =
      h.host === `shadcn`
        ? createShadcnThemeOptions(theme)
        : createBaseUIThemeOptions(theme)
    if (packet.status !== `ready`) throw Error(`Missing numeric SSR packet`)
    return renderToStaticMarkup(
      <>
        <div id="outside" className="bg-primary p-2">
          Outside
        </div>
        <div
          {...packet.rootProps}
          className={`${packet.rootProps.className} ${h.host === `shadcn` ? `shadcn-preview` : ``}`}
          style={
            {
              "--color-primary": h.alternate
                ? `rgb(23, 76, 117)`
                : `rgb(168, 77, 52)`,
            } as React.CSSProperties
          }
        >
          <style dangerouslySetInnerHTML={{ __html: packet.css }} />
          <H.HeadlessPreviewProvider host={h.host} theme={theme}>
            <DecorationSamples h={h} />
            {([`regular`, `bold`, `light`, `medium`] as const).map((weight) => (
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
            ))}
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
  })
}
