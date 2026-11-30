/** All emitters stop before any nested typography root, including other hosts. */
export function scopeStyles(scope: string, css: string): string {
  return css
    ? `@scope (${scope}) to ([data-typography-scope]) {\n${css}\n}`
    : css
}
