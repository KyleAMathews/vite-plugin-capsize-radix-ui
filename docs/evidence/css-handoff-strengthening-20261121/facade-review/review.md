# Broader facade audit preparation

Read-only investigation of the open `Typography.toJSON` facade follow-up. No production source or oracle was changed by this reviewer. This report preserves eleven historical candidates: ten survivors and one repeated capture timeout. It does not claim registered mutation closure.

## Historical candidates

All identifiers have prefix `typography/typography.ts:`. Historical offsets are recorded tool ranges `[start,end)`; their original complete source snapshot has not been reconstructed. Current locations below identify semantic anchors in the reviewed tree and must not be used to replay old offsets blindly.

| ID | Historical line / offsets | Effect | Current line:column |
| --- | --- | --- | --- |
| M134 | 259 / 8441–8459 | Remove flow child flex-shrink 0 | 351:9–27 |
| M162 | 286 / 9549–9550 | Flow heading selector rank +1 becomes -1 | 378:44–45 |
| M163 | 288 / 9621–9647 | Remove flow heading block role | 380:12–38 |
| M164 | 288 / 9642–9646 | Substitute body role for heading role | 380:33–37 |
| M165 | 289 / 9657–9677 | Remove flow heading color | 381:9–29 |
| M169 | 298 / 10116–10134 | Remove prose child flex-shrink 0 | 390:7–25 |
| M171 | 301 / 10240–10242 | Omit h6 direct-prose correction | 393:23–25 |
| M175 | 307 / 10534–10585 | Remove terminal prose margin correction | 399:7–58 |
| M218 | 346 / 12384–12405 | Remove native top margin variable reset | 439:9–30 |
| M219 | 347 / 12415–12439 | Remove native bottom margin variable reset | 440:9–33 |
| M222 | 354 / 12776–12794 | Remove native child flex-shrink 0 | 447:9–27 |

Raw records and full keys: `historical-mutants.json`; historical/current mapping and anchors: `mapped-mutants.json`.

Historical initial run: 269 mutants, 234 kills, 35 gaps. Receiving follow-up `21830ec6468c` selected those 35 and reported 24 law kills, ten survivors and M175 timeout (41.05s). Targeted replay `f91094c08508` again timed out on M175 (11.93s). Both reports record `nondeterministic: []`; this does not prove nondeterminism. Neither timeout is a kill. Context-specific R1–R10 closure in the previous ledger does not close these broader facade items.

## Existing authority

The adopted public CSS-handoff law requires every declared semantic/Radix role to convey its size, leading, font, weight, color, rhythm spacing and exterior reserves (Kyle Mathews / KyleAMathews, 2026-11-21; `oracles/typography-surface.oracle.test.ts`). The theme/reference-composition laws preserve reference baselines and total reference frame height while retaining protected bounds. `oracles/reference-composition-design.md` explicitly keeps authored leading and native spacing ratios fixed and identifies noncollapsing flow/prose/native contexts. `docs/typography-engine.md` maps h1–h6 to steps 1, .75, .5, .25, 0, -.25. These provide authority to strengthen existing enforcement; no new product law is needed.

The earlier surface check observes prose headings and native roles but omits flow headings and the affected reset/shrink declarations. The physical flow fixture uses h1 and matching body/heading families. Native receiving histories lack inherited-margin and constrained zero-minimum witnesses.

## Executed checker challenges

`surface-checker-probe.cjs` invokes the actual registered driver's public calls and actual check, with a generic-stack constructed history. The unmodified trace passes. Ten distinct trace corruptions, covering the effects above, also pass the earlier check. Full results: `surface-checker-probe.json` and `.log`.

These are checker challenges, not registered mutation runs. A removed rule and a changed rank can share an observed effect without becoming the same historical mutant.

## Smallest useful receiving witnesses

### Heading roles and direct margin correction

Use a six-rank axis across `.type-flow` and `.type-prose`, with deliberately distinct body/heading families, weights, colors and leading. Independently derive size and line height from the documented scale steps rather than production tokens. Observe family, size, leading, weight, color, first baseline and frame height.

The executed real-Radix fixture uses Inter400 body, Work Sans700 headings, body16/20, scale2 and heading leading1.1. Correct flow h6 has size13.454342644059432px, line height14.799776908465377px, heading color, and first baseline12.296875px (independent expectation12.294168371139074px). A prose h6 followed by a paragraph has frame89.578125px. Removing its direct correction yields97.859375px and shifts its first baseline12.296875→16.671875px. A terminal-only heading can mask this effect; retain a following block.

### Native inherited margin reset

Mount real Radix `<Flex direction="column" gap="4" mt="4" mb="5">` with two `<Text as="p" size="3">` children having no local margin prop. Parent native custom properties must not turn into child margins. Correct frame height100px becomes140px without the top reset and159.96875px without the bottom reset. First/later baseline movement makes the extra spacing directly visible. Nearby explicit child `mt="2" mb="3"` remains free to win and resolves to10/15px in this theme.

Generate parent margins absent/nonzero/signed and child margins absent/explicit. Observe frame-relative baselines, frame height and used margins/custom properties. Do not confuse the parent's own outside margins with its internal layout. Zero-specificity reset keeps ordinary component margin requests legal.

### Constrained protected geometry

A32px-high flex container alone does not distinguish removal of shrink0: automatic minimum sizing can prevent shrinking. Real Radix `<Box asChild minHeight="0">` around each text child supplies the distinguishing layout premise without overriding typography.

Correct child height46.6875px retains a7.234375px last-baseline reserve in flow/prose/native paths. Removing each path's shrink prevention produces:

| Path | Child height | Last-baseline reserve | Next child's first baseline |
| --- | ---: | ---: | ---: |
| Flow | 22.6875 | -16.765625 | 55.8125→31.8125 |
| Prose | 15.046875 | -24.40625 | 75.796875→44.15625 |
| Native Radix | 15.046875 | -24.40625 | 75.8125→44.171875 |

Font size and within-child line height remain unchanged, so those alone cannot protect this law. Preserve both automatic and zero minimum sizing, generate height around the natural-fit boundary, and check protected bounds plus later baselines.

Executed fixture and observations: `receiving-fixture.tsx`, `receiving-probe.cjs`, `receiving-probe.json`, `receiving-probe-final.log`. These use real React/Radix components, local loaded fonts and public CSS generation. Reviewer-only altered stylesheets do not count as registered mutant kills. The initial `receiving-probe.log` is a scratch Vite-result setup failure (array vs object), repaired before the final run; exclude it from product evidence.

## Terminal correction: capture recovery, separately

`terminal-probe.cjs` invokes the existing registered reference-composition driver/model/check. Baseline frame148/148px passes. Reviewer-only in-memory removal of the terminal margin field retains the baselines but produces168/148px; the actual check reports `reference composition` at `layout`, `reference flow height 168 vs 148`. Files: `terminal-baseline.json/.log`, `terminal-drop-terminal.json/.log`.

This demonstrates an existing observation that distinguishes M175's effect. It does not repair the historical registered capture timeout. Replay through the registered gap route using semantic anchors and preserve its exact result. If direct registered capture still times out, investigate/report that machinery with the candidate key and logs; do not call the gap closed or silently lower budgets.

## Provenance and bounded result

Historical context evidence base: `f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856`; recorded historical Typography SHA: `b64d4b52b6d5321e612f7c07f52c557eaaa34a70c87784eaa69f6ce493928daf`.

Current reviewed hashes (SHA256):

- typography.ts: `5411e5727afab26ffb3521b6f1e982b82ff848b47256f70f8220403b2005b2e1`
- earlier typography-surface oracle: `c569c605edca7cb484353a11833cbae2ab74aaae38a0113f096daeb7f143818a`
- reference-composition oracle: `f234434c87203904505ec3cea592f1a86aa90fb0fc2d7c673cc109171ba11894`
- composition-browser-driver.ts: `987df02afd0eb4fe304c4453603a28fc5728d900fccb00ba1d9517770f3e62bf`
- integration-composition oracle: `32169e76273779c3a77e47db08be715eddae0a02c6f2a9fb1f10e8181cbd5154`
- integration-fixture.tsx: `789fae641ebc1e6c2e5a4a057fdbd3d55ddd7ac251428ab3ca6fc1c615d405fe`

No defect was demonstrated in the correct production implementation. Enforcement gaps and concrete general witnesses were demonstrated. The ten historical survivors and one capture timeout remain open pending fresh registered gap outcomes. This is audit preparation for those candidates, not a whole-facade closure claim.
