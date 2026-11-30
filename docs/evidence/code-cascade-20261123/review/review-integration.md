# Independent code-block cascade review — 2026-11-23

Reviewer `/root/review_integration_registration`, using installed oracles-review. Skill, glossary and checklist read in full in this active review context. Read-only production/oracle review; only scratch probes and this report were written. Base HEAD `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; uncommitted source/oracle hashes in `review-integration-initial-hashes.json`, with exact reviewed normalizer saved as `review-font-normalization-initial.ts`.

**Verdict: the original descendant defect is repaired, but closure is blocked by a confirmed adjacent pre-root defect.** This is a failure of coverage at an existing native receiving boundary, not a proposed new sizing law. No sizing algorithm, font anchor, study or physical-size adjustment was changed by this review.

## C-I1 — weighted native pre root still receives the body font adjustment

**Claim and authority.** For every code block, authored block size and line height win over native text-role sizing; code wrappers do not change that, while explicit weight and slant remain available. Kyle Mathews (KyleAMathews), 2026-11-21, as recorded by code-rendering.oracle.test.ts's block-controls authority and the frozen plan. The user separately chose “Code block settings win” when asked about explicitly sized native roles in a block. Existing receiving already includes native `asChild`/`component=pre` roots, including Radix Code and MUI Typography, so root native controls are part of the accepted domain.

**Smallest legal witness.** Render actual Radix:

```tsx
<Theme className="radix" data-typography-scope>
  <Text size="7" weight="light" asChild><pre><span>x</span></pre></Text>
</Theme>
```

Use12px Inter body, .9 body leading, independent9px block size/.9 leading, exact Inter and Source Code Pro font assets. The current selector `:is(.rt-Text,.rt-Heading).rt-r-weight-light:where(:not(pre *))` excludes descendants of pre but still matches a pre that itself carries the native role. That root receives the source body's `font-size-adjust:cap-height .727539`, after pre already has the correct physically normalized code em.

**Run observation.** In headless Chrome with real React/Radix components and installed native CSS, current pre-root physical font size remains **10.1092px** and line height **8.1px** (both correct). Code-family/300 weight remain correct. But the x advance, after subtracting native letter spacing, is **6.6851942px**, versus independently computed **6.0655381944px** from the exact Source Code Pro outline/advance and expected physical em. Both the pre and its ink descendant report the unwanted cap-height adjustment. Adding a code wrapper does not repair it.

Actual Text and Heading roots, all four native weights300/400/500/700, normal/italic and code/plain wrappers reproduce the issue: **32/32 root cases fail per serializer**, for both flat and scoped CSS. The corresponding **32/32 descendant cases pass per serializer** with `font-size-adjust:none`. Restoring only the original selector in scratch CSS makes all64 block cases fail again. No production file was mutated by this probe.

**Why the oracle misses it.** The driver fixture covers weighted Text/Heading below pre (with/without code and with italic). Its native pre-root witnesses use unweighted Radix Text or Radix Code. There is no weighted Text/Heading pre-root receiver, so neither generated nativeWeight values nor their declared states reach this element-identity branch. The new source ownership does not by itself add that observation.

**Repair.** Before changing production, extend the same reusable model/driver/check to cover weighted native pre roots for Text/Heading (same normal/italic and wrapper dimensions), then retain a RED against the current descendant-only exclusion. Exclude pre itself as well as its descendants from the body-face weight-adjustment rule; keep native code weight rules active. Preserve exact physical em, requested weight/slant and outside-pre normalization. Retain both wrong selectors—the original unrestricted rule and descendant-only exclusion—as distinguishing faults through the registered block-controls oracle. No law expansion or aesthetic reapproval is needed.

## Independent formulation and unaffected boundaries

Scratch `review-browser.tsx/.cjs/.json/.log` imports actual production Typography, actual React/Radix components and actual installed Radix stylesheet. It supplies exact font assets with outlines independently read by fontkit. The expected block physical size is `9 × (1118/2048) × code units-per-em / code lowercase-x outline height`; expected advance is that physical size times the selected code face's x advance / units-per-em. The expected-result calculation does not import the production code-role resolver, token model or font-size-adjust helper. Letter spacing is explicitly subtracted, matching a shaped-glyph advance rather than a decorated inline width.

Each serializer also renders32 outside-pre controls spanning weights300/400/500/700, Text/Heading, normal/italic and plain/code surroundings. Their complete observations are exactly equal with the current versus restored-original selector. This proves the descendant exclusion leaves these tested outside-pre paths unchanged. It does not claim every framework or every CSS selector has been audited. Original and current results agree between flat/scoped serializers, so moving @property into @scope is not the cause.

The first scratch observation omitted native letter-spacing subtraction and over-reported the repaired descendants. That local probe measurement was corrected and rerun before this verdict; the retained JSON records raw width, letter spacing and corrected advance separately. The confirmed root mismatch survives that correction by~.62px, well beyond the .025px ordinary advance bound. This setup correction is not counted as a product defect or mutant kill.

## Checklist dispositions at this checkpoint

| Requirement | Outcome |
| --- | --- |
| ORC-001 authority/limits | Existing block law has authority; no new sizing promise required. Chrome/specific receiving bounds stated. |
| ORC-002 independence | Existing font-file model and this separate direct advance formulation are independent of production semantic resolver. |
| ORC-003 responsibilities | Law/history/model/actual driver/check are separate; source ownership change is explicit. |
| ORC-004 grammar | **Finding:** weighted native pre root cannot be reconstructed by current fixture; fix this receiving dimension before closure. No removed random axes found. |
| ORC-005 observation | Descendant results reach the checker; native weighted pre-root result is absent. Add it to ink and line observations. |
| ORC-006 calibration | Advance corruption retained. Original-selector mutation is running in parent's campaign. Descendant-only fault also needs a registered rejection after root receiver is added. Direct scratch reproduction alone is not an oracle kill. |
| ORC-007 fixed/random | Existing shared histories retain runs25, fixed seed20261121 and random campaign. No budget reduction read. |
| ORC-008 state minimality | No stateful model change in initial repair; expected root result reuses existing block prediction, no new semantic state needed. |
| ORC-009 vocabulary | pre root versus pre descendant names map directly to DOM/native asChild receiving. |
| ORC-010 cleanup | Scratch driver closes browser in finally; shared driver/error cleanup unchanged, not independently re-audited in this narrow slice. |
| ORC-011 second formulation | Actual native component experiment plus independent exact-face advance predicts descendant success/root failure. |
| ORC-012 evidence | This raw report and source hashes must be archived with final versioned slice record. Known root counterexample blocks bug-class closure. |
| ORC-013 boundary | Current pre descendant versus same native role on pre itself distinguishes descendant-only exclusion from full block ownership. |
| ORC-014 receiving | Actual Radix components, stylesheet, loaded fonts and real browser supply receiving premise. No fake native role used. |
| ORC-015 reach | Declared native-weight states exist, but do not imply pre-root reach. Add actual root fixture/observations; source ownership alone is insufficient. |
| ORC-016 law-only | Existing oracle remains oracleProperty based; scratch fixed probes are outside oracle files. |

Parent's full block campaign, exact RED replay and source mutation run remain the parent's evidence to retain. No broad parallel campaign was started by this reviewer. This report will need a short recheck after the root repair lands.
