import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { IntegrationProvider, Text, Heading } from "../demo/components"
import {
  Typography,
  verticalProfiles,
  type CodeFontAnchor,
} from "../src/typography"
const root = createRoot(document.getElementById(`root`)!)
export type BridgePlan = {
  host?: `mui` | `base-ui` | `shadcn`
  halfSize: number
  step: number
  nextStep: number
  profile: `compact` | `regular` | `extended`
  body: string
  heading: string
  leading: number
  update: boolean
  explicit?: boolean
}
async function mount({
  h,
  anchors,
}: {
  h: BridgePlan
  anchors: CodeFontAnchor[]
}) {
  const phases = []
  for (let phase = 0; phase < (h.update ? 2 : 1); phase++) {
    const step = phase ? h.nextStep : h.step
    const theme = new Typography(
      {
        baseFontSize: `${h.halfSize / 2 + phase / 2}px`,
        scaleRatio: 2,
        profile: verticalProfiles[h.profile],
        baseLineHeight: h.leading,
        headerLineHeight: 1.1,
        bodyFontFamily: [phase ? h.heading : h.body],
        headerFontFamily: [phase ? h.body : h.heading],
        codeFontFamily: [`source-code-pro`],
      },
      { fonts: anchors }
    )
    // Independent ordinary control inputs come from the authored history,
    // never the production theme's token output.
    const rawSize =
      (h.halfSize / 2 + phase / 2) *
      2 ** [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2][step - 1]
    const rawBodyLine = rawSize * h.leading,
      rawHeadingLine = rawSize * 1.1
    const rawGap = h.halfSize / 2 + phase / 2
    const marker = (
      <i
        data-baseline
        style={{
          display: `inline-block`,
          width: 0,
          height: 0,
          fontSize: 0,
          lineHeight: 0,
          fontSizeAdjust: `none`,
        }}
      />
    )
    flushSync(() =>
      root.render(
        <IntegrationProvider host={h.host ?? `mui`} typography={theme}>
          <div className="bridge" data-typography-scope>
            <style>{theme.toString({ scope: `.bridge` })}</style>
            {([`managed`, `standalone`] as const).map((placement) => {
              const prefix = placement === `managed` ? `` : `standalone-`
              return (
                <div
                  key={placement}
                  className={placement === `managed` ? `type-flow` : undefined}
                  data-flow={placement === `managed` ? `` : undefined}
                  style={
                    placement === `managed` ? { gap: `${rawGap}px` } : undefined
                  }
                >
                  <Text
                    as="p"
                    data-role={`${prefix}body`}
                    weight={h.explicit ? `bold` : undefined}
                    size={String(step) as `3`}
                  >
                    {marker}xgyp{` `}
                    <code data-role={`${prefix}body-code`}>xgyp</code>
                    {` `}
                    <em>
                      <code data-role={`${prefix}body-italic-code`}>x</code>
                    </em>
                    <br />
                    {marker}Another line
                  </Text>
                  <Heading
                    data-role={`${prefix}heading`}
                    weight={h.explicit ? `regular` : undefined}
                    size={String(step) as `7`}
                  >
                    {marker}xgyp{` `}
                    <code data-role={`${prefix}heading-code`}>xgyp</code>
                    {` `}
                    <em>
                      <code data-role={`${prefix}heading-italic-code`}>x</code>
                    </em>
                    <br />
                    {marker}Another line
                  </Heading>
                </div>
              )
            })}
            <div className="type-flow">
              <Heading size={String(step) as `7`}>
                Heading before{` `}
                <Text
                  data-role="nested-body"
                  size={String(step) as `3`}
                  weight={h.explicit ? `bold` : undefined}
                >
                  body text <code data-role="nested-body-code">xgyp</code>
                  <em>
                    <code data-role="nested-body-italic-code">x</code>
                  </em>
                </Text>
              </Heading>
            </div>
          </div>
          <div
            data-control
            style={{
              display: `flex`,
              flexDirection: `column`,
              gap: `${rawGap}px`,
              fontFamily: `inter`,
              fontSizeAdjust: `none`,
            }}
          >
            <p
              style={{
                margin: 0,
                padding: 0,
                border: 0,
                fontSize: rawSize,
                fontWeight: 400,
                lineHeight: `${rawBodyLine}px`,
              }}
            >
              {marker}xgyp
              <br />
              {marker}Another line
            </p>
            <h2
              style={{
                margin: 0,
                padding: 0,
                border: 0,
                fontSize: rawSize,
                fontWeight: 700,
                lineHeight: `${rawHeadingLine}px`,
              }}
            >
              {marker}xgyp
              <br />
              {marker}Another line
            </h2>
          </div>
        </IntegrationProvider>
      )
    )
    await document.fonts.ready
    const roles = [
      ...document.querySelectorAll<HTMLElement>(`[data-role]`),
    ].map((el) => {
      const style = getComputedStyle(el),
        host = el.closest(`.MuiTypography-root, .demo-headless-text`)
      return {
        role: el.dataset.role,
        physical: parseFloat(style.fontSize),
        reference: parseFloat(style.getPropertyValue(`--type-reference-size`)),
        hostLine: host ? parseFloat(getComputedStyle(host).lineHeight) : NaN,
        family: style.fontFamily.replaceAll(`"`, ``).split(`,`)[0].trim(),
        weight: Number(style.fontWeight),
        style: style.fontStyle,
        native: Boolean(host),
      }
    })
    const geometry = (selector: string) => {
      const element = document.querySelector(selector)!,
        bounds = element.getBoundingClientRect()
      return {
        height: bounds.height,
        baselines: [
          ...element.querySelectorAll<HTMLElement>(`[data-baseline]`),
        ].map((marker) => marker.getBoundingClientRect().top - bounds.top),
      }
    }
    phases.push({
      roles,
      flow: geometry(`[data-flow]`),
      control: geometry(`[data-control]`),
    })
  }
  return phases
}
function clear() {
  flushSync(() => root.render(null))
}
export const demoMuiBridge = { mount, clear }
declare global {
  interface Window {
    demoMuiBridge: typeof demoMuiBridge
  }
}
Object.assign(window, { demoMuiBridge })
