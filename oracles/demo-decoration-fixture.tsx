import * as H from "../demo/headless-components"
import type { DemoPlan } from "./demo-receiving-fixture"
import type { Typography } from "../src/typography"

// The same wrappers outside any typography scope.
export function OutsideSamples({
  h,
  theme,
}: {
  h: DemoPlan
  theme: Typography
}) {
  return (
    <div id="outside-samples">
      <H.HeadlessPreviewProvider host={h.host} theme={theme}>
        <H.Text id="outside-paragraph" as="p" size="3">
          Outside paragraph
        </H.Text>
        <H.Heading id="outside-heading" size="3">
          Outside heading
        </H.Heading>
      </H.HeadlessPreviewProvider>
    </div>
  )
}

// Real client and SSR requests share context. The raw semantic sibling supplies
// the independent managed-prose relation, including authored margin priority.
export function DecorationSamples({ h }: { h: DemoPlan }) {
  const props = { [h.marginKind ?? `mt`]: h.marginStep ?? `3` }
  const style = (h.marginBottomOverride ?? true) ? { marginBottom: 11 } : {}
  const badgeStyle =
    h.badgeMode && h.badgeMode !== `default`
      ? {
          ...(h.badgeMode === `align` || h.badgeMode === `both`
            ? { alignItems: `flex-end` as const }
            : {}),
          ...(h.badgeMode === `gap` || h.badgeMode === `both`
            ? { gap: 9 }
            : {}),
        }
      : undefined
  const rawStyle = {
    ...(h.marginKind === `my`
      ? {
          marginBlock: `calc(var(--type-rhythm) * ${Number(h.marginStep ?? `3`) / 4})`,
        }
      : {
          marginTop: `calc(var(--type-rhythm) * ${Number(h.marginStep ?? `3`) / 4})`,
        }),
    ...style,
  }
  return (
    <>
      <H.Text id="default-root-paragraph" as="p" size="3">
        Root paragraph
      </H.Text>
      <H.Heading id="default-root-heading" size="3">
        Root heading
      </H.Heading>
      <div id="decoration-samples">
        <H.Text id="default-paragraph" as="p" size="3">
          Default paragraph
        </H.Text>
        <H.Heading id="default-heading" size="3">
          Default heading
        </H.Heading>
        <H.Text id="explicit-paragraph" as="p" {...props} style={style}>
          Explicit spacing
        </H.Text>
        <H.Heading id="explicit-heading" {...props} style={style}>
          Explicit heading
        </H.Heading>
        <div id="wrapper-prose">
          <H.Heading>Heading</H.Heading>
          <H.Text as="p">First paragraph</H.Text>
          <H.Text as="p">Second paragraph</H.Text>
          <H.Heading {...props} style={style}>
            Authored heading
          </H.Heading>
          <H.Text as="p" {...props} style={style}>
            Authored paragraph
          </H.Text>
        </div>
        <div id="raw-prose">
          <h2>Heading</h2>
          <p>First paragraph</p>
          <p>Second paragraph</p>
          <h2 style={rawStyle}>Authored heading</h2>
          <p style={rawStyle}>Authored paragraph</p>
        </div>
        <H.Badge id="status-badge" style={badgeStyle}>
          <span className="badge-dot" aria-hidden="true" />
          <span data-status-label>In progress</span>
        </H.Badge>
      </div>
    </>
  )
}
