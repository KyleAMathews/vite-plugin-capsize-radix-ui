/**
 * A small Vite plugin that puts the font runtime's head snippet into
 * index.html: right after the last stylesheet in `<head>` (the theme's faces
 * are defined there, and an inline script after a pending stylesheet waits
 * for it), or first in `<head>` when there is none.
 *
 * ```ts
 * // vite.config.ts
 * import { typographyHead } from "vite-plugin-capsize-radix/typography/vite"
 * export default { plugins: [typographyHead({ theme, nonce })] }
 * ```
 *
 * In a build it also preloads the web font files the first paint needs
 * (fontPreloadLinks), read from the bundle's CSS, first in `<head>`; pass
 * `preload: false` to leave them out, or `{ weights }` to choose. The dev
 * server has no bundle to read, so it preloads nothing.
 *
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-10: the head
 * snippet ships as fontLoadingSnippet(theme) plus a separate small Vite
 * plugin; the legacy plugin is unchanged. Decision by Kyle Mathews,
 * 2026-12-11: make preloading easy.
 */
import path from "node:path"
import type { Plugin } from "vite"
import {
  fontLoadingMarker,
  fontLoadingSnippet,
  type FontLoadingTheme,
} from "./font-loading-snippet"
import { fontPreloadLinks, type FontPreloadTheme } from "./font-preload"

/** The attribute that marks the preload links, so they are inserted once. */
const preloadMarker = `data-typography-preload`

/** index.html with the preload links first in <head> (after a leading <meta charset>), once. */
export function insertFontPreloadLinks(html: string, links: string) {
  if (!links || html.includes(preloadMarker)) return html
  const head = /<head\b[^>]*>/i.exec(html)
  if (!head) return html
  let at = head.index + head[0].length
  const charset = /^\s*<meta\s+charset=[^>]*>/i.exec(html.slice(at))
  if (charset) at += charset[0].length
  const marked = links.replace(/<link /g, `<link ${preloadMarker} `)
  return `${html.slice(0, at)}\n${marked}${html.slice(at)}`
}

/** index.html with the snippet inserted once (see typographyHead). */
export function insertFontLoadingSnippet(html: string, snippet: string) {
  if (!snippet || html.includes(fontLoadingMarker)) return html
  const head = /<head\b[^>]*>/i.exec(html)
  if (!head) return html
  const start = head.index + head[0].length
  const end = html.slice(start).search(/<\/head\s*>/i)
  const inner = end < 0 ? html.slice(start) : html.slice(start, start + end)
  let at = start
  for (const m of inner.matchAll(
    /<link\b[^>]*\brel=["']?stylesheet["']?[^>]*>|<style\b[^>]*>[\s\S]*?<\/style\s*>/gi
  ))
    at = start + m.index! + m[0].length
  return `${html.slice(0, at)}\n${snippet}${html.slice(at)}`
}

export function typographyHead(options: {
  theme: FontLoadingTheme & FontPreloadTheme
  /** A CSP nonce for the inline script. */
  nonce?: string
  /**
   * Preload the first paint's web font files (default true), or choose their
   * weights. On by default (decision by Kyle Mathews, 2026-12-11): fonts in an
   * external stylesheet arrive about 110 ms sooner in every engine, while
   * Chromium holds its first paint about 100 ms for a preloaded font.
   */
  preload?: boolean | { weights?: readonly number[] }
}): Plugin {
  let base = `/`
  return {
    name: `typography-head`,
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      // After Vite's own transforms, so the built CSS links are in place.
      order: `post`,
      handler: (html, ctx) => {
        let out = insertFontLoadingSnippet(
          html,
          fontLoadingSnippet(options.theme, { nonce: options.nonce })
        )
        if (options.preload !== false && ctx.bundle) {
          const links = Object.values(ctx.bundle)
            .filter((c) => c.type === `asset` && c.fileName.endsWith(`.css`))
            .map((c) => {
              const asset = c as {
                fileName: string
                source: string | Uint8Array
              }
              const css =
                typeof asset.source === `string`
                  ? asset.source
                  : new TextDecoder().decode(asset.source)
              return fontPreloadLinks(options.theme, {
                css,
                weights:
                  typeof options.preload === `object`
                    ? options.preload.weights
                    : undefined,
                // CSS urls are relative to the stylesheet unless absolute.
                resolveUrl: (url) =>
                  /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(url)
                    ? url
                    : `${base}${path.posix.normalize(path.posix.join(path.posix.dirname(asset.fileName), url))}`,
              })
            })
          // One link per file across stylesheets.
          const unique = [
            ...new Set(links.join(``).match(/<link [^>]*>/g) ?? []),
          ]
          out = insertFontPreloadLinks(out, unique.join(``))
        }
        return out
      },
    },
  }
}
