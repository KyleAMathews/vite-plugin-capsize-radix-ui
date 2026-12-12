import process from "node:process"
import fs from "node:fs/promises"
import path from "node:path"
import crypto from "node:crypto"
import { fileURLToPath } from "node:url"
import { createRequire } from "node:module"
import { Buffer } from "node:buffer"
import { Typography } from "../src/typography/typography.ts"
import { options } from "./native-control-size-options.ts"
import {
  histories,
  widths,
  label,
} from "./native-control-size-ownership-histories.mjs"
import { standardsDocument } from "./standards-document.ts"
const directory = path.dirname(fileURLToPath(import.meta.url)),
  root = path.resolve(directory, `..`),
  req = createRequire(root + `/package.json`),
  native = createRequire(root + `/example/package.json`)
const React = native(`react`),
  Radix = native(`@radix-ui/themes`),
  { renderToStaticMarkup } = native(`react-dom/server`),
  { chromium } = native(`playwright`),
  fontkit = createRequire(req.resolve(`@capsizecss/unpack`))(`fontkit`)
const output = path.join(root, `.scratch-vite/native-control-size-ownership`)
await fs.mkdir(output, { recursive: true })
const hash = (x) => crypto.createHash(`sha256`).update(x).digest(`hex`)
const input = JSON.parse(
  await fs.readFile(
    directory + `/native-control-size-ownership-font-inputs.json`,
    `utf8`
  )
)
const shape = {
  letterSpacing: `normal`,
  wordSpacing: `normal`,
  textTransform: `none`,
  fontStretch: `normal`,
  fontKerning: `normal`,
  fontVariantLigatures: `normal`,
  fontFeatureSettings: `normal`,
  fontVariationSettings: `normal`,
  fontOpticalSizing: `none`,
  fontSynthesis: `none`,
}

let pending
let consumed = new Set()
let batchSerial = 0
export function receive(h) {
  const key = label(h)
  if (!pending || consumed.has(key)) {
    pending = run(++batchSerial)
    consumed = new Set()
  }
  consumed.add(key)
  return pending.then((rows) => rows[key])
}
async function run(batch) {
  const sourceRoot = process.env.NATIVE_SIZE_SOURCE_ROOT ?? root
  // Source hashes bind the graph as diagnostic evidence. Runtime fault
  // instrumentation remains free to transform the static Typography import.
  const names = (await fs.readdir(sourceRoot + `/src/typography`))
    .filter((name) => name.endsWith(`.ts`))
    .sort()
  const files = Object.fromEntries(
    await Promise.all(
      names.map(async (name) => {
        const file = `src/typography/` + name
        return [file, hash(await fs.readFile(sourceRoot + `/` + file))]
      })
    )
  )
  const manifestBytes = Buffer.from(JSON.stringify({ files }))
  const theme = new Typography(options, { fonts: input.anchors }),
    compiled = theme.toString({ adapter: `radix`, scope: `.ownership-root` })
  const queries = histories
    .flatMap((h, i) =>
      h.publicQuery
        ? [
            `@media (min-width:519px){:scope :where([data-control="${i}"]){${Object.entries(
              theme.fontStyle(false, 32)
            )
              .map(([k, v]) => `${k}:${v};`)
              .join(``)}}`,
          ]
        : []
    )
    .join(`\n`)
  const pivot = compiled.indexOf(`@media (min-width: 520px)`)
  const css = queries
    ? compiled.slice(0, pivot) + queries + compiled.slice(pivot)
    : compiled
  const e = React.createElement,
    leaf = (i, kind, raw) =>
      e(
        `span`,
        {
          [`data-sample`]: i + `-` + kind,
          style: {
            ...shape,
            ...(kind === `source` && raw ? { fontSize: raw + `px` } : {}),
          },
        },
        `Agypqj`
      )
  const control = (h, i) => {
    const Component = {
      heading: Radix.Heading,
      text: Radix.Text,
      em: Radix.Em,
      strong: Radix.Strong,
      quote: Radix.Quote,
      link: Radix.Link,
    }[h.role]
    const labelNode = e(
      `span`,
      { className: `type-control-label` },
      leaf(i, `source`, h.rawSource),
      ` `,
      e(`code`, null, leaf(i, `code`))
    )
    const childProps = h.child === null ? {} : { size: h.child }
    let node = h.standalone
      ? e(
          Component,
          {
            ...childProps,
            ...([`heading`, `text`].includes(h.role) ? { as: `span` } : {}),
            [`data-control`]: i,
          },
          labelNode
        )
      : e(
          Radix.Button,
          {
            ...(h.button === null ? {} : { size: h.button }),
            asChild: true,
            [`data-control`]: i,
          },
          e(Component, childProps, labelNode)
        )
    if (h.stack) {
      const types = {
        heading: Radix.Heading,
        em: Radix.Em,
        strong: Radix.Strong,
        quote: Radix.Quote,
      }
      const inner = h.stack.reduceRight(
        (child, role, index) =>
          e(
            types[role],
            {
              ...(index < h.stack.length - 1 ? { asChild: true } : {}),
              ...(role === `heading` ? { size: `6` } : {}),
            },
            child
          ),
        labelNode
      )
      node = e(
        Radix.Button,
        { size: h.button, asChild: true, [`data-control`]: i },
        inner
      )
    }
    if (h.ancestor === `heading`)
      node = e(
        Radix.Heading,
        { as: `div`, size: h.ancestorSize ?? `6`, [`data-native-ancestor`]: i },
        leaf(i + `-ancestor`, `source`),
        ` `,
        e(`code`, null, leaf(i + `-ancestor`, `code`)),
        node
      )
    if (h.ancestor === `button`)
      node = e(
        Radix.Button,
        { size: h.ancestorSize ?? `2`, [`data-native-ancestor`]: i },
        leaf(i + `-ancestor`, `source`),
        ` `,
        e(`code`, null, leaf(i + `-ancestor`, `code`)),
        ` `,
        node
      )
    if (h.codeBlock) node = e(`pre`, { [`data-code-block`]: i }, node)
    return e(React.Fragment, { key: i }, node)
  }
  const scene = renderToStaticMarkup(
    e(
      Radix.Theme,
      { className: `ownership-root`, [`data-typography-scope`]: `` },
      ...histories.map(control)
    )
  )
  const hostPath = native.resolve(`@radix-ui/themes/styles.css`),
    host = await fs.readFile(hostPath, `utf8`)
  // This host input contains no typography product code. A pure nominal scale
  // exposes installed native CSS priority before the candidate packet runs.
  const tokens = [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1, 1.5, 2].map(
    (step) => 16 * 2 ** step
  )
  const nominal =
    `.ownership-root{font-family:josefin-sans;font-size:16px;font-weight:400;line-height:23.2px;` +
    Object.entries({
      [`--default-font-family`]: `josefin-sans`,
      [`--heading-font-family`]: `literata`,
      [`--heading-font-size-adjust`]: `1`,
      [`--em-font-size-adjust`]: `1`,
      [`--em-font-family`]: `josefin-sans`,
      [`--em-font-style`]: `italic`,
      [`--em-font-weight`]: `inherit`,
      [`--strong-font-family`]: `josefin-sans`,
      [`--strong-font-size-adjust`]: `1`,
      [`--quote-font-family`]: `josefin-sans`,
      [`--quote-font-size-adjust`]: `1`,
      [`--font-weight-regular`]: `400`,
      [`--font-weight-medium`]: `500`,
      [`--font-weight-bold`]: `700`,
      ...Object.fromEntries(
        tokens.map((r, i) => [`--font-size-` + (i + 1), r + `px`])
      ),
    })
      .map(([k, v]) => k + `:` + v + `;`)
      .join(``) +
    `} .ownership-root code{font-family:source-code-pro;font-size:inherit;font-style:inherit;font-weight:inherit}.ownership-root pre{font-family:source-code-pro;font-size:19px;line-height:27px}.ownership-root pre :is(.rt-Heading,.rt-Text,code){font-size:inherit;font-family:inherit;line-height:inherit}`
  await fs.writeFile(output + `/nominal.css`, nominal)
  const html =
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><style id="native-host">` +
    host +
    `</style><style id="packet"></style></head><body>` +
    scene +
    `</body></html>`
  await fs.writeFile(output + `/scene.html`, html)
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
      if (hash(bytes) !== f.sha256) throw Error(`Font hash:` + f.file)
      return {
        ...f,
        base64: bytes.toString(`base64`),
        postscriptName: fontkit.create(bytes).postscriptName,
      }
    })
  )
  const runTag = process.env.NATIVE_SIZE_RUN_TAG ?? `current`
  const rows = Object.fromEntries(
    histories.map((h) => [
      label(h),
      {
        history: h,
        frames: [],
        nativeInputs: [],
        errors: [],
        sourceManifestSha256: hash(manifestBytes),
        cssSha256: hash(css),
        hostSha256: hash(host),
        nominalSha256: hash(nominal),
        htmlSha256: hash(html),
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
    await page.route(`http://127.0.0.1/size-ownership`, (route) =>
      route.fulfill({ contentType: `text/html`, body: standardsDocument(html) })
    )
    await page.goto(`http://127.0.0.1/size-ownership`)
    const receipts = await page.evaluate(async (fonts) => {
      const result = []
      for (const f of fonts) {
        const bytes = Uint8Array.from(atob(f.base64), (c) => c.charCodeAt(0)),
          digest = [
            ...new Uint8Array(
              await globalThis.crypto.subtle.digest(`SHA-256`, bytes)
            ),
          ]
            .map((n) => n.toString(16).padStart(2, `0`))
            .join(``)
        if (digest !== f.sha256) throw Error(`Browser font hash`)
        const face = await new FontFace(f.family, bytes.buffer, {
          weight: String(f.weight),
          style: f.style,
          display: `block`,
        }).load()
        document.fonts.add(face)
        result.push({
          family: f.family,
          weight: f.weight,
          style: f.style,
          sha256: digest,
          status: face.status,
        })
      }
      await document.fonts.ready
      window.ownershipSamples = [...document.querySelectorAll(`[data-sample]`)]
      window.ownershipStyles = [...document.querySelectorAll(`style`)]
      return result
    }, fonts)
    Object.values(rows).forEach((r) => (r.fontReceipts = receipts))
    const cdp = await page.context().newCDPSession(page)
    await cdp.send(`DOM.enable`)
    await cdp.send(`CSS.enable`)
    const { root: dom } = await cdp.send(`DOM.getDocument`)
    const settle = () =>
      page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          document
            .getAnimations()
            .filter((a) => a.effect?.getTiming().iterations !== Infinity)
            .map((a) => a.finished.catch(() => {}))
        )
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        )
      })
    for (const phase of [`native-input`, `candidate`]) {
      await page.evaluate(
        (css) => {
          document.querySelector(`#packet`).textContent = css
        },
        phase === `native-input` ? nominal : css
      )
      for (const width of widths) {
        await page.setViewportSize({ width, height: 2000 })
        await settle()
        const observed = await page.evaluate(() => ({
          sameStyles: [...document.querySelectorAll(`style`)].every(
            (s, i) => s === window.ownershipStyles[i]
          ),
          samples: [...document.querySelectorAll(`[data-sample]`)].map(
            (node, i) => {
              const style = getComputedStyle(node),
                range = document.createRange()
              range.selectNodeContents(node)
              return {
                id: node.dataset.sample,
                sameNode: node === window.ownershipSamples[i],
                size: parseFloat(style.fontSize),
                advance: range.getBoundingClientRect().width,
                family: style.fontFamily,
                weight: Number(style.fontWeight),
                slant: style.fontStyle,
                lineHeight: style.lineHeight,
                fontSynthesis: style.fontSynthesis,
                fontOpticalSizing: style.fontOpticalSizing,
                referenceSize: parseFloat(
                  getComputedStyle(
                    node.closest(`[data-control],[data-native-ancestor]`)
                  ).fontSize
                ),
                letterSpacing: style.letterSpacing,
              }
            }
          ),
        }))
        if (phase === `candidate`)
          for (const sample of observed.samples) {
            const { nodeId } = await cdp.send(`DOM.querySelector`, {
              nodeId: dom.nodeId,
              selector: `[data-sample="` + sample.id + `"]`,
            })
            const { fonts: selected } = await cdp.send(
              `CSS.getPlatformFontsForNode`,
              { nodeId }
            )
            sample.fonts = selected.map((f) => ({
              ...f,
              resource: fonts.find((g) => g.postscriptName === f.postScriptName)
                ?.sha256,
            }))
          }
        histories.forEach((h, i) => {
          const row = rows[label(h)],
            samples = observed.samples.filter(
              (s) => s.id === i + `-source` || s.id === i + `-code`
            )
          if (phase === `native-input`)
            row.nativeInputs.push({
              width,
              size: samples[0].referenceSize,
              family: samples[0].family,
              weight: samples[0].weight,
              slant: samples[0].slant,
              ancestor:
                observed.samples.find((s) => s.id === i + `-ancestor-source`) ??
                null,
              sameNode: samples[0].sameNode,
              sameStyles: observed.sameStyles,
            })
          else
            row.frames.push({
              width,
              sameStyles: observed.sameStyles,
              samples,
              ancestorSamples: observed.samples.filter((s) =>
                s.id.startsWith(i + `-ancestor-`)
              ),
            })
        })
      }
    }
    await page.close()
  } catch (error) {
    Object.values(rows).forEach((r) => r.errors.push(String(error)))
  } finally {
    await browser.close()
  }
  await fs.mkdir(output + `/receipts`, { recursive: true })
  await fs.writeFile(
    output +
      `/receipts/` +
      runTag +
      `-batch` +
      batch +
      `-` +
      hash(manifestBytes) +
      `.json`,
    JSON.stringify(
      { kind: `native-size-ownership-retained-receiving`, options, rows },
      null,
      2
    ) + `\n`
  )
  return rows
}
