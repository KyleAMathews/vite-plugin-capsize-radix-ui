# Symmetric block metrics over final prepared fonts — November 29

This is isolated compatibility research. No production source, font artifact,
public API, normalization weights, theme setting or native-input route changed.

The earlier ordinary prepared-font margin candidate passed plain blocks, but
failed4/24same-size mixed-source and20/24larger-inline cases in Firefox153.
The new candidate applies symmetric vertical metrics to **all tested block-line
faces**, including the alternate inline source. Ordinary/protected input faces
are not replaced. Symmetry makes the line baseline independent of each face's
separately rounded ascent/descent, while retaining the requested line height.

## Frozen experiment

Exact final prepared Inter, Josefin Sans and Source Serif4are read from the
previous frozen legacy inputs. Only hhea/OS2vertical fields and checksum
bookkeeping change. UPM, outlines, advances, shaping, hinting and private embedded
names stay unchanged. WOFF2decode→patch→encode→decode equality is checked.
`freeze.json` records original/final hashes, helper/preparation hashes and metrics.
Each browser receipt separately hashes the executed script, input, actual font
files and exact browser executable before/after receiving.

The96candidate cases cross two body faces × three reference sizes16/18.5/32 ×
leading1.1/1.45 × two profiles × four scenes: plain, same-size mixed Source Serif,
managed inline code, and32pxreference inline Source Serif with inherited leading.
Each scene has3-line and1-line adjacent blocks. The native-ex control doubles
this to192histories per browser. Root and alternate physical sizing stay at their
previous final-measurement correction; no line-height or profile changes hide
collisions. Larger inline **independently increased leading** is not tested.

## Results with nonperturbing baseline sensors

| Engine / route                                | Geometry failures | Reference-spacing failures | Sensor failures |
| --------------------------------------------- | ----------------: | -------------------------: | --------------: |
| Firefox153 / symmetric margin candidate       |              0/96 |                       0/96 |            0/96 |
| Firefox153 / unsupported native-ex control    |             96/96 |                      96/96 |            0/96 |
| Actual Chrome158 / symmetric margin candidate |             96/96 |                      96/96 |            0/96 |
| Actual Chrome158 / native-ex control          |              0/96 |                       0/96 |            0/96 |

Firefox's symmetric candidate includes all formerly failing mixed/larger-inline
shapes. Maximum total height error is about0.030px, endpoint errors below0.024px,
and adjacent-spacing error below0.034px. Existing endpoint/advance0.05px,
per-line-height0.05px, first-reference-inset0.1px, adjacent-spacing0.12px and
sensor-removal0.02px bounds are retained.

Chrome's candidate keeps total heights within0.044px but misses outside baseline
endpoints by up to0.805px; that is a genuine remaining candidate counterexample,
not admitted through a wider tolerance. A feature split alone therefore cannot
make this a universal old-browser fallback: older Chrome also lacks text-box.
Modern Chrome's native-ex control on these candidate assets passes this finite
set, but that does not establish other engines or tighter leading.

## Instrument correction and metadata

The first Chrome run used the earlier marker shifted up by half a line. In the
symmetric font it expanded lines by up to0.791px. Removal controls caught the
perturbation, so `chrome-first.json` has status `premise-failed`; none of its
geometry is counted as a product result. `probe-unshifted.cjs` uses an unshifted
zero-size marker and reconstructs the same physical baseline. Both final engines
pass all removal controls. Original first-attempt receipts remain retained.

Frozen `inputs.json` font-level `sha256` fields were inherited from ordinary
prepared inputs and describe those **ordinary** bytes. The authoritative
symmetric hashes are `freeze.json` audits and each receipt's actual file hashes;
`file`/`base64` identify symmetric bytes. Future preparation should qualify that
legacy field as `ordinarySha256` and assign a fresh candidate hash. The stale
unused metadata field does not affect sizing, loading or the recorded identities.

The inherited `sourceHashes` map also describes the prior legacy research point:
its typography.ts hash predates the prepared binding adoption; the other eight
entries match. This candidate executes handwritten frozen CSS and does not import
the current Typography emitter. That map is historical provenance, never a claim
that the current production compiler was received. Actual executed script/helper,
font-file and input identities are recorded separately. The inline-code scene
retains the prior probe's lowercase relation and zero-strut construction; it is
not receiving of the complete public0.92inline-code recipe.

## Limits and next boundary

These are handwritten leaf/mixed-source CSS scenes, not actual adapter/oracle
receiving. No semantic list/blockquote aggregate receiving, full font inventory,
bold/italic, visible paint/clipping/caret, fallback loading, other OS, WebKit or
actual old Chrome is established. Source-payload preservation is a separate
byte audit, not an appearance/paint certificate. Inputs retain their separate
protected Inter-like metrics; symmetric editor metrics previously misplaced ink.

A candidate internal block-only source could solve the observed Firefox153
rounding problem, but the Chrome counterexample and real composition/adapter
receiving must be resolved before adopting it. No mandatory wrappers, renderer,
new theme flag, OS sniff or loosened geometry law was added.
