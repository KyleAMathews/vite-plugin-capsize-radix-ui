/** CSS-only ownership of headless focus decoration at marked theme boundaries. */
export function controlFocusStyles(): string {
  return `/* The nearest same-scope frame owns focus paint; the editor owns text/caret. */
:scope :where(.type-control-frame:has(input.type-control-input:focus-visible):not(:has(.type-control-frame input.type-control-input:focus-visible, [data-typography-scope] input.type-control-input:focus-visible))) {
  outline: auto;
}
:scope :where(input.type-control-input:focus-visible) {
  outline: auto;
}
:scope :where(.type-control-frame) :where(input.type-control-input:focus-visible) {
  outline: none;
}`
}
