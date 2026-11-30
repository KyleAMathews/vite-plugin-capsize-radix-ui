# Parent core-only responsive interning prototype

This is an isolated experiment. The source starts at unchanged canonical production and adopts only the agent's responsive snapshot interner and native rule hook. The universal derivation rule, helper changes and MUI static-role interning are excluded, preserving standalone fontStyle and options-only behavior by construction. Varying values with hashes, strings, escapes or URLs retain the original emitter; numeric interpolation cannot corrupt hex colors or quoted text. The class method used only by the omitted MUI experiment is removed.

No production adoption or complete oracle certification is implied. Measurements and parent receiving are complete for this bounded prototype:

- Radix three-snapshot CSS: 1,039,374 → 440,889 raw bytes; 69,854 → 27,441 gzip bytes.
- Base UI: 117,066 → 69,061 raw bytes; 9,506 → 7,383 gzip.
- shadcn: unchanged 313,260 raw / 20,792 gzip.
- MUI core plus native SSR: 2,131,186 → 2,083,459 raw bytes; native emission is preserved.
- Both standalone helper sizes remain 18.5px, including under an 11px parent.
- Responsive hex colors remain rgb(17,17,17) / rgb(34,34,34); the original prototype's invalid hex path is not used.
- The 408-element Radix fixture at eight widths has zero observed mismatches in Chrome151, Firefox153 and WebKit26.5 against the unchanged source. This is bounded differential receiving, not a Firefox correctness certificate: baseline unsupported layout remains unsupported.

Evidence: measure/results.json, equivalence/radix-summary.json, and the parent-core-intern-helper/color JSON files in the parent directory. Existing owning oracles and independent review are still needed before production promotion. Fixtures/dependencies are linked read-only inputs. No original studies or source fonts are changed.
