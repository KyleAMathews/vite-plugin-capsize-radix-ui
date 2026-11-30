# Control-law wording and sensor premises

Independent bounded review by `/root/research_oracle_foundations`, 2026-11-24. No repository edit, browser run or campaign. This review traces the current control model to already adopted authority and identifies assumptions that the upcoming shaping-sensor repair must preserve. It does not certify that repair before reviewing its source and receiving evidence.

## C1: clarify the existing blended-size obligation

The opening prose in `oracles/integration-controls.oracle.test.ts:20` and the `lowercase scale` law statement still promise that actual lowercase height matches Inter at the native nominal size. That contradicts the subsequently adopted sizing policy and the actual independent model. This is a documentation/authority alignment defect under ORC-001/003, not a reason to resize production or change the numerical expectation.

The adopted authority is explicit:

- `docs/typography-engine.md:24`: familiar Inter-reference apparent size is a geometric blend of actual x-outline height (62.5%) and frequency-weighted visible glyph width (37.5%), with independent line height/capital/profile/spacing geometry.
- `docs/font-sources.md:108` through the normalization definition: the score matches Inter regular, does not match advances, and **“Actual lowercase heights now vary across fonts.”** The visible-width corpus excludes sidebearings, spaces and punctuation; advances must not replace this measurement.
- `oracles/apparent-size.oracle.test.ts:11`–17 and its law authority: Kyle Mathews (`KyleAMathews`), 2026-11-23 adopted the provisional frozen 5:3 resizing candidate, pending the third experiment. Its independently formulated law equates the blended score rather than x-height alone.
- The earlier November22 control decision supplies native role/weight and reference placement/frame semantics. It does not override the later explicit normalization decision.

Suggested opening replacement:

> For every native control with usable exact selected-face appearance evidence, the observed lowercase height agrees with the independent prediction for its native role under the adopted blended apparent-size score; missing exact evidence stays visibly unverified.

Suggested `lowercase scale` statement:

> For every native control with usable exact selected-face appearance evidence, its observed lowercase height agrees with the independent blended apparent-size prediction at its native nominal size and selected native weight; missing exact evidence remains visibly unverified.

Add to authority, retaining the existing normal/reference-placement decisions:

> Decision by Kyle Mathews (GitHub KyleAMathews), 2026-11-23: adopt the provisional geometric appearance score with 62.5% actual x-outline height and 37.5% frequency-weighted visible glyph width against Inter regular; actual lowercase heights may vary across fonts while authored line height, spacing and control geometry remain independent.

Beside the model, explain that `S` is the host's nominal Inter-reference role size, `appearancePhysical(S, exact)` is the independent physical em prediction, and lowercase is that em multiplied by the exact face's x-outline ratio. Native Radix button/icon weight500 and input400 are selected independently of body weight; MUI uses authored body weight. The current `anchor` calls select normal style, matching this bounded grammar. Native editor sidecars remain computed-style evidence rather than anonymous glyph paint.

This wording corrects the description of an already approved model. It needs no new sizing decision or numerical-model change. Do not change the frozen study, tolerances or selected-face availability to obtain agreement with the stale prose.

### Independent concrete prediction

`review-control-law-clarification.{cjs,json,log}` captures the actual current control model/check without invoking its browser driver. It evaluates 144 bounded roles across Inter, Work Sans and Josefin Sans; body weights400/700; both hosts; three sizes; and button/icon/select/input. A separate direct normalized-ratio calculation agrees with every model prediction, including null for unavailable exact faces.

For Work Sans400, MUI medium button, nominal size16:

```
independent/model lowercase       8.396987401358555px
ordinary Inter regular lowercase 8.734375px
difference                      -0.3373875986414454px
```

The difference exceeds the existing .05px source-run comparison tolerance. Exact Inter x-height equality and the adopted blended model therefore predict distinguishable answers for an already legal history. The model already enforces the latter. This probe is numerical/model evidence, not a new rendering result. Source hashes before and after the probe match in its JSON.

## C2: separate observation-identity gap

The check at `integration-controls.oracle.test.ts:454` requires12rows per host/phase and then trusts each supplied `a.key` to choose its expected size/kind. It does not require the exact unique set `{1,2,3} × {button,icon,select,input}`. Thus omissions can be hidden by duplicates even though the prose promises all three sizes and all supported receivers.

The same pure probe uses the actual `integration-control-lowercase-scale` check with a legal Work Sans400 history. A correctly keyed synthetic trace is accepted. Replacing each host's12rows with12copies of its valid `1-button` row is also accepted. Other promised roles disappear without a violation. In the outer Work Sans Radix set this also replaces measured input/select cases with the legitimately unmeasured500-weight button case. This is a checker/observation gap under ORC-005/006, independent of the two retained shaping failures; it is not evidence of a new production font defect. The probe is not a registered production mutant kill.

Minimal general repair: require the exact legal12-key set once per host and phase, reject malformed/unknown/duplicate keys, and add bound duplicate/omission/wrong-key corrupted-observation controls. This can share one structural guard across all three existing laws. Keep the same legal histories and geometry tolerances. Until that check is added and calibrated, a claim that this oracle verifies every promised receiving identity is incomplete.

## Premises to preserve in the shaping-sensor repair

The current `observeSourceText` helper infers a uniform glyph scale from an original-size complete-run width divided by an externally shaped advance. It then predicts canonical lowercase height using the exact face's outline x-height. It does not directly measure painted x ink. That relation is meaningful only when browser width and source advance describe the same shaping premise.

1. **Exact input identity.** The requested first family, selected native weight/style, resource and static instance must match the loaded face. A regular/bold-neighbor face cannot certify missing500 evidence. The current fixed catalog is the trusted measurement input; resource loading/fallback is a separate boundary.
2. **Complete isolated run.** The helper selects the first nonempty text node. The current label's zero-size marker has no text and the following `Ågypqj` is one run, so that assumption fits this fixture. Mixed inline nodes, external shaping context and arbitrary multilingual runs are not established by this observation.
3. **Same transformed text.** The source advance is keyed by the text after uppercase/lowercase transformation. The current complete finite samples cover those forms. General locale-sensitive transformation, capitalization or grapheme rewriting needs further evidence.
4. **Same feature/spacing policy.** Source advance must agree with the browser's effective kerning, ligature/contextual-substitution, variation, optical-sizing and spacing behavior. Copying CSS feature settings to a sidecar does not automatically make default `fontkit.layout(text)` equivalent. Nonzero letter spacing can alter optional/contextual shaping independently of the additive tracking term. Record which source policy/advance was selected, and calibrate wrong-policy provenance; a finite positive quotient alone does not prove the premise.
5. **Spacing subtraction.** Current arithmetic subtracts `sample codepoint count × letter spacing`. Its correctness is a bounded browser/run premise, not a universal grapheme rule. Word spacing is copied to the sidecar but has no subtraction term; the current `Ågypqj` and `Hgyp` control samples contain no spaces. Do not generalize that result to arbitrary spaced text without another observation.
6. **Keep instrument and size law separate.** A corrected advance selection changes the scale sensor, not production font size or the frozen `appearance.meanGlyphWidth`/xHeight score inputs. Keep the adopted5/8–3/8 normalization, native role coefficients/weights, profiles, line heights, budgets and tolerances unchanged.
7. **Editor evidence remains limited.** A control with no DOM text run is measured through a computed-style sidecar. That supports configured font/scale evidence under matching premises, not anonymous editor glyph paint, caret or baseline correctness. Preserve the explicit origin and existing limitation.

The parent's reported default/contextual advance difference3228 versus3268 is consistent with premise4 being the source of the retained discrepancy, but this reviewer has not independently rerun that browser/shaping experiment. The forthcoming sensor source and matching receiving/calibration receipts still require independent review. No source/provenance change or new implementation is certified by this clarification note.
