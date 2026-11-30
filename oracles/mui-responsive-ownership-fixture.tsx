import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import {
  createTheme,
  ThemeProvider,
  Button,
  InputBase,
  TextField,
  InputLabel,
  DialogTitle,
  Box,
  Typography as MuiTypography,
  type ThemeOptions,
} from "@mui/material"
import { Typography } from "../src/typography/typography"
import { createMuiThemeOptions } from "../src/typography/mui"
import {
  palette,
  recipe,
  type OwnershipPlan,
} from "./mui-responsive-ownership-plan"
import type { CodeFontAnchor } from "../src/typography/code-roles"
const root = createRoot(document.getElementById(`root`)!)
const sheet = document.createElement(`style`)
sheet.dataset.fixtureInput = `typography-packet`
document.head.append(sheet)
const buttons = [`text`, `outlined`, `contained`] as const
const colors = [`primary`, `secondary`] as const
const sizes = [`small`, `medium`, `large`] as const
export function Controls({ native = false }: { native?: boolean }) {
  return (
    <div data-native={String(native)} style={{ color: `rgb(9, 17, 25)` }}>
      {buttons.flatMap((variant) =>
        colors.flatMap((color) =>
          sizes.map((size) => (
            <Button
              key={`${variant}-${color}-${size}`}
              variant={variant}
              color={color}
              size={size}
              data-sample={`button-${variant}-${color}-${size}`}
            >
              <span className="type-control-label">
                Native <code>code</code>
              </span>
            </Button>
          ))
        )
      )}
      <InputBase data-sample="input" defaultValue="Input" />
      <InputLabel data-sample="label">Native label</InputLabel>
      <TextField label="Field" defaultValue="Field" data-sample="field" />
    </div>
  )
}
let previous: Element | null = null
let previousRevision = -1
let previousInputs = ``
const sheetIds = new WeakMap<CSSStyleSheet, number>()
const ownerIds = new WeakMap<Node, number>()
const cssomSnapshots = new Map<string, string>()
let nextSheetId = 0,
  nextOwnerId = 0
const digest = async (text: string) =>
  [
    ...new Uint8Array(
      await crypto.subtle.digest(`SHA-256`, new TextEncoder().encode(text))
    ),
  ]
    .map((n) => n.toString(16).padStart(2, `0`))
    .join(``)
function cssomSnapshot() {
  return [
    ...new Set([...document.styleSheets, ...document.adoptedStyleSheets]),
  ].map((current) => {
    if (!sheetIds.has(current)) sheetIds.set(current, ++nextSheetId)
    const owner = current.ownerNode
    if (owner && !ownerIds.has(owner)) ownerIds.set(owner, ++nextOwnerId)
    const input =
      owner instanceof Element ? owner.getAttribute(`data-fixture-input`) : null
    const common = {
      sheetId: sheetIds.get(current)!,
      ownerId: owner ? ownerIds.get(owner)! : null,
      input,
      href: current.href,
      disabled: current.disabled,
      media: current.media.mediaText,
    }
    try {
      return {
        ...common,
        readable: true,
        rules: [...current.cssRules].map((rule) => rule.cssText),
      }
    } catch (error) {
      return { ...common, readable: false, rules: [], error: String(error) }
    }
  })
}
const edgeColors = [
  { name: `inherit`, colors: [`inherit`, `inherit`, `inherit`] },
  { name: `initial`, colors: [`initial`, `initial`, `initial`] },
  { name: `unset`, colors: [`unset`, `unset`, `unset`] },
  {
    name: `variable`,
    colors: [`var(--app-color)`, `var(--app-color)`, `var(--app-color)`],
  },
  { name: `mixed`, colors: [`inherit`, `initial`, `unset`] },
]
type Edge = {
  name: string
  colors: string[]
  packet: Extract<ReturnType<typeof createMuiThemeOptions>, { status: `ready` }>
  theme: ReturnType<typeof createTheme>
}
const compiled = new Map<
  string,
  {
    packet: Extract<
      ReturnType<typeof createMuiThemeOptions>,
      { status: `ready` }
    >
    theme: ReturnType<typeof createTheme>
    nativeTheme: ReturnType<typeof createTheme>
    edges: Edge[]
  }
>()
async function mount(
  h: OwnershipPlan,
  revision: number,
  anchors: CodeFontAnchor[]
) {
  const key = JSON.stringify([h, revision])
  let cached = compiled.get(key)
  if (!cached) {
    const type = new Typography(recipe(h.changing, revision), {
      fonts: anchors,
    })
    const packet = createMuiThemeOptions(type, { className: `ownership` })
    if (packet.status !== `ready`) throw Error(`Unverified ownership packet`)
    const theme = createTheme({
      ...packet.options,
      palette: palette(h.dark),
    } as ThemeOptions)
    const nativeTheme = createTheme({ palette: palette(h.dark) })
    const edges: Edge[] =
      h.mounted && h.changing && !h.dark
        ? edgeColors.map(({ name, colors }, index) => {
            const input = recipe(true, revision)
            const edgeType = new Typography(
              {
                ...input,
                bodyColor: colors[0],
                responsive: {
                  breakpoints: input.responsive.breakpoints.map((b, i) => ({
                    ...b,
                    options: { ...b.options, bodyColor: colors[i + 1] },
                  })),
                },
              },
              { fonts: anchors }
            )
            const edgePacket = createMuiThemeOptions(edgeType, {
              className: `edge-${index}`,
            })
            if (edgePacket.status !== `ready`)
              throw Error(`Unverified edge packet`)
            return {
              name,
              colors,
              packet: edgePacket,
              theme: createTheme({
                ...edgePacket.options,
                palette: palette(h.dark),
              } as ThemeOptions),
            }
          })
        : []
    cached = { packet, theme, nativeTheme, edges }
    compiled.set(key, cached)
  }
  const { packet, theme, nativeTheme, edges } = cached
  const css = h.mounted
    ? packet.css + edges.map((e) => e.packet.css).join(`\n`)
    : ``
  if (sheet.textContent !== css) sheet.textContent = css
  flushSync(() =>
    root.render(
      <>
        <ThemeProvider theme={nativeTheme}>
          <Controls native />
        </ThemeProvider>
        <ThemeProvider theme={theme}>
          <div
            style={
              {
                color: `rgb(9, 17, 25)`,
                "--app-color": `rgb(71, 19, 113)`,
              } as React.CSSProperties
            }
          >
            <div {...packet.rootProps}>
              <Controls />
              <MuiTypography data-role="body" variant="body1">
                Body <code data-role="code">code</code>
              </MuiTypography>
              <DialogTitle data-role="dialog">Dialog heading</DialogTitle>
              <Box data-role="box" sx={{ typography: `body1` }}>
                Sx role
              </Box>
              <MuiTypography data-role="color-prop" color="secondary">
                Palette request
              </MuiTypography>
              <MuiTypography component="div" variant="body1">
                <Button variant="contained">
                  {edges.map((edge) => (
                    <ThemeProvider key={edge.name} theme={edge.theme}>
                      <span {...edge.packet.rootProps}>
                        <MuiTypography
                          component="span"
                          variant="body1"
                          data-edge={edge.name}
                        >
                          Nested body
                        </MuiTypography>
                        <span
                          data-edge-reference={edge.name}
                          style={{
                            color:
                              edge.colors[
                                innerWidth >= 960
                                  ? 2
                                  : innerWidth >= 640
                                    ? 1
                                    : 0
                              ],
                          }}
                        >
                          Reference
                        </span>
                      </span>
                    </ThemeProvider>
                  ))}
                </Button>
              </MuiTypography>
              <MuiTypography data-role="header" variant="h1">
                Heading
              </MuiTypography>
              <MuiTypography
                data-role="sx"
                variant="body1"
                sx={{
                  color: `rgb(101, 22, 44)`,
                  lineHeight: `37px`,
                  fontSize: `19px`,
                }}
              >
                Request
              </MuiTypography>
              {h.mounted && (
                <section className="type-prose">
                  <p data-role="semantic-body">Body</p>
                  <h1 data-role="semantic-header">Heading</h1>
                </section>
              )}
            </div>
          </div>
        </ThemeProvider>
      </>
    )
  )
  await document.fonts.ready
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  )
  const target = document.querySelector(`[data-native="false"]`)!
  const sameNode = previous === null || previous === target
  previous = target
  const sample = (node: Element) => {
    const s = getComputedStyle(node)
    return {
      color: s.color,
      leading: Number.isFinite(parseFloat(s.lineHeight))
        ? parseFloat(s.lineHeight)
        : 0,
      size: parseFloat(s.fontSize),
      family: s.fontFamily,
      background: s.backgroundColor,
      casing: s.textTransform,
      spacing: s.letterSpacing,
    }
  }
  const controls = (native: boolean) =>
    Object.fromEntries(
      [
        ...document.querySelectorAll(`[data-native="${native}"] [data-sample]`),
      ].flatMap((node) => {
        const name = node.getAttribute(`data-sample`)!
        return [
          [name, sample(node)],
          ...[...node.querySelectorAll(`input,label,fieldset,code`)].map(
            (child, i) => [`${name}-${child.tagName}-${i}`, sample(child)]
          ),
        ]
      })
    )
  // These are fixture inputs handed to the browser at this revision. Native
  // Emotion rules are output diagnostics and may change representation freely.
  const cssom = cssomSnapshot()
  const rawCssom = JSON.stringify(cssom)
  const cssomDigest = await digest(rawCssom)
  cssomSnapshots.set(cssomDigest, rawCssom)
  const inputSheets = cssom.filter((s) => s.input !== null)
  if (inputSheets.some((s) => !s.readable))
    throw Error(`Unreadable fixture input CSSOM`)
  const rawInputs = JSON.stringify(
    {
      sheets: inputSheets,
      packet,
      edges: edges.map((e) => e.packet),
      native: palette(h.dark),
    },
    (_key, value) => (typeof value === `function` ? value.toString() : value)
  )
  const currentInputs = await digest(rawInputs)
  const inputs = {
    stable: revision !== previousRevision || currentInputs === previousInputs,
    previous: previousInputs,
    current: currentInputs,
    sheets: inputSheets.map((s) => ({
      sheetId: s.sheetId,
      ownerId: s.ownerId,
      name: s.input,
      rules: s.rules.length,
    })),
  }
  previousInputs = currentInputs
  previousRevision = revision
  return {
    width: innerWidth,
    inputs,
    cssom: {
      digest: cssomDigest,
      sheets: cssom.map((s) => ({
        sheetId: s.sheetId,
        ownerId: s.ownerId,
        input: s.input,
        readable: s.readable,
        rules: s.rules.length,
      })),
    },
    edges: Object.fromEntries(
      [...document.querySelectorAll(`[data-edge]`)].map((n) => {
        const name = n.getAttribute(`data-edge`)!
        return [
          name,
          {
            actual: sample(n).color,
            reference: sample(
              document.querySelector(`[data-edge-reference="${name}"]`)!
            ).color,
          },
        ]
      })
    ),
    revision,
    sameNode,
    actual: controls(false),
    native: controls(true),
    roles: Object.fromEntries(
      [...document.querySelectorAll(`[data-role]`)].map((node) => [
        node.getAttribute(`data-role`)!,
        sample(node),
      ])
    ),
  }
}
Object.assign(window, {
  ownership: {
    mount,
    snapshots: () => [...cssomSnapshots],
    clear: () => {
      flushSync(() => root.render(null))
      previous = null
    },
  },
})
