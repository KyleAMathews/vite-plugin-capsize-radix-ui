import process from "node:process"
import fs from "node:fs/promises"
import path from "node:path"
import crypto from "node:crypto"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import { Typography } from "../src/typography/typography.ts"
import { optionsFor } from "./native-role-responsive-layout-options.ts"
import {
  histories,
  widths,
  label,
} from "./native-role-responsive-layout-histories.mjs"
import { standardsDocument } from "./standards-document.ts"
const directory = path.dirname(fileURLToPath(import.meta.url)),
  root = path.resolve(directory, `..`),
  req = createRequire(root + `/example/package.json`)
const React = req(`react`),
  Radix = req(`@radix-ui/themes`),
  { renderToStaticMarkup } = req(`react-dom/server`),
  { chromium } = req(`playwright`)
const hash = (x) => crypto.createHash(`sha256`).update(x).digest(`hex`)
const input = JSON.parse(
  await fs.readFile(
    directory + `/native-control-size-ownership-font-inputs.json`,
    `utf8`
  )
)
let pending,
  consumed = new Set(),
  serial = 0
export function receive(h) {
  const key = label(h)
  if (!pending || consumed.has(key)) {
    pending = run(++serial)
    consumed = new Set()
  }
  consumed.add(key)
  return pending.then((rows) => rows[key])
}
async function run(batch) {
  const e = React.createElement
  const css = [false, true]
    .map((deeper) =>
      new Typography(optionsFor(deeper), { fonts: input.anchors }).toString({
        adapter: `radix`,
        scope: deeper ? `.deep-root` : `.regular-root`,
      })
    )
    .join(`\n`)
  const content = histories.map((h, i) => {
    const line = (n) =>
      e(
        `span`,
        { key: n, [`data-line`]: n },
        `Agypqj`,
        ...(h.kind === `explicit`
          ? []
          : [
              e(`i`, {
                [`data-baseline`]: n,
                style: {
                  display: `inline`,
                  fontSize: 0,
                  fontSizeAdjust: `none`,
                  lineHeight: 0,
                  padding: 0,
                  margin: 0,
                  verticalAlign: `baseline`,
                },
              }),
            ]),
        ...(n < 2 ? [`\n`] : [])
      )
    const children = [0, 1, 2].map(line)
    const heading = [`heading`, `heading-em`, `strong`, `quote`].includes(
      h.kind
    )
    const body =
      h.kind === `strong`
        ? e(Radix.Strong, null, children)
        : h.kind === `quote`
          ? e(Radix.Quote, null, children)
          : children
    const props = {
      size: h.size,
      mt: `4`,
      mb: `5`,
      [`data-control`]: i,
      style: {
        whiteSpace: `pre`,
        fontSynthesis: `none`,
        fontOpticalSizing: `none`,
        ...(h.kind === `explicit` ? { lineHeight: `37px` } : {}),
      },
    }
    let node =
      h.kind === `heading-em`
        ? e(Radix.Heading, { ...props, asChild: true }, e(Radix.Em, null, body))
        : e(
            heading ? Radix.Heading : Radix.Text,
            {
              ...props,
              ...(!heading
                ? {
                    as:
                      h.kind === `explicit` || h.kind === `codeblock`
                        ? `p`
                        : h.kind,
                  }
                : {}),
            },
            body
          )
    if (h.kind === `codeblock`) node = e(`pre`, null, node)
    return e(
      Radix.Theme,
      {
        key: i,
        className: h.deeper ? `deep-root` : `regular-root`,
        [`data-typography-scope`]: ``,
      },
      e(
        `div`,
        {
          className: `type-flow`,
          [`data-flow`]: i,
          style: {
            display: `flex`,
            flexDirection: `column`,
            alignItems: `start`,
            gap: 0,
          },
        },
        node
      )
    )
  })
  const host = await fs.readFile(
    req.resolve(`@radix-ui/themes/styles.css`),
    `utf8`
  )
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${host}</style><style>${css}</style></head><body>${renderToStaticMarkup(e(React.Fragment, null, content))}</body></html>`
  const sourceFiles = (await fs.readdir(root + `/src/typography`))
    .filter((file) => file.endsWith(`.ts`))
    .sort()
    .map((file) => `src/typography/` + file)
  const files = Object.fromEntries(
    await Promise.all(
      sourceFiles.map(async (f) => [f, hash(await fs.readFile(root + `/` + f))])
    )
  )
  const rows = Object.fromEntries(
    histories.map((h) => [
      label(h),
      {
        frames: [],
        errors: [],
        files,
        cssSha256: hash(css),
        hostSha256: hash(host),
      },
    ])
  )
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`,
    headless: true,
  })
  try {
    const page = await browser.newPage({
      viewport: { width: 519, height: 2000 },
    })
    page.on(`pageerror`, (error) =>
      Object.values(rows).forEach((r) => r.errors.push(error.message))
    )
    await page.route(`http://127.0.0.1/role-layout`, (route) =>
      route.fulfill({ contentType: `text/html`, body: standardsDocument(html) })
    )
    await page.goto(`http://127.0.0.1/role-layout`)
    const fonts = await Promise.all(
      input.fonts.map(async (f) => {
        const bytes = await fs.readFile(
          root +
            `/example/node_modules/@fontsource/` +
            f.family +
            `/files/` +
            f.family +
            `-latin-` +
            f.weight +
            `-` +
            f.style +
            `.woff2`
        )
        if (hash(bytes) !== f.sha256) throw Error(`font hash ` + f.file)
        return { ...f, base64: bytes.toString(`base64`) }
      })
    )
    await page.evaluate(async (fonts) => {
      for (const f of fonts) {
        const bytes = Uint8Array.from(atob(f.base64), (c) => c.charCodeAt(0))
        const face = await new FontFace(f.family, bytes.buffer, {
          weight: String(f.weight),
          style: f.style,
          display: `block`,
        }).load()
        document.fonts.add(face)
      }
      await document.fonts.ready
      window.roleNodes = [...document.querySelectorAll(`[data-control]`)]
      window.roleStyles = [...document.querySelectorAll(`style`)]
    }, fonts)
    for (const width of widths) {
      await page.setViewportSize({ width, height: 2000 })
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r))
        )
      })
      const bodyFace = input.anchors.find(
        (f) =>
          f.family === `josefin-sans` &&
          f.weight === 400 &&
          f.style === `normal`
      )
      const nativeSizes = histories.map((h) => {
        let size = h.size.initial
        for (const [prefix, cut] of [
          [`xs`, 520],
          [`sm`, 768],
          [`md`, 1024],
          [`lg`, 1280],
          [`xl`, 1640],
        ])
          if (width >= cut) size = h.size[prefix]
        const R =
          16 *
          2 ** [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2][Number(size) - 1]
        return h.kind === `explicit`
          ? R *
              2 **
                ((5 *
                  Math.log2(
                    1118 / 2048 / (bodyFace.xHeight / bodyFace.unitsPerEm)
                  ) +
                  3 *
                    Math.log2(
                      214949 /
                        238 /
                        2048 /
                        (bodyFace.appearance.meanGlyphWidth /
                          bodyFace.unitsPerEm)
                    )) /
                  8)
          : null
      })
      const values = await page.evaluate(
        (nativeSizes) =>
          [...document.querySelectorAll(`[data-control]`)].map((node, i) => {
            const style = getComputedStyle(node),
              rect = node.getBoundingClientRect(),
              flow = node.closest(`[data-flow]`).getBoundingClientRect(),
              markers = [...node.querySelectorAll(`[data-baseline]`)].map(
                (n) => n.getBoundingClientRect().top
              )
            const leaf = getComputedStyle(node.querySelector(`[data-line]`))
            if (nativeSizes[i] !== null) {
              const context = document.createElement(`canvas`).getContext(`2d`)
              context.font = `${leaf.fontStyle} ${leaf.fontWeight} ${leaf.fontSize} ${leaf.fontFamily}`
              const ascent = context.measureText(`Agypqj`).fontBoundingBoxAscent
              markers.push(
                ...[...node.querySelectorAll(`[data-line]`)].map(
                  (n) => n.getBoundingClientRect().top + ascent
                )
              )
            }
            let nativePeriods = null,
              nativeMarkedPeriods = null,
              nativeBaselineDeltas = null
            if (nativeSizes[i] !== null) {
              const native = document.createElement(`div`)
              native.style.cssText = `position:absolute;left:0;top:0;white-space:pre;font-family:josefin-sans;font-size:${nativeSizes[i]}px;font-size-adjust:none;font-weight:400;font-style:normal;font-synthesis:none;font-optical-sizing:none;line-height:37px;margin:0;padding:0;border:0;`
              for (const child of node.childNodes)
                native.append(child.cloneNode(true))
              document.body.append(native)
              const unmarked = [...native.querySelectorAll(`[data-line]`)].map(
                (n) => n.getBoundingClientRect().top
              )
              nativePeriods = [
                unmarked[1] - unmarked[0],
                unmarked[2] - unmarked[1],
              ]
              const context = document.createElement(`canvas`).getContext(`2d`)
              context.font = `normal 400 ${nativeSizes[i]}px josefin-sans`
              const ascent = context.measureText(`Agypqj`).fontBoundingBoxAscent
              for (const line of native.querySelectorAll(`[data-line]`)) {
                const marker = document.createElement(`i`)
                marker.dataset.nativeBaseline = ``
                marker.style.cssText = `display:inline;font-size:0;font-size-adjust:none;line-height:0;margin:0;padding:0;vertical-align:baseline;`
                const end = line.lastChild
                if (end?.nodeType === 3 && end.textContent.endsWith(`\n`)) {
                  const newline = end.splitText(end.textContent.length - 1)
                  line.insertBefore(marker, newline)
                } else line.append(marker)
              }
              const marked = [
                ...native.querySelectorAll(`[data-native-baseline]`),
              ].map((n) => n.getBoundingClientRect().top)
              nativeMarkedPeriods = [
                marked[1] - marked[0],
                marked[2] - marked[1],
              ]
              nativeBaselineDeltas = marked.map(
                (point, j) => point - (unmarked[j] + ascent)
              )
              native.remove()
            }
            return {
              nativePeriods,
              nativeMarkedPeriods,
              nativeBaselineDeltas,
              sameNode: node === window.roleNodes[i],
              sameStyles: [...document.querySelectorAll(`style`)].every(
                (s, j) => s === window.roleStyles[j]
              ),
              lineHeight: parseFloat(style.lineHeight),
              leafLineHeight: parseFloat(leaf.lineHeight),
              fontSize: parseFloat(style.fontSize),
              leafFontSize: parseFloat(leaf.fontSize),
              paddingStart: parseFloat(style.paddingBlockStart),
              paddingEnd: parseFloat(style.paddingBlockEnd),
              height: rect.height,
              above: markers[0] - rect.top,
              below: rect.bottom - markers[2],
              periods: [markers[1] - markers[0], markers[2] - markers[1]],
              firstFromFlow: markers[0] - flow.top,
              flowHeight: flow.height,
              family: style.fontFamily,
              slant: style.fontStyle,
              weight: style.fontWeight,
            }
          }),
        nativeSizes
      )
      histories.forEach((h, i) =>
        rows[label(h)].frames.push({ width, ...values[i] })
      )
    }
    await page.close()
  } catch (error) {
    Object.values(rows).forEach((r) => r.errors.push(String(error)))
  } finally {
    await browser.close()
  }
  await fs.mkdir(root + `/.scratch-vite/native-role-responsive-layout`, {
    recursive: true,
  })
  await fs.writeFile(
    root +
      `/.scratch-vite/native-role-responsive-layout/` +
      (process.env.ROLE_LAYOUT_RUN_TAG ?? `current`) +
      `-batch` +
      batch +
      `.json`,
    JSON.stringify({ rows }, null, 2) + `\n`
  )
  return rows
}
