# Independent native integration recheck — 2026-11-23

Reviewer `/root/review_integration_registration`. Installed oracles-review, checklist and glossary reread in full before this recheck. Only scratch files were written. Reviewed dirty source snapshot has base HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; exact hashes in `review-integration-final-hashes.json`, and normalizer/code-style copies under `review-final-*`.

**Current verdict:** original descendant double adjustment and C-I1 weighted pre-root defect are repaired in the independently tested paths. One further accepted-law violation remains confirmed: inverse inline wrappers let a nested native source role escape code substitution. This report is the final review snapshot of this iteration, not approval of complete bug-class closure. The parent is extending receiving before further production repair.

## Repaired C-I1 and adjacent current successes

The current body normalizer excludes code-family roots and subtrees. Actual Radix Text/Heading merged onto pre now has `font-size-adjust:none`, the authored code family, correct physical em and authored line height. All64 block cases per serializer pass independent x-advance expectations: root/descendant native role × Text/Heading × code/plain × normal/italic × weights300/400/500/700. This includes every variant of the original C-I1 witness. The code physical9px Inter-reference role remains~10.1092px in Source Code Pro; no raw em-size rewrite was used.

The new same-element code/em selector also retains italic on merged native Em/code. Current real-browser probe has144 inline/emphasis observations per serializer: merged/wrapped Text/Heading with code/kbd/samp/native Code across four weights and both styles, plus Strong/Em merged/wrapped roots for every code-family form. All144 pass independent physical size, shaped-x advance, weight, slant and no-second-adjustment expectations.72 merged/wrapped pairs have identical physical font sizes; their largest corrected advance difference is~.012px, inside ordinary .025px rounding.16 ordinary outside-code native text controls per serializer exactly match the initial pre-repair observations.

Evidence: `review-browser-final.tsx/.cjs/.json/.log`, checked by `review-browser-final-check.cjs/.json`. Actual React/Radix components, installed native stylesheet, actual Inter/Source Code Pro font resources and a real headless Chrome supply the receiving premise. Flat and scoped output give the same conclusions. The expected-result code uses exact font-file x outlines and x advances, not production role resolvers or emitted formulas.

## C-I2 — native source roles nested inside inline code escape substitution

**Challenged claim and authority.** The adopted automatic-inline-code contract in `docs/typography-engine.md`, “Automatic inline code”, says code follows the source role's size/family/weight/style; native size requests apply before matching, and matching applies once across nested code and native size/weight requests. The law in code-rendering.oracle.test.ts independently promises the same lowercase relationship regardless of nesting. Kyle Mathews (KyleAMathews),2026-11-21 adopted source-request-first matching. Explicit pre/block ownership is a different rule in the next paragraph of the same documentation.

**Smallest legal witness (run).** Actual Radix:

```tsx
<code><Text size="7" weight="light">x</Text></code>
```

Use12px Inter body, ratio1.2 and Source Code Pro with exact measured300/400/500/700 faces. This is managed native source-role markup, without an arbitrary CSS override. Code contains phrasing content; Text renders an ordinary span. Heading uses `asChild` onto a span in the sibling witness, so it also remains legal phrasing markup.

The native size7 request resolves to the familiar14.4px Inter source size. Substitution should then apply exactly once. Independent face measurements predict Source Code Pro physical **15.066796875px**, x advance **9.040078125px** for weight300 normal. Current inverse wrapper yields physical **14.4px** and corrected x advance **8.654875px**. Its family remains Source Code Pro and adjustment is none, revealing that the native font-size overwrote the already substituted inherited size. The corresponding inverse normal Heading additionally resets the family to **Inter** and restores body cap-height adjustment.

Two adjacent legal forms pass the intended expectation:

```tsx
<Text size="7" weight="light"><code>x</code></Text>
<Text size="7" weight="light" asChild><code>x</code></Text>
```

These share the same active source request and code role. Native source requests preceding substitution require their normalized geometry to agree with the inverse form. Retaining the outer body's existing physical code size would also be wrong: only pre owns fixed independent physical geometry. Inline source-size requests are deliberately allowed to rescale code. This distinction follows the adopted contract; it is not a new preference for wrapper-order invariance inferred from output.

**Nearby evidence.** Inverse code→Text/Heading normal style fails at all four weights:8/16 inverse-wrapper observations fail per serializer. All8 italic variants pass because the descendant emphasis rule reapplies code family and active physical size. Thus adding emphasis accidentally repairs a plain-role error. Exact raw records and independent predictions are in `review-browser-inverse-check.cjs/.json`.

**Why existing oracle misses it.** Current receiving covers native roles outside code, native source roles merged onto code, and native Text/Heading inside pre. It lacks native Text/Heading inside inline code-family wrappers. The expanded root cases do not reconstruct this inverse tree. The checker observes all listed expected roles correctly; this is a missing receiving dimension rather than a bad existing numeric comparison.

**Repair.** Extend the same source-role-first model/fixture/check to native Text/Heading nested within code/kbd/samp/native Code wrappers, with explicit size/weight and normal/italic variants, before production changes. Retain a RED on current production. Then ensure the active native source request resolves before a single code substitution, preserving selected code family and source leading. Keep root and ordinary wrapped code cases as adjacent controls. No new sizing formula, physical-em shortcut, relaxed tolerance or law approval is needed.

**Evidence accounting correction.** The final browser fixture records240 observations per serializer. The first final check asserted208 block/merged/wrapped cases and compared16 ordinary outside-code controls, while16 inverse-wrapper captures initially had no expectation. Inspecting those captures exposed C-I2; the separate inverse checker now asserts all16. The initial “no new defect” progress update was corrected promptly. Captured-but-unasserted data is not counted as a passing check.

## Oracle review and retained evidence

Opening oracle prose now names merged pre/code-family native roots; independent model entries reuse source-role requests and code paths, without copying new production selectors or changing size/rounding formulas. The new constructed merged-root state is tied to actual received observations. Fixed/random runs retain runs25, seed20261121 and existing font/update histories. Every saved phase is checked by the same law; later reset cannot hide an earlier mismatch. The added same-element italic production rule has its own authored wrong-design mutation.

Read retained evidence: root-red2 shows original weighted merged inline-code failure; root-green2 shows the next same-element Em/code slant failure before its corresponding repair; root-green4 shows2 focused baseline tests passing and1 authored italic-loss fault rejected. These focused runs do not establish the full617-test campaign or all5 authored faults. The parent is running that campaign; no competing broad campaign was started here.

## Checklist dispositions

| Requirement | Outcome |
| --- | --- |
| ORC-001 authority/limits | Adopted inline and block contracts distinguish source-request-first substitution from independent pre geometry. No new law inferred. |
| ORC-002 independence | Existing outline-derived model retained; direct exact-face physical/advance formulation independently checks actual native receiving. |
| ORC-003 literate responsibilities | Current prose names merged roots, histories/model/driver/check stay distinguishable. C-I2 needs receiving prose updated when extended. |
| ORC-004 grammar controls | C-I1 reconstruction repaired. **C-I2 inverse native inline source-role tree is missing.** No removed axes or filters read. |
| ORC-005 public observation | Existing root and descendant outputs reach checks; inverse wrapper needs recorded code geometry to join the same comparison. |
| ORC-006 calibration | Focused original/slant REDs retained, italic-loss fault rejected. Full5-fault results pending; C-I2 needs current-production RED and corresponding rejected wrong design. |
| ORC-007 campaigns/replay | Existing random+fixed seed/budget retained; full run still active at review checkpoint. |
| ORC-008 state minimality | No semantic state machine added. New root output entries reuse existing independent source-role state. |
| ORC-009 vocabulary | Inline source role, code substitution and independent pre/block map clearly to production APIs/DOM. |
| ORC-010 cleanup | Scratch browser closes in finally. Shared history lifecycle unchanged; not newly audited beyond reading this driver. |
| ORC-011 second formulation | Exact-face physical prediction plus actual merged/wrapped/inverse relation distinguishes code-size inheritance from source-request-first matching. |
| ORC-012 evidence | Known C-I2 prevents closure claim. Preserve this distinct final report/probes/hashes in final versioned record. |
| ORC-013 distinguishing boundary | Pre root/descendant now pass; inline merged/wrapped pass while inverse plain fails and inverse italic passes. |
| ORC-014 receiving | Actual Radix, React, native CSS/fonts and browser supply premise; no fake native classes used in final probe. |
| ORC-015 reach | Current root state is observed; it cannot imply inverse tree reach. Add the actual receiver and distinguish its result. |
| ORC-016 law-only files | No ordinary example tests inserted; scratch probes remain separate. |

The parent also reports separate reviewer findings for Em merged onto pre losing slant and an outer code ancestor suppressing a nested marked theme's body normalizers. Those are not independently re-run here and remain the parent's coordinated repairs. They further prevent a universal closure claim at this iteration. No production, oracle, docs or study files were edited by this reviewer.
