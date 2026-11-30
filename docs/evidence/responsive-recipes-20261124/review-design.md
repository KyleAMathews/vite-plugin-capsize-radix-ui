# Responsive and paragraph recipe design review

Reviewed November 24, 2026 with installed `oracles-review`, full glossary and checklist v1. This is an independent design review, not evidence of implemented behavior. No production or oracle files were modified.

## Authority recovered

The inherited conversation includes Kyle Mathews (GitHub KyleAMathews), November 24: “ok approve both decisions.” The canonical TODO's “November24 approved follow-up” records both decisions as approved and describes “cumulative viewport/named-container SSR recipes, exclusive paragraph gap/indent modes and DevTools controls.” The concrete pre-approval handoff is `work/headless-input-20261124/next-steps.md`, lines 27–31:

- Mobile-first cumulative min-width theme overrides compiled to SSR CSS for viewport or a named container.
- Recompute roles, leading and spacing together.
- Paragraph separation uses gap OR indent; only adjacent paragraphs indent; other blocks keep ordinary gaps.
- Default behavior stays unchanged.

Canonical TODO lines 394–398 also require responsive body/heading/code roles, readable measure, paragraph spacing and indentation to work together; continuing paragraphs indent, openings do not; explicit native component margin overrides, including zero, retain priority. The inherited user direction excludes arbitrary CSS override inference and font-feature ownership. These are adopted boundaries; do not ask Kyle to approve them again. The source record does not specify exact public option names, breakpoint number units, duplicate-threshold ordering, a default indent magnitude, or interactions between responsive schedules and named context inheritance. Those are API representation decisions, not reasons to suspend work on the approved promises. State the chosen representation plainly and test its behavior without presenting invented aesthetic values as historical authority.

## Independent predictions

A base theme of 16px and ratio 2 with a 600px override to 18px and a 900px override to ratio 1.5 resolves to 16px/2 below 600, 18px/2 from 600 inclusive to 900 exclusive, and 18px/1.5 from 900 inclusive. The 900px snapshot retains the earlier 18px change. A max-width schedule, strictly-greater comparison, or per-step reset breaks the adopted cumulative minimum-width promise.

For body size 16px, line height 24px and implicit block gap 16px, two one-line continuing paragraphs have reference-baseline distance 40px in gap mode and 24px in indent mode. The latter's second paragraph has the authored indent. The opening paragraph and a paragraph after a heading/list/quote have no automatic indent. Ordinary structural spacing survives. Changing vertical profile does not alter these reference distances. An explicitly authored native component margin, even zero, wins on its edge under the existing integration contract.

## Implementation design that fits the boundary

Use one schedule of authored option patches and compile cumulative scalar Typography snapshots before emitting any CSS. Existing scalar defaults, exact source metadata, contexts and normalized quantities remain the basis of each snapshot. Emit the base stylesheet followed by ascending min-width query blocks, keeping scope boundaries intact. A pure resolver can independently expose a snapshot at an explicit width for diagnostics; it must not require `window`, fonts or DOM measurement. Generated CSS selects the actual environment. Do not hide environment selection inside existing scalar helpers such as `rhythm()` during SSR.

Every adapter must consume the same selected snapshot. Reusing adapters as emitters for each scalar snapshot is simpler than adding a second role/spacing model. Keep font-face rules valid at their normal global boundary; take care not to duplicate prepared asset definitions inside unsupported query nesting. In the named-container mode, use an explicit named outer container and an inner theme root. A size query cannot use a root's own container dimensions to style that root. Document the required wrapper, and ensure a portal outside the container has an explicit container/environment contract rather than claiming it follows its source page magically.

A discriminated paragraph recipe can preserve existing gap mode by omission and make gap+indent impossible to author together. The existing `blockMarginBottom` remains the ordinary structural gap. Indent mode removes only the implicit gap on a p→p boundary and supplies a normalized-body-based indent; it does not zero all paragraph margins. Separate emitted paragraph gap/indent tokens from ordinary block-gap tokens so app CSS uses the same context. The exact indent amount should be authored through existing quantity machinery or clearly documented defaults, rather than tied to a font's physical em.

The panel is a controlled settings component, so it should emit the same authored recipe fields as the engine rather than synthesizing hidden CSS. Preserve explicit panel overrides during preset changes. A responsive preview size/environment is editor state; it should not replace or mutate authored theme breakpoint values.

## Concrete risks found by reading source

1. **MUI can remain stale even if core CSS responds.** `createMuiThemeOptions` embeds literal roles, control heights and a numeric spacing value in native ThemeOptions. Merely wrapping `typography.toString()` in media/container queries leaves MUI headings, inputs, buttons, `Stack` gaps and other native spacing at the base snapshot. Extend native role/component rules and native spacing to the same query-dependent variables/overrides. Test actual MUI components with `sx` and native spacing, not only emitted CSS strings.
2. **Paragraph boundaries have three native edge channels.** Generic prose uses literal block gap plus profile offsets; Radix uses `--margin-bottom` fallback; MUI uses `--type-margin-end`. A blanket p margin reset removes profile compensation and erases explicit native values. A blanket p+p negative top margin can cancel an explicit prior edge. Exercise p→p, p→heading, heading→p and p→list→p separately, including explicit zero/end margins.
3. **Nested prose needs local adjacency.** Direct sibling `p + p` matches continuing groups, including paragraphs within quotes/list items, without inventing continuity through intervening structures. Existing internal nested-list trim behavior is a separate unresolved boundary; do not silently introduce wrappers to solve it in this slice.
4. **Container selection differs from viewport selection.** Construct two same-named containers with different widths while holding viewport fixed, and an unrelated named container, to reject viewport fallbacks or accidental nearest-container selection. A root-as-own-container fixture would never prove root tokens respond.
5. **Snapshot compilation must preserve exact face evidence.** Reconstruct each snapshot with the same original source, prepared input assets and reference context. Test role sizes, code source relationships, line heights, spacing and profile offsets together so a size-only override cannot leave derived values stale.
6. **Context selection currently merges scalar options before dependent defaults.** Exclude responsive/config keys from scalar `.options`; preserve existing `context()` behavior. State and test how a context receives its own authored schedule before introducing more than one override precedence rule.
7. **Public adjacent surfaces are strict.** `mcp/src/schema.ts` uses strict objects; new settings will be rejected until schema forwarding is extended. `skills/typography-theme/SKILL.md` currently says responsive/indent modes do not exist. Update docs and skills in the release; if MCP support is deferred, state that specific limit rather than allowing accidental silent field loss.

## Oracle requirements for this slice

- Predict cumulative option resolution from authored plans, independently of production's snapshot compiler (ORC-001/002). Use a fold or equivalent input-only reference, not production-resolved `.options` as expected values.
- Observe each threshold just below, exactly equal and just above; two overlapping changes must affect different fields so a reset cannot pass (ORC-013).
- Generate fractional base sizes/thresholds, 0/one/several steps, omitted/dependent defaults, multiple contexts, body versus heading/code, at least two profiles, density and explicit zero paragraph margin requests (ORC-004/015).
- Check at every resize checkpoint, in both directions; do not check only the final return to base (ORC-005).
- SSR checks must run with no document/window and emit all query branches. Browser receiving must disable library JS for the CSS-responsive proof; native-input observers are a separate scope (ORC-014).
- Calibrate reset-at-each-step, off-by-one threshold, viewport-used-for-container, stale MUI spacing, indent+gap, indent-first-paragraph, dropped profile offsets and erased explicit margin designs (ORC-006).
- Keep fixed-seed and random campaigns with the same grammar/budget, constructed reach and direct replay (ORC-007/015). Use existing scalar oracles as neighbors; do not broaden their claims without receiving evidence.
- Keep original pre-implementation absence/ignored-config failures as the RED witness. Keep semantic mutation outcomes distinct from setup failures. Record hashes and exact implementation/review limits for the prerelease (ORC-010/012).
- Model is input-only resolution/composition; a stateful lifecycle model is unnecessary, so ORC-008 applies only if editor override state is added. ORC-009 mapping: breakpoint schedule → query-bound authored patches; snapshot → complete scalar theme; reference paragraph edge → implicit recipe gap plus retained protective offsets, with explicit native margin as the existing winning channel. ORC-011 is addressed by actual CSS/browser receiving against the independent width-to-snapshot model. ORC-016 requires all regressions to enter the same oracle route.

No current responsive implementation was found, so this review makes no GREEN, closure or package-readiness claim. Stable browser compatibility, all nested composition/portal cases, cross-OS paint and unspecified fluid interpolation remain outside the evidence here; none is silently certified by the proposed SSR recipe compiler.
