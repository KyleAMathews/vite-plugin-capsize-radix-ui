/** Public CSS/API handoff, with implementation freedom left explicit.
 *
 * Kyle Mathews' instruction is that “oracles shouldn't prescribe production
 * behavior—just behavioral guarantees.” Removing alias-byte equality and
 * creation/append-count constraints is this audit's application of that
 * principle, not a verbatim detailed design decision attributed to Kyle.
 * Original numeric, rendered-role and selected-slot promises remain.
 */
export const behaviorLaw = {
  statement: `For every valid theme, the public facade preserves authored/default options and helpers, each tested JSON/stylesheet/alias route renders its independently expected scoped typography, and injection supplies exactly one requested selected style slot when a document exists and is inert without one. Correct serialization and native update/replacement choices are free.`,
  authority: `Decision by Kyle Mathews (GitHub KyleAMathews), 2026-12-12: an omitted body color renders typography.js's hsla(0,0%,0%,0.8) in plain CSS, while component-library adapters inherit; an authored body color, including inherit, takes precedence. Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: general spacing rhythm is normalized body font size, independent of line height. Decision by Kyle Mathews, 2026-11-21: preserve the typography.js-style API and support native CSS and Radix with one theme. Original typography.js public API: https://github.com/KyleAMathews/typography.js/blob/master/packages/typography/src/index.js . Kyle Mathews' instruction, 2026-11-26: "oracles shouldn't prescribe production behavior—just behavioral guarantees"; this audit applies that principle by removing unsupported alias-byte and create/append-count restrictions while preserving rendered typography and selected-slot results.`,
  limits: `Finite numeric themes and the unchanged original grammar/scopes/roles. A role on the default system font stack (no font named) has no font file: its glyph advances are not predicted (decision 2026-12-04); every other check applies. Every injected selected-slot result is received in its native realm. No arbitrary CSS override contract, paint/caret/editing, responsive variants, portals, full typography.js parity or browser/OS certification. Physical profile/composition/list/table spacing retain their separate active gates; numeric rhythm helper expectations remain here.`,
}
