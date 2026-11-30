# Optional build-time font source compiler — November 23, 2026

Kyle approved the four laws in approved-proposal.md. Experimental dirty tree at
HEAD f9d823ee20b15b9e2d5b7c2e3392a8d5c252f856; Oracles pin6d05f05. This archive
contains exact sources/hashes, design, independent raw reviews and decisive
registered evidence. JSON/log records are gzip-compressed losslessly. No commit,
publication or frozen sizing-study change is implied.

The optional Node entry `vite-plugin-capsize-radix/typography/build` exports
compileFontSource. One supplied static WOFF2 face and exact outline evidence
produce an isolated @font-face artifact with source size-adjust and original
bytes unchanged. Consumers use the returned family with font-size-adjust:none.
Nominal size/line-height/spacing/reference control geometry remain authored.
Missing/ambiguous/incompatible evidence stays structured unverified. This helper
trusts supplied exact measurements; it does not parse fonts or load them at runtime.
No new apparent-size algorithm, runtime registry or font-metric rewriting was added.

| Boundary | Registered final evidence |
| --- | --- |
| Static exact source/descriptor/identity/evidence | static-final2, b1134112d315:454checks,149/149faults rejected(139automatic+10authored),0gaps/replay variation |
| Chrome157 macOS | receiving-chromium-closed, cd4eba5f4821:95checks,3/3selected faults,0gaps/replay variation |
| Firefox157 macOS | receiving-firefox-closed: same95checks/3selected faults/0gaps/replay variation |
| Playwright WebKit26.5 macOS | receiving-webkit-closed: same95checks/3selected faults/0gaps/replay variation |

Loaded receiving uses4families(Inter/WorkSans/SourceSerif4/BodoniModa)×400/700,
finite half-pixel sizes,3profiles/leading choices and rhythm factors. Actual-size
DOM advance and Canvas x metrics compare with a raw same-byte face at an
independently derived physical size. The64xideal observation stays separate.
Every family/weight has retained-element and replaced-element warm paths; all
A/B/Aphases are checked. Generated compatible quote/backslash aliases test the
consumer without constraining the emitter's opaque alias spelling. Reference
geometry is observed; protected borders/native-input paint are separate laws.

Review first found missing-container checker crashes, equal zero/negative
actual measurements passing, remounted-only warm coverage and unsafe alias
interpolation. Registered checker-red f7585b821f79 preserves7failed checks and
blocked mutation; it is not a product RED or a kill. Complete shape/finite/positive
signal guards, required retained-node paths and CSS-string serialization repair
those gaps without changing product code, laws or tolerances. Positive/signed
zero-descent controls preserve legitimate metrics. Final independent checker
probes:127positives,27required constructions,56original negative controls rejected
without runtime failure. Actual callback review:18histories/54phases across3engines
verify alias loading and retained/replaced node identities. Static original gaps,
lexical RED and all intermediate reports remain, including unsuccessful attempts.

Packaging review independently verifies actual ESM/CJS imports, public NodeNext
.mts/.cts types, docs snippet,16browser-oriented local dependency graphs and an
offline pack dry-run. Browser graphs do not acquire Nodecrypto; importing the
explicit Node build entry into browser mode supplies the negative control.
Types/lint/library build pass. Original and followup reports/hashes are in records.
The append-only working finding ledger remains local/uncommitted.

Open measurement premise: outside the registered half-pixel grammar, an original
SourceSerif fractional B/A/B probe retains actual-size/reference agreement, but
Firefox's64xCanvas ideal x differs by.05849px at17.142857px (.03pxlimit). Canvas
font sizes expose quantization; scaling the probe does not establish arbitrary
fractional-size ideal accuracy. Raw followup/probes retained; no tolerance or
formula changed. Review dispositions: all6receiving enforcement/delivery findings
fixed; this broader measurement-premise investigation remains open. Reviewers
provided reproducible negative/allowed-alternative controls and useful boundaries;
core, checker, browser and packaging reviews were technically accurate after
recorded probe corrections, with high signal for future reviews.

This is a standalone artifact/delivery result. Aggregate family/role/theme/adapter
source wiring remains unimplemented; the original SourceSerif MUI control RED
has not been cleared by these results. Native-input paint, variable/collection/
synthetic sources, arbitrary repertoire, fallback motion, Windows/realSafari and
full automatic browser-callback mutation are separate. No blanket unclipped
rendering or full original app regression closure is claimed.
