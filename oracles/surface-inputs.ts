import { owningRoot } from "./oracle-owning-source"
import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import fs from "node:fs"
import path from "node:path"
import { plan, generics, predictsAdvance } from "./surface-target-model"
const root = owningRoot
const require = createRequire(root + `/example/package.json`)
const R = require(`@radix-ui/themes`)
const React = require(`react`)
const { renderToStaticMarkup } = require(`react-dom/server`)
const hostCss = fs.readFileSync(
  require.resolve(`@radix-ui/themes/styles.css`),
  `utf8`
)
const provider = createRequire(root + `/package.json`)
const fontkit = createRequire(provider.resolve(`@capsizecss/unpack`))(
  `fontkit`
) as {
  create(bytes: Uint8Array): {
    postscriptName: string
    unitsPerEm: number
    layout(text: string): { positions: { xAdvance: number }[] }
  }
}
const e = React.createElement
const hash = (value: string | Uint8Array) =>
  createHash(`sha256`).update(value).digest(`hex`)
function fontsFor(p: ReturnType<typeof plan>) {
  const descriptors = new Map<string, { family: string; weight: number }>()
  for (const t of p.targets.filter((t) => predictsAdvance(t.families)))
    for (const family of t.families)
      if (!generics.has(family.toLowerCase()))
        descriptors.set(family + `/` + t.weight, { family, weight: t.weight })
  return [...descriptors.values()].map((d) => {
    const id = d.family.toLowerCase().replaceAll(` `, `-`)
    const file = path.join(
      root,
      `example/node_modules/@fontsource`,
      id,
      `files`,
      `${id}-latin-${d.weight}-normal.woff2`
    )
    const bytes = fs.readFileSync(file),
      font = fontkit.create(bytes)
    return {
      ...d,
      postscriptName: font.postscriptName,
      unitsPerEm: font.unitsPerEm,
      advance: font
        .layout(`Agypqj`)
        .positions.reduce((n, p) => n + p.xAdvance, 0),
      style: `normal`,
      file,
      sha256: hash(bytes),
      base64: bytes.toString(`base64`),
    }
  })
}
const text = `Agypqj`
function fixture(p: ReturnType<typeof plan>) {
  const lines = (id: string) => [
    e(`span`, { "data-line": id + `-first`, key: `first` }, text),
    e(`br`, { key: `br` }),
    e(`span`, { "data-line": id + `-last`, key: `last` }, text),
  ]
  const target = (t: ReturnType<typeof plan>[`targets`][number]) => {
    const props = { "data-target": t.id, "data-kind": t.kind, key: t.id }
    return t.kind === `native-body`
      ? e(
          R.Text,
          { ...props, as: `p`, size: String(t.nativeSize) },
          ...lines(t.id)
        )
      : t.kind === `native-heading`
        ? e(
            R.Heading,
            { ...props, as: `h6`, size: String(t.nativeSize) },
            ...lines(t.id)
          )
        : e(
            t.kind === `bare-h6` ? `h6` : t.kind === `bare-body` ? `p` : `div`,
            props,
            ...lines(t.id)
          )
  }
  const scopeProps = p.scope.startsWith(`#`)
    ? { id: p.scope.slice(1) }
    : { className: p.scope.slice(1) }
  const children = [
    target(p.targets[0]),
    ...[`flow`, `prose`].map((c) =>
      e(
        `section`,
        { className: `type-` + c, "data-wrapper": c, key: c },
        ...p.targets.filter((t) => t.context === c).map(target)
      )
    ),
  ]
  const themed =
    p.adapter === `radix`
      ? e(
          R.Theme,
          {
            ...scopeProps,
            "data-surface-root": ``,
            "data-typography-scope": ``,
          },
          ...children
        )
      : e(
          `main`,
          {
            ...scopeProps,
            "data-surface-root": ``,
            "data-typography-scope": ``,
          },
          ...children
        )
  return renderToStaticMarkup(
    e(
      React.Fragment,
      null,
      themed,
      e(
        `aside`,
        { "data-outside": `` },
        target(p.targets[p.targets.length - 1])
      )
    )
  )
}
export const observeFixture = ({
  scope,
  clean,
}: {
  scope: string
  clean: boolean
}) => {
  const root = document.querySelector(`[data-surface-root]`)
  const targets = [
    ...document.querySelectorAll<HTMLElement>(`[data-target]`),
  ].map((node) => {
    const first = node.querySelector<HTMLElement>(
        `[data-line="${node.dataset.target}-first"]`
      )!,
      last = node.querySelector<HTMLElement>(
        `[data-line="${node.dataset.target}-last"]`
      )!
    const range = document.createRange()
    range.selectNodeContents(first)
    const style = getComputedStyle(first),
      box = node.getBoundingClientRect()
    return {
      id: node.dataset.target!,
      kind: node.dataset.kind!,
      wrapper:
        node.closest(`[data-wrapper]`)?.getAttribute(`data-wrapper`) ??
        (node.closest(`[data-outside]`) ? `outside` : `root`),
      isNativeBody: node.classList.contains(`rt-Text`),
      isNativeHeading: node.classList.contains(`rt-Heading`),
      isH6: node.tagName === `H6`,
      inRoot: !!root?.contains(node),
      family: style.fontFamily,
      weight: Number(style.fontWeight),
      style: style.fontStyle,
      color: style.color,
      advance: range.getBoundingClientRect().width,
      line:
        last.getBoundingClientRect().top - first.getBoundingClientRect().top,
      box: [box.x, box.y, box.width, box.height],
      adjust: style.fontSizeAdjust,
      tracking: style.letterSpacing,
      kerning: style.fontKerning,
      features: style.fontFeatureSettings,
      variations: style.fontVariationSettings,
      optical: style.fontOpticalSizing,
      ligatures: style.fontVariantLigatures,
      stretch: style.fontStretch,
      rendering: style.textRendering,
      transform: style.textTransform,
      firstCount: node.querySelectorAll(
        `[data-line="${node.dataset.target}-first"]`
      ).length,
      lastCount: node.querySelectorAll(
        `[data-line="${node.dataset.target}-last"]`
      ).length,
    }
  })
  return {
    root: clean
      ? null
      : {
          matches: !!root?.matches(scope),
          id: root?.id,
          className: root?.className,
          marked: root?.hasAttribute(`data-typography-scope`),
          outsideMatches: !!document
            .querySelector(`[data-outside]`)
            ?.matches(scope),
        },
    targets,
  }
}
export { fontsFor, fixture, hostCss, hash, text }
