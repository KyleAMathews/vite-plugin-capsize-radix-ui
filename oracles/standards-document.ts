/**
 * Oracle fixture documents render in standards mode, as real apps do. A
 * document without `<!doctype html>` renders in quirks mode, which changes
 * line-height computation (the line-height quirk) and list-marker placement,
 * so an oracle on a quirks page measures a layout users never see. Decision
 * by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: oracle fixture pages
 * render in standards mode (<!doctype html>).
 *
 * They also declare their language, as real apps do: without `lang`, generic
 * families (`monospace` in WebKit) and fallback fonts follow the browser's
 * locale instead of the page.
 *
 * ```ts
 * standardsDocument(`<div id="root"></div>`) // → `<!doctype html><html lang="en"><div id="root"></div>`
 * standardsDocument(`<!DOCTYPE html><html lang="de"><p>x</p>`) // → unchanged
 * ```
 */
const doctype = /^\s*<!doctype html(?:\s[^>]*)?>/i
const htmlTag = /^\s*<html\b([^>]*)>/i

/**
 * `html` as a standards-mode document with a language: prefixed with
 * `<!doctype html>` unless it has one, and `lang="en"` on its html element
 * (inserted when it has none) unless it already declares a language.
 */
export function standardsDocument(html: string): string {
  const head = html.match(doctype)?.[0] ?? `<!doctype html>`
  const rest = html.match(doctype) ? html.slice(head.length) : html
  const tag = rest.match(htmlTag)
  if (!tag) return `${head}<html lang="en">${rest}`
  if (/\blang\s*=/i.test(tag[1])) return `${head}${rest}`
  return `${head}<html lang="en"${tag[1]}>${rest.slice(tag[0].length)}`
}

/** Whether `html` starts with the HTML doctype, so it renders in standards mode. */
export const hasStandardsDoctype = (html: string): boolean => doctype.test(html)

/** Whether `html` starts with the doctype and an html element that declares a language. */
export const declaresLanguage = (html: string): boolean => {
  const head = html.match(doctype)?.[0]
  if (head === undefined) return false
  const tag = html.slice(head.length).match(htmlTag)
  return !!tag && /\blang\s*=/i.test(tag[1])
}
