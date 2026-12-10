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
 * Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-10: the head
 * snippet ships as fontLoadingSnippet(theme) plus a separate small Vite
 * plugin; the legacy plugin is unchanged.
 */
import type { Plugin } from "vite"
import {
  fontLoadingMarker,
  fontLoadingSnippet,
  type FontLoadingTheme,
} from "./font-loading-snippet"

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
  theme: FontLoadingTheme
  /** A CSP nonce for the inline script. */
  nonce?: string
}): Plugin {
  return {
    name: `typography-head`,
    transformIndexHtml: {
      // After Vite's own transforms, so the built CSS links are in place.
      order: `post`,
      handler: (html) =>
        insertFontLoadingSnippet(
          html,
          fontLoadingSnippet(options.theme, { nonce: options.nonce })
        ),
    },
  }
}
