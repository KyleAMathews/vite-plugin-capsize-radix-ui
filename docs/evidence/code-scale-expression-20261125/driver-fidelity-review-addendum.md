# Addendum: code receiver error-family repair

The reviewed source repair closes the original acquisition-to-typography-violation path for post-initialization evaluate, screenshot and PNG decoding errors. Those errors now reject `renderCode()` with their cause and the completed scene prefix; the typography driver’s `await renderCode()` has no catch that turns that rejection back into `rendered.error`. I found one remaining source boundary issue and two enforcement weaknesses in the new fidelity oracle, detailed below. These prevent claiming complete error-family closure yet.

I inspected current canonical driver, fixture, rendering oracle, source projection/configuration, browser-history failure composition, permanent fidelity oracle and saved RED/GREEN results. I executed no additional test, controlled reproduction, browser or mutation run for this addendum and made no canonical edit. Findings below that describe hypothetical fault replacements are source-derived controls, not executed survivors or registered kills.

## What the repair establishes

`renderCode()` catches acquisition exceptions only to rethrow `Error('Code receiving/setup failed', {cause})` with `partialResults` and `productErrors`. Its `finally` removes the pageerror listener. The real history wrapper preserves primary failure separately when cleanup also fails. A thrown sensor/transport error therefore exits the product receiver before a typography check can claim a lowercase mismatch. The original `code-rendering` checker still rejects a real product-error envelope, which remains an appropriate product observation.

The fixture now returns `{productError: String(error)}` only from the React mount/unmount `flushSync` boundaries. `getComputedStyle`, bounding rectangles, scroll manipulation and other DOM readings execute outside that catch. A synchronous sensor failure rejects evaluation instead of masquerading as a renderer exception. This is a meaningful classification boundary; wrapping the entire fixture in a product catch would have preserved the original defect.

For an independently predicted witness, choose acquisition stage `screenshot`, phase 1 of three scenes: scene 0 has completed, scene 1 has a valid render result but its promised painted observation has not been acquired. The delivery must reject with the screenshot cause, preserve exactly scene 0 as the completed prefix, and detach the listener. It must not return scene 1 as a completed reading or credit a typography violation. The new pure model predicts that channel and prefix length from the authored stage/index, independent of the source function. Its controlled page executes the actual extracted `renderCode()` function; the source plugin returns canonical text, TypeScript extracts the declaration, and only exports/types/import-meta transport are adapted. The check judges `delivery`, not CSS geometry.

I independently parsed the retained evidence:

| Artifact | Result |
| --- | --- |
| `driver-before.json` | 8 passed, 16 failed, 24 total |
| `driver-after.json` | 24 passed, 0 failed, 24 total |

The RED has twelve acquisition-channel law failures, three product-envelope law failures, and one calibration failure because its selected clean history already violated the delivery law. These are fidelity-oracle failures demonstrating the receiver defect. They are not semantic CSS-mutant kills and must not be credited as such. The GREEN supports the current controlled delivery boundary. The retained scratch fidelity source and canonical source differ only in formatting.

## Remaining source boundary: reset ignores an empty product diagnostic

The render path tests envelope presence (`'productError' in r`); reset instead uses `if (reset?.productError)`. The real reset producer constructs its diagnostic with `String(error)`. If the product unmount throws the empty string, it produces `{productError: ''}`, which the reset consumer ignores and proceeds to rendering. That contradicts the promised preservation of product errors, even if later rendering succeeds.

Evidence status: source-derived legal collaborator consequence, not an executed real React exception. Repair reset using the envelope discriminant/presence rather than truthiness, and exercise reset-product envelopes, including an empty diagnostic. The current `product` fidelity stage supplies an envelope only during scene rendering; it never exercises reset’s product-envelope branch. The parent has been informed.

## Enforcement weakness: retained product diagnostics are not observed on rejection

The new law explicitly promises original cause and retained product diagnostics. Current histories emit `pageerror` only when stage is `pageerror`, while acquisition errors occur in separate histories. The driver reads `thrown.partialResults` but never reads `thrown.productErrors`. A fault replacement that drops `productErrors` from the thrown receiver error would therefore leave all current observations/checks unchanged.

Evidence status: source-derived missing observation and overlap history; no mutation run performed. Preserve a pageerror diagnostic before a later acquisition failure, record the thrown diagnostic list, and compare it independently at `delivery`. The source implementation currently does retain that list; this is an enforcement gap rather than an observed implementation loss.

## Enforcement weakness: prefix count does not establish prefix identity/order

Every controlled result currently contains the same empty ink/line/overflow records and sourceWeight 400. The observed prefix is only `.length`. Replacing or reordering retained prefix readings while keeping their count would satisfy the check. That does not establish the law’s claim that successful prefixes remain visible.

Evidence status: source-derived coarse observation, no executed survivor. Give scenes distinguishable controlled readings, record the delivered readings, and compare the exact completed prefix and order. No public shape law is needed; this protects retention of the observations the driver already acquired. The current source preserves the same result objects in order; the finding is about the new oracle’s judgment.

The cause check also searches flattened message text across wrapper/cause/errors/productErrors. It establishes marker visibility, rather than specifically proving that the original acquisition cause occupies the primary cause channel. A controlled input can retain the exact thrown Error and compare the caught `.cause` (and separately inspect cleanup composition) if the intended promise is original-cause preservation. The inspected source currently uses the correct `cause: error` relation.

## Controlled and real receiving claims

The fake product envelope proves the driver’s envelope consumer, not that an actual React mount exception reaches the real fixture’s producer. The fake PNG/page similarly proves delivery and classification, not image decoding or browser layout. Real-browser baseline and distinct real product/sensor fault controls remain necessary before claiming the repaired fixture-to-driver handoff. The parent has explicitly identified and scheduled that receiving evidence; it was not yet inspected for this addendum.

The original three selected code-scale faults must be rerun/reconfirmed after the repair at the intended registered geometry checks. This review neither discards nor upgrades their earlier summaries. No acquisition failure can be counted as a semantic kill merely because the fidelity oracle correctly rejects a wrong error-channel implementation.

## Checklist effects and identity

ORC-002/003/005 have a sound independent stage/index model and actual source-projected driver for the stated controlled boundary. ORC-006 has honest RED/GREEN plus a classification calibration; the classification finding is repaired in inspected source, with the diagnostic/prefix enforcement weaknesses still open. ORC-010 is strengthened by explicit cause/prefix/product-error fields and existing cleanup composition, but the new property does not yet judge all those distinctions. ORC-014 leaves the fake-envelope→real-fixture producer handoff unresolved until the announced real witnesses. ORC-015 reach for `prefix retained` is currently based on history phase, not retained reading identity; the exact-prefix improvement belongs in the observation/check. This addendum does not certify a full checklist audit, complete mutation inventory or complete error-family closure.

Reviewed hashes (canonical content at inspection):

| Artifact | SHA256 |
| --- | --- |
| `oracles/code-browser-driver.ts` | `5360e6f449f74a49683d0c8c2fa51606a55efc4f8bb25fa88dd600fbfe66b65b` |
| `oracles/code-fixture.tsx` | `a1df73d3113327734501d7c7f2128579a344768b65b92fd7a291cc3daa02f41f` |
| `oracles/code-driver-fidelity.oracle.test.ts` | `312d91cf9034f9826b88fe7da8dfb7e9fbd933edd7eb0ced387b64c50cd8042e` |
| `oracles/code-rendering.oracle.test.ts` | `682e6908ea76a17f72e32269f5936ca37a572b6fbc66f2a6df71fe26080814bf` |
| `driver-before.json` | `1ae15d3c51351b2d3305acd5cf3c46234363a7348a96d9963bc2bb68d065c2ae` |
| `driver-after.json` | `badb65e35b2834449ba3d6fa3c05170ba3b80723179e1ec3499c055dc4ee1a1b` |
