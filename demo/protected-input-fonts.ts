import fs from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"
import { prepareStaticFontFamily } from "../src/typography/font-source-build"
import type { FontInventory } from "./font-evidence"

/** One resource per face in each sizing comparison; metric views share its URL. */
export function protectedInputFonts(): Plugin {
  return {
    name: `typography-demo-shared-fonts`,
    async generateBundle() {
      const root = path.resolve(`prototype/dist`)
      const manifest = JSON.parse(
        fs.readFileSync(path.join(root, `manifest.json`), `utf8`)
      ) as {
        fonts: {
          family: string
          faces: (FontInventory[`fonts`][number][`faces`][number] & {
            file: string
          })[]
        }[]
      }
      const groups = []
      for (const font of manifest.fonts) {
        const assets = font.faces.map((f) => ({
          family: font.family,
          weight: f.weight,
          style: `normal` as const,
          instance: `static` as const,
          resource: f.resource,
          bytes: fs.readFileSync(path.join(root, f.file)),
          descriptors: { display: `swap` as const },
        }))
        const asset = await prepareStaticFontFamily(assets, {
          strategy: `experimental-upm-v1`,
        })
        const compiledCSS = await prepareStaticFontFamily(assets, {
          strategy: `css-normalization-v1`,
        })
        // Literal authored names in demo decoration/previews share the active route.
        // The CSS-sized route retains its original em and uses normal CSS correction.
        const css =
          compiledCSS.status === `ready`
            ? (() => {
                const family = font.family,
                  input = { ...compiledCSS.input, family }
                const faces = compiledCSS.faces.map((f) => ({
                  ...f,
                  asset: { ...f.asset, family },
                  measurement: { ...f.measurement, family },
                }))
                const binding = {
                  ...compiledCSS.binding,
                  family,
                  input,
                  faces: compiledCSS.binding.faces.map((f) => ({
                    ...f,
                    measurement: { ...f.measurement, family },
                  })),
                }
                return {
                  ...compiledCSS,
                  family,
                  faces,
                  measurements: faces.map((f) => f.measurement),
                  binding,
                  input,
                }
              })()
            : compiledCSS
        groups.push({ asset, css, authored: font.family })
      }
      const emitted = new Set<string>(),
        registrations = new Set<string>(),
        cssNames: string[] = [],
        assetNames: string[] = []
      const emit = (fileName: string, source: string | Uint8Array) => {
        if (!emitted.has(fileName)) {
          this.emitFile({ type: `asset`, fileName, source })
          emitted.add(fileName)
        }
      }
      for (const g of groups)
        for (const [mode, prepared] of [
          [`asset`, g.asset],
          [`css`, g.css],
        ] as const) {
          if (prepared.status !== `ready`) continue
          for (const source of [
            prepared,
            ...(prepared.block.status === `ready` ? [prepared.block] : []),
          ])
            for (const { asset } of source.faces) {
              const fileName = `assets/font-${asset.resource.slice(7)}.woff2`
              emit(fileName, asset.bytes)
              const face = (family: string) => {
                const d = asset.descriptors,
                  ranges = d?.unicodeRanges
                return `@font-face{font-family:${JSON.stringify(family)};src:url("./${fileName}") format("woff2");font-weight:${asset.weight};font-style:${asset.style};font-display:${d?.display ?? `swap`};${ranges ? `unicode-range:${ranges.map((r) => `U+${r.start.toString(16)}-${r.end.toString(16)}`).join(`,`)};` : ``}${d?.ascentOverride === undefined ? `` : `ascent-override:${d.ascentOverride}%;descent-override:${d.descentOverride!}%;line-gap-override:${d.lineGapOverride!}%;`}}`
              }
              // Authored CSS-mode names live only in the active names sheet. An
              // unconditional copy here would override the asset-mode public name.
              if (mode !== `css` || source !== prepared)
                registrations.add(face(source.family))
              if (source === prepared)
                (mode === `asset` ? assetNames : cssNames).push(
                  face(g.authored)
                )
            }
        }
      emit(`prepared-fonts.css`, [...registrations].join(`\n`))
      emit(`fonts.css`, cssNames.join(`\n`))
      emit(`prepared-font-names.css`, assetNames.join(`\n`))
      emit(
        `input-sources.json`,
        JSON.stringify(
          groups.map((g) =>
            g.css.status === `ready`
              ? g.css.input
              : {
                  status: `unverified`,
                  sourceFamily: g.authored,
                  css: ``,
                  reason: g.css.reason,
                  requested: [],
                }
          )
        )
      )
      emit(
        `prepared-font-sources.json`,
        JSON.stringify({
          sources: groups.map((g) => g.asset.binding),
          cssSources: groups.map((g) => g.css.binding),
          inputSources: groups.flatMap((g) =>
            g.asset.status === `ready` ? [g.asset.input] : []
          ),
        })
      )
    },
  }
}
