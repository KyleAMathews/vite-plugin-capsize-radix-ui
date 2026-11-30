# Native-input final oracle review

Independent source review by `/root/control_oracle_review`, 2026-11-22 18:23 UTC. Read-only repository review; no new campaigns or mutations were run. Re-read installed `oracles-review/SKILL.md`, checklist v1 and glossary in full after the handoff.

Reviewed dirty tree based on `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`. This is a source verdict, not a claim that final GREEN/mutation evidence is complete. Parent is still producing that evidence.

## Verdict

The model, sample paint and editing checks now meaningfully enforce the approved reference geometry for this bounded native-input slice. Previously identified sample isolation, exact normalization, native override, horizontal inset, editing-receiver, no-op runtime and non-input selector gaps have source repairs. Responsive, real late-font, body-root quiescence and cleanup witnesses have also been added.

One evidence blocker remains at this snapshot: driver/runtime failures are converted into law violations, which can incorrectly credit an exception-producing mutant as a law kill. No new confirmed production geometry defect was found in this pass.

## Finding: runtime exceptions can masquerade as law kills

- **Claim challenged:** a mutation run through this oracle distinguishes law rejection from runtime/setup failure (ORC-006; ORC-010).
- **Authority:** checklist v1 requires separate outcome classification; a runtime failure outside the intended comparison is not a kill.
- **Smallest witness:** mutate `createControlInputStyle` to return `undefined`. The driver then reads `.offset` inside `resolve`, throwing a TypeError before producing geometry. `renderNativeInputs` catches it and returns `{ok:false,error,phases:[]}`; the check turns that into `violation("inputs", ..., law)`. The same conversion happens for compilation and browser-evaluation exceptions inside the try block, and page errors are also reported as law violations.
- **Evidence status:** read from source; this specific mutant was not run by this reviewer. It is a predicted outcome that should be checked before crediting such a mutant.
- **Repair:** propagate harness/runtime failures as failures outside the comparison, with cleanup retained. Keep structured observations for promised product behavior. Classify exception-producing mutation attempts from their actual failure rather than reporting a placement, paint or editing kill.

## Rebuilt observation

Authority is Kyle Mathews's 2026-11-22 approval of consistent Inter-reference native controls, preserved native size ladders and overrides, with protection separate from placement. Installed Radix source supplies the native size ladder, frames and insets; installed MUI source supplies content height and small/medium outlined padding. The target cap ratio is authored independently as `1490/2048`.

For base16px, leading1.25, regular profile and Radix size2, the contract predicts size `16 × 2^(-1/4) = 13.4543426441px`, frame40px, baseline24.8942799169px and text indent9px. For the fractional12.492187023162842px base with explicit18.5px size, the profile floor instead wins: frame38.2459716797px and baseline25.8527221680px, while the native indent remains6.8076168895px. Thus explicit size changes protection without silently changing the native rhythm-derived indent.

The generator reaches those inputs; compilation runs actual Typography/Radix/MUI paths; the Node helper receives a measured native baseline but does not choose its target. The fixture applies offsets and records both correction passes. A fresh runtime synchronization starts with offsets removed, then repeats. `geometry()` records the exposed native baseline and actual dimensions; the placement check compares with independently derived size/target. Paint compares real H, accented/descending value and placeholder ink with an ordinary unclipped DOM text reference. The reference authors family, size, weight and target baseline from the plan, copying only native horizontal/shaping context. This second formulation can detect shared mistakes in baseline-clone measurement.

## Coverage and ownership

- Sample value, placeholder, focus, selection and horizontal scroll are reset at every mount. All six fixture inputs receive ArrowRight/Shift+ArrowRight editing plus long-text scrolling/backspace checks. MUI overrides use `slotProps.htmlInput`.
- Placement now checks the numeric cap ratio, not merely the `cap-height` mode. Insets have independent native expectations as well as before/after preservation checks.
- Runtime calls start from fresh offsets; MUI Select DIV/textarea are excluded in both browser selector and CSS. Non-input leading and absence of offsets are checked.
- A fixed-size root and actual viewport change exercise descendant-only responsive updates. A newly loaded FontFace supplies the font-loading premise. Cleanup is followed by style, resize and font events; offsets must remain absent. The body-root witness bounds self-generated observer feedback.
- `owns` explicitly names `createControlInputStyle`, which the driver invokes in the instrumented Node graph. Browser coordinator code is exercised through a separate Vite build and is **not mutation-certified by that ownership**. Parent already records this limit; do not call it full coordinator mutation coverage. CSS/compiler ownership is assessed by the other integration oracles, not this helper ownership entry alone.
- Paint is bounded to H/Ågypqj and the selected browser/DPR. Selection/caret semantics are exercised; caret raster, arbitrary glyph envelopes, IME, autofill and mobile behavior remain unverified.
- Small prose mismatches: scope says12..22px although update phases can reach22.5px; opening says selection is independently calibrated although current corruptors change baseline, paint count and frame height only.

## Checklist disposition

| Requirement | Current assessment |
| --- | --- |
| ORC-001 authority/limits | Approval identified; native coefficients trace to host source. Clarify runtime ownership and actual size bound in final evidence. |
| ORC-002 independent judgment | Source passes: authored reference geometry and independent DOM paint; no production helper imported by model. |
| ORC-003 responsibilities | Distinguishable law/model/history/driver/check; small prose mismatch noted above. |
| ORC-004 grammar controls | Font, size, leading, weight, profile, override and update axes are explicit; final record should retain their bounds and exclusion rationale. No narrowing found in this pass. |
| ORC-005 path/observation | Real compiler/helper/host inputs and browser coordinator exercised; both correction passes and runtime checkpoints observed. |
| ORC-006 calibration | Three corruptors exist; final execution and mutation classification pending. Runtime-conversion finding blocks exception-based kill credit. |
| ORC-007 campaigns/replay | Framework fixed seed and random campaigns use the same property/budget; final full runs pending. |
| ORC-008 state minimality | Update phases and lifecycle state have observable continuations; no unjustified new model state found. |
| ORC-009 vocabulary | Reference size, profile protection, frame and internal native leading remain distinct and mapped. |
| ORC-010 fidelity/cleanup | Page listener finally removal and browser afterAll cleanup present; responsive stop uses finally. Exception classification issue remains. |
| ORC-011 second formulation | Independent ordinary DOM paint reference complements native-baseline measurement. |
| ORC-012 evidence | Parent ledger candidly retains prior invalid/contaminated attempts. Final versioned evidence and current GREEN/mutation verdict remain pending. |
| ORC-013 boundaries | Fractional native-floor and explicit-size witnesses exist, with different expected frame branches. No universal clipping closure claimed. |
| ORC-014 receiving premise | Real native controls, loaded font resources, viewport resize and late FontFace supply receiving premises. Browser mutation provenance remains limited. |
| ORC-015 reach | Constructed fractional, explicit, update and every-font states are declared. Responsive/load/cleanup execute in each uncached complete trace; existing cache revalidates the instrumented helper offset. |
| ORC-016 law-only files | Main oracle contains only registered properties/calibrations. Scratch debug test is separate from the oracle file. |

All checklist requirements apply to this generated browser slice; none was marked inapplicable. This report does not replace parent-run tests or claim an executed mutant result.

Snapshot SHA256: oracle `86920b8619cc416f6b1a257be7d76500ae5de5362c2f14f3820e74c9f11022dd`; driver `57a691ea4cf74390f73737c43e4adc554b4da235c074706d776b92b84f113e65`; fixture `ae3361e61b6ff47201d1ad763dd7e2d9bd3253b026938b9dfd0f074f8c1b518e`; helper `7b2895f781755aaef87351dae3ec820232ef708638db6c637e12dbde6f1c9d44`; browser coordinator `7a7c8f64d265a3dcc11cd7aa8059bf2cd6243ece2f832d5fe097882dc9ab1e04`.

## Follow-up: review repairs verified and semantic challenges authored

2026-11-22 follow-up source verification: the check now throws an ordinary Error with an explicit runtime/setup label for `!ok`/page errors instead of returning a violation. Installed framework `judge()` propagates this thrown check error, so these attempts remain outside law rejection. The evidence blocker above is repaired in source; execution classification remains part of the pending campaign. The new separate native-selection calibration corrupts the selected range; prose now correctly describes it. Both scope and limits now describe12..22px base plus .5px update. Oracle SHA256 for this follow-up: `7b21c295716ca8fa5be4636cfa941e9621aa3adc9d09d8ac2cb0d912181e8866`.

Six semantic helper mutants were authored in `work/input-geometry/mutants/`, each in the installed authored-mutant JSON format: no correction, reversed correction, font em as cap height, discarded size term, full height instead of midpoint, and discarded native baseline. Each exact find occurs once in the unchanged helper; TypeScript syntax parsing passed for all six without modifying repository source. Each has a numeric result for finite helper inputs. Authorship explicitly discloses independent reviewer origin and prior exposure to oracle assertions, as required for self-generated challenge designs. No mutation campaign was run by this reviewer; parent will classify actual results. The mutant README pins the helper hash and records this pending status. No return-undefined/runtime mutant is proposed as a law kill.
