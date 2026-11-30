# Independent code-driver fidelity review

The receiving repair correctly separates transport/capture/decoding exceptions from fixture product errors. The current implementation retains the original caught cause, complete previously collected results and page diagnostics, and removes its page-error listener in `finally`. The actual Chrome controls support the mount-versus-measurement channel distinction. The existing final production-expression review stands.

I found three source-derived **oracle observation/model gaps**, described below. They do not demonstrate a current driver defect; they limit the new fidelity oracle's closure claim. Each can be strengthened under the existing adopted failure-fidelity promise without prescribing CSS, wrapper spelling or a new product law.

I reread the installed `oracles-review` skill, checklist v1 and glossary. I inspected canonical driver/fixture/fidelity oracle, shared history cleanup, the real-provider control script/results and saved run records. I ran no tests, browsers or mutations and made no canonical edits.

## What the repair and evidence establish

`code-fixture.tsx` catches the React flushSync mount/reset boundary and returns explicit `productError` data. Its DOM measurement code remains outside that product catch. `renderCode()` returns explicit product errors/page diagnostics to the typography checker, but throws post-initialization evaluation, screenshot and PNG-decode exceptions as receiving failures with the cause and completed prefix attached. Initialization and final host/history lifecycle remain separate responsibilities.

The fidelity oracle projects the actual source `renderCode()` into a controlled initialized page/PNG environment. Its independent model uses fault stage, scene index and independent prior page error to predict delivery channel, expected completed prefix and diagnostics. The54 finite histories include positive operation, reset/render transport failure, screenshot/decode failure, product mount/reset errors, an empty reset error, page errors and prior-page-error overlap. The test does not run an alternate hand-coded driver.

Saved evidence reports:

| Artifact | Result and scope |
| --- | --- |
| `driver-before.json` |Initial24-case fidelity property:16 failures,8 passes on the prior behavior. |
| `driver-after.json` |Same initial boundary24/24 passes after repair. |
| `driver-expanded-after.json` |Expanded fidelity property59/59 passes. |
| `driver-neighbors.json` |72/72 selected driver/history neighbors pass. |
| `after-code-receiver-fixed.json` |Full typography code receiving626/626 passes after the driver repair. |
| `semantic-gaps-receiver-fixed/results.json`, run93dbb5a22eb0 |Three expression-scale/slant faults are still killed by lowercase matching after the receiving repair; focused4-test baseline,622 unselected. |
| `driver-gaps/results.json`, run48e12d9b05fb |Five selected driver faults killed by error-channel fidelity;59-test baseline, no nondeterministic/crash outcomes reported. |

The five driver faults drop the completed prefix, drop prior page diagnostics, replace the cause with a differently worded error, ignore empty reset errors, or omit listener removal. They are genuine registered selected kills. The result is a partial authored run, not a complete automatic gap inventory.

The actual Chrome script projects a failure inside the mount boundary and a failure in the DOM sensor. Saved `real-receiver-controls.json` records mount as `product-data`, sensor as `receiving-rejection` with the original sensor cause. Its driver/fixture hashes match the inspected canonical files. This is real-provider channel evidence, explicitly not a CSS-mutant kill or geometry/PNG correctness test.

## Remaining oracle gaps

### 1. Completed-prefix content is reduced to row IDs

**Promise:** successful completed observations remain intact and ordered when a later acquisition fails (ORC-005/010).

The controlled successful result has empty `ink`, `lines` and `overflow` maps and one distinct `sourceWeight`. The observation reduces every retained result to `sourceWeight` and compares only that number sequence. A wrong driver could retain those IDs while discarding/corrupting the completed glyph, line, overflow or paint data and still pass.

Use distinct nonempty result payloads and observe the complete retained successful-prefix content, or an independent projection that preserves every promised diagnostic field. A driver fault that retains IDs but drops another completed result field is the smallest proposed distinguishing control. This is read from source, not an executed survivor. The current driver correctly retains full result objects.

### 2. Original cause is judged only by one message

**Promise:** the original cause and its diagnostics stay distinguishable after receiving failure (ORC-006/010).

`primary` is currently `messages(error).includes(marker)`. Replacing the cause with a fresh `Error` carrying the same message would lose the original stack and any extra diagnostic fields while satisfying that comparison. The executed cause fault uses a different message, so it does not establish retention beyond textual identification.

Seed a distinguishable original cause detail and verify it survives through the permitted wrapping, or observe that the actual original cause is retained. The check should permit legitimate extra wrappers; it need not require one wrapper class, message spelling or direct-cause position. A same-message replacement that loses original details is the smallest proposed control. Current `cause:error` behavior is correct.

### 3. The controlled event host does not enforce subscription semantics

**Promise:** page diagnostics are received through the page-error subscription and the listener is removed on every completion/failure path (ORC-005/014).

The fake page's `on()` ignores the event name, and `off()` unconditionally marks the listener detached without checking event/callback identity. Consequently a wrong event subscription can still receive injected page errors, and `off('wrong-event', onError)` or removal of a different callback would pass cleanup while leaking a real page-error listener.

Make the controlled host honor event/callback matching and observe actual remaining subscriptions or page-error delivery after removal. This tests event behavior, not a required source call spelling. A wrong-event or wrong-callback cleanup fault is a concrete proposed witness. The inspected production driver uses the correct event and callback.

## Independence, freedom and limits

The new law is about delivery/failure fidelity, not typography expression form. The property does not pin CSS declarations, private code-scale names, selector layout or formatting, and it leaves the adopted typography laws intact. Controlled fault stages are a reasonable finite boundary grammar; no existing typography history budget or tolerance was reduced.

The source projection, passed real-host controls and unchanged626 receiving campaign are complementary. The projection cannot establish real font loading, browser geometry, actual PNG correctness, initialization, cancellation or close/cleanup lifecycle by itself. Shared history/driver neighbors cover parts of that lifecycle separately. The real controls establish the two tested fixture boundaries; they do not make every possible page error a known product origin.

The `productErrors` field on a thrown receiving error carries previously observed page-error strings. The normalized fidelity observation calls these `pageErrors`; keep that vocabulary distinction explicit so retaining those diagnostics is not mistaken for reclassifying the primary receiving failure as a product-law rejection.

## Checklist v1 disposition

| Requirement | Outcome |
| --- | --- |
| ORC-001 | The existing primary/cleanup failure-fidelity decisions and ORC-005/006/010 support the harness law. Controlled-host and lifecycle limits are stated. |
| ORC-002 | Stage/index/prior-error model is independent of actual driver control flow. Current cause/prefix projections are too coarse for the full stated promise; findings1–2 apply. |
| ORC-003 | Opening prose and separate law/history/model/driver/check explain the receiving boundary. |
| ORC-004 | Finite stages × scene indices × independent prior diagnostics reconstruct the named delivery cases. No typography grammar was narrowed. |
| ORC-005 | Actual projected function and delivery checkpoint are used. Findings1 and3 identify results that are not sufficiently observed. |
| ORC-006 | Three checker corruptions and five actual driver fault kills are supplied; same-message cause replacement remains an untested proposed control. |
| ORC-007 | Bounded enumeration; no new arbitrary-domain campaign is claimed. Existing typography fixed/random campaigns still pass. |
| ORC-008 | Input stages, prefix length and prior diagnostics are distinguishable. No typography/model state merger or new product lifecycle was introduced. |
| ORC-009 | Explicit distinction between fixture `productError`, returned page `errors`, thrown receiving cause and normalized `pageErrors` is necessary and available. |
| ORC-010 | Current driver preserves these channels, prefixes and cause; the new check incompletely judges prefix content/cause details, and its event host weakens cleanup proof. |
| ORC-011 | Projected-source versus independent fault model is suitable; real fixture controls supply a useful separate provider formulation. |
| ORC-012 | This record preserves supported runs and outstanding source-derived gaps. No complete fidelity or broader automatic gap closure is claimed. |
| ORC-013 | Scene indices0/1/2 and reset/product/empty-error distinctions provide meaningful delivery boundaries. Stronger prefix/cause/event witnesses are still needed for the broader claims. |
| ORC-014 | Actual Chrome mount/sensor controls tie the controlled boundary to the real fixture. The fake event-subscription behavior is an incomplete premise; finding3 applies. |
| ORC-015 |54 finite histories enter the declared stages/prior-error/prefix states;59-result property passes its required reach. The interesting prefix cases exist even though their content projection is coarse. |
| ORC-016 | Registered property/calibrations remain law-driven; the scratch real-provider script is labeled engineering/control evidence, not counted as registered CSS kills. |

## Reviewed hashes

| File | SHA256 |
| --- | --- |
| `oracles/code-browser-driver.ts` | `14b08c4992af1e9c7b8d7bff814ac04803884c636d7f653d1fbfef2668da8ebc` |
| `oracles/code-fixture.tsx` | `a1df73d3113327734501d7c7f2128579a344768b65b92fd7a291cc3daa02f41f` |
| `oracles/code-driver-fidelity.oracle.test.ts` | `19f63ef0d87d770f60e1448b79ae49cacac8c8224043f317f35093b21fb18b97` |

The implementation repair is supported. Strengthen the three observations/host premises before calling the new fidelity oracle's stated prefix/cause/cleanup guarantees fully protected. The expression refactor's production review remains unchanged.
