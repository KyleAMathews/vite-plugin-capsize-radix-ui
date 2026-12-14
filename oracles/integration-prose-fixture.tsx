import React from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import * as R from "@radix-ui/themes"
import "@radix-ui/themes/styles.css"
import {
  createTheme,
  ThemeProvider,
  Typography as Text,
  Stack,
} from "@mui/material"
import { restoreMuiCallback } from "./mui-callback-packets"
import {
  proseProps,
  type ProsePlan,
  type ProsePhase,
  type ProseBox,
} from "./integration-prose-plan"
const root = createRoot(document.getElementById(`root`)!)
const sentinel = 1000000
const marker = (
  <span
    data-baseline
    style={{
      display: `inline`,
      fontSize: 0,
      lineHeight: 0,
      fontSizeAdjust: `none`,
      verticalAlign: `baseline`,
    }}
  />
)
const lines = (
  <>
    {marker}Ågypqj
    <br />
    {marker}Another gjpq
  </>
)
export function mount(input: {
  initial: ProsePlan
  h: ProsePhase
  css: string
  radix: Record<string, unknown>
  mui: Record<string, unknown>
}) {
  const { h, initial } = input,
    recipes = (host: `radix` | `mui`, i: number) =>
      i === 0 ? proseProps(h, host, initial) : {},
    head = h.base * h.ratio,
    unit = (h.base * h.density) / 2,
    rawTheme = createTheme({
      spacing: unit,
      typography: {
        fontSize: h.base,
        fontFamily: JSON.stringify(h.font),
        fontWeightRegular: 400,
        body1: {
          fontSize: `${h.base}px`,
          lineHeight: `${h.base * h.leading}px`,
          fontSizeAdjust: `none`,
        },
        h1: {
          fontSize: `${head}px`,
          lineHeight: `${head * h.heading}px`,
          fontFamily: JSON.stringify(h.headingFont),
          fontWeight: 400,
          fontSizeAdjust: `none`,
        },
      },
      components: {
        MuiTypography: {
          styleOverrides: {
            root: ({
              ownerState,
            }: {
              ownerState: { gutterBottom?: boolean }
            }) => ({
              marginTop: `${sentinel}px`,
              marginBottom: ownerState.gutterBottom ? `.35em` : `${sentinel}px`,
            }),
          },
        },
      },
    }),
    nodes = (host: `radix` | `mui`, raw: boolean) =>
      Array.from({ length: h.count }, (_, i) => {
        const heading = i === 0 && h.targetHeading,
          props = {
            ...recipes(host, i),
            ...(raw && host === `radix`
              ? {
                  style: {
                    fontSize: `${heading ? head : h.base}px`,
                    fontFamily: JSON.stringify(
                      heading ? h.headingFont : h.font
                    ),
                    fontWeight: 400,
                    fontSizeAdjust: `none`,
                    lineHeight: `${(heading ? head : h.base) * (heading ? h.heading : h.leading)}px`,
                  },
                }
              : {}),
          }
        return host === `radix` ? (
          heading ? (
            <R.Heading key={i} as="h1" size="7" {...props} data-node={i}>
              {lines}
            </R.Heading>
          ) : (
            <R.Text key={i} as="p" size="3" {...props} data-node={i}>
              {lines}
            </R.Text>
          )
        ) : (
          <Text
            key={i}
            component={heading ? `h1` : `p`}
            variant={heading ? `h1` : `body1`}
            {...props}
            data-node={i}
            data-raw={raw || undefined}
          >
            {lines}
          </Text>
        )
      }),
    container = (host: `radix` | `mui`) => {
      const children = nodes(host, false),
        common = { "data-managed": host }
      const el =
        h.context === `stack` ? (
          host === `radix` ? (
            <R.Flex direction="column" {...common}>
              {children}
            </R.Flex>
          ) : (
            <Stack {...common}>{children}</Stack>
          )
        ) : (
          <div className={`type-${h.context}`} {...common}>
            {children}
          </div>
        )
      return !h.ancestor ? (
        el
      ) : host === `radix` ? (
        <R.Text as="div" mt="8" mb="9">
          {el}
        </R.Text>
      ) : (
        <Text component="div" sx={{ mt: 8, mb: 9 }}>
          {el}
        </Text>
      )
    }
  // Layout-agnostic flow (decision by Kyle Mathews, 2026-12-13): the same prose
  // as a flex column (no gap) and as a grid.
  const variants = (host: `radix` | `mui`) =>
    h.context !== `prose`
      ? null
      : ([`flex`, `grid`] as const).map((kind) => (
          <div
            key={kind}
            data-variant={`${host}-${kind}`}
            style={
              kind === `flex`
                ? { display: `flex`, flexDirection: `column` }
                : { display: `grid` }
            }
          >
            {nodes(host, false)}
          </div>
        ))
  const rawRadixStyle = {
    position: `absolute`,
    left: `-100000px`,
    top: 0,
    ...Object.fromEntries(
      [4, 8, 12, 16, 24, 32, 40, 48, 64].map((n, i) => [
        `--space-${i + 1}`,
        `${(n * unit) / 8}px`,
      ])
    ),
  } as React.CSSProperties
  flushSync(() =>
    root.render(
      <>
        <style>
          {input.css}
          {`
      :where([data-raw-radix] .rt-Text,[data-raw-radix] .rt-Heading){--margin-top:initial;--margin-bottom:initial}
      [data-managed] > [data-node],[data-variant] > [data-node]{white-space:nowrap}
      [data-raw-mui]{position:absolute;white-space:nowrap}
    `}
        </style>
        <R.Theme {...input.radix}>
          {container(`radix`)}
          {variants(`radix`)}
        </R.Theme>
        <ThemeProvider theme={createTheme(restoreMuiCallback(input.mui))}>
          <div className="managed-mui">
            {container(`mui`)}
            {variants(`mui`)}
          </div>
        </ThemeProvider>
        <R.Theme>
          <div data-raw-radix style={rawRadixStyle}>
            {nodes(`radix`, true)}
          </div>
        </R.Theme>
        <ThemeProvider theme={rawTheme}>
          <div data-raw-mui>{nodes(`mui`, true)}</div>
        </ThemeProvider>
      </>
    )
  )
  const result = (host: `radix` | `mui`): ProseBox => {
    const parent = document.querySelector(`[data-managed="${host}"]`)!,
      p = parent.getBoundingClientRect(),
      els = [...parent.children] as HTMLElement[],
      ps = getComputedStyle(parent),
      // The flow's edges pass through an unpadded block parent as in plain
      // CSS: its first child's start margin and last child's end margin
      // collapse out of it and are part of the flow's extent (decisions by
      // Kyle Mathews, 2026-12-12: the end edge is open; 2026-12-13: flow at
      // any depth, the scope root alone contains its start edge).
      open = (side: `Top` | `Bottom`) =>
        ps.display === `block` &&
        parseFloat(ps[`padding${side}`]) < 1 / 64 &&
        parseFloat(ps[`border${side}Width`]) < 1 / 64,
      firstChild = parent.firstElementChild,
      opening =
        open(`Top`) && firstChild
          ? parseFloat(getComputedStyle(firstChild).marginTop)
          : 0,
      raw = [
        ...document.querySelectorAll(`[data-raw-${host}] [data-node]`),
      ] as HTMLElement[],
      requests = raw.map((el) => {
        const s = getComputedStyle(el),
          edge = (end: boolean) => {
            if (host === `mui`) {
              const n = parseFloat(end ? s.marginBottom : s.marginTop)
              return Math.abs(n - sentinel) < 0.1 ? null : n
            }
            const v = s
              .getPropertyValue(end ? `--margin-bottom` : `--margin-top`)
              .trim()
            if (!v) return null
            return parseFloat(end ? s.marginBottom : s.marginTop)
          }
        return { start: edge(false), end: edge(true) }
      }),
      baselines = els.flatMap((el) =>
        [...el.querySelectorAll(`[data-baseline]`)].map(
          (m) => m.getBoundingClientRect().top - p.top + opening
        )
      ),
      trimFloors = els.map((_, i) => {
        const el = document.createElement(`div`),
          heading = i === 0 && h.targetHeading,
          size = heading ? head : h.base,
          family = heading ? h.headingFont : h.font
        el.style.cssText = `position:absolute;width:1ex;height:0;font-family:${JSON.stringify(family)};font-weight:400;font-size:${size}px;font-size-adjust:none`
        document.body.append(el)
        const n = el.getBoundingClientRect().width
        el.remove()
        return n
      })
    const lastChild = parent.lastElementChild,
      trailing =
        open(`Bottom`) && lastChild
          ? parseFloat(getComputedStyle(lastChild).marginBottom)
          : 0
    const containers = Object.fromEntries(
      ([`flex`, `grid`] as const).map((kind) => {
        const v = document.querySelector(`[data-variant="${host}-${kind}"]`)
        if (!v) return [kind, null]
        const top = v.getBoundingClientRect().top
        return [
          kind,
          [...v.querySelectorAll(`[data-baseline]`)].map(
            (m) => m.getBoundingClientRect().top - top
          ),
        ]
      })
    ) as Record<`flex` | `grid`, number[] | null>
    return {
      containers,
      height: p.height + opening + trailing,
      baselines,
      requests,
      trimFloors,
      sizes: els.map((el) => parseFloat(getComputedStyle(el).fontSize)),
      lines: els.map((el) => parseFloat(getComputedStyle(el).lineHeight)),
      bounds: els.map((el) => {
        const r = el.getBoundingClientRect(),
          ms = [...el.querySelectorAll(`[data-baseline]`)].map(
            (m) => m.getBoundingClientRect().top
          )
        return { above: ms[0] - r.top, below: r.bottom - ms[ms.length - 1] }
      }),
    }
  }
  return { radix: result(`radix`), mui: result(`mui`), width: innerWidth }
}
function clear() {
  flushSync(() => root.render(null))
}
;(window as unknown as { proseFixture: unknown }).proseFixture = {
  mount,
  clear,
}
