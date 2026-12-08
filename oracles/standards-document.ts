/**
 * Oracle fixture documents render in standards mode, as real apps do. A
 * document without `<!doctype html>` renders in quirks mode, which changes
 * line-height computation (the line-height quirk) and list-marker placement,
 * so an oracle on a quirks page measures a layout users never see. Decision
 * by Kyle Mathews (GitHub KyleAMathews), 2026-12-08: oracle fixture pages
 * render in standards mode (<!doctype html>).
 *
 * ```ts
 * standardsDocument(`<div id="root"></div>`) // → `<!doctype html><div id="root"></div>`
 * standardsDocument(`<!DOCTYPE html><p>x</p>`) // → unchanged
 * ```
 */
const doctype = /^\s*<!doctype html(?:\s[^>]*)?>/i

/** `html` as a standards-mode document: prefixed with `<!doctype html>` unless it has one. */
export function standardsDocument(html: string): string {
  return doctype.test(html) ? html : `<!doctype html>` + html
}

/** Whether `html` starts with the HTML doctype, so it renders in standards mode. */
export const hasStandardsDoctype = (html: string): boolean => doctype.test(html)
