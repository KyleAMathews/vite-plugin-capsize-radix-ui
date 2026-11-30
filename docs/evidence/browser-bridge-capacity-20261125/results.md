# Native sx bridge receiving repair

The transport repair now reaches the intended raw-size comparison through actual instrumented MUI, with a complete healthy 19-frame receipt. Production MUI, the typography model and all 84 histories/19 actions remain unchanged. The original failed receiving run is preserved and is not counted as a typography RED or kill.

## Approved internal boundary

The parent explicitly approved the internal receiving option: `startBridge()` retains its 65536-byte default; `maxRequestBytes` must be a positive safe integer at most 16777216 bytes; native sx normally requests 1048576 bytes. Requests within the budget retain exact UTF-8; overflow is drained and receives an explicit HTTP 413 transport `RangeError`, without Node runtime dispatch. This is transport capacity/failure fidelity, not a CSS-size limit, theme option or typography law.

The bridge now buffers exact bytes and decodes only a complete admitted packet. A multibyte character cannot be corrupted by separately converting chunks. Overflow clears retained chunks, drains the remaining body and records both the explicit error and byte/ended/dispatch metadata. Neither RPC operands nor returned values are truncated, skipped or replaced with simulated runtime behavior.

Native receiving records sticky server/client diagnostics even if `page.evaluate()` fails. Transport refusals become acquisition failures with the original cause; actual Node runtime exceptions remain distinct. A configurable `NATIVE_SX_BRIDGE_MAX_REQUEST_BYTES` exists solely for operational receiving controls; its normal value is 1MiB and the bridge validates any override.

## Real receiving evidence

| Evidence | Result |
|---|---|
| Original admission/option oracle, `before.json` | 18 registered failures / 16 passes on old transport. |
| Same initial oracle after repair, `after.json` | 34/34 pass. |
| Strengthened final HTTP oracle, `http-final.json` | 43/43 pass, including 27 ASCII/Unicode/undefined request histories, adjacent byte edges, options, reach/determinism/calibrations. Plain Vitest explicitly records absent real runtime rather than faking one. |
| Actual-runtime HTTP baseline, `authored-http-gaps/results.json` | 43/43 baseline and repeatability pass; actual installed Node `v` handles accepted strings/undefined. |
| Authored valid-envelope string truncation |Rejected at registered`http`/`bounded primitive receiving`; 1 authored kill, 0 gaps in this targeted authored run. This is a transport-codec kill, not a MUI typography kill. |
| `cached-plain-*` |The approved revision cache preserves the same plain selected 19-action raw-size RED. |
| `cached-final-*` |Actual instrumented MUI receives 19 frames with `ok:true` and all acquisition/product/sensing/cleanup/page/client/server errors empty. The registered baseline fails specifically at`rendered`: size 15.427px / advance 55.515625px versus 11px / 39.6px. |
| `cached-low-*` |Explicit 64KiB control receives 0 frames and acquisition failure. The 167278-byte request is fully drained, overflow=true, dispatched=false, with sticky server/client `RangeError` and original cause retained. No typography rejection is credited. |

The final healthy direct-produced receipt is `cached-final-receipt.json` (about 869KB). It shows factories only at index 0/revision 0 and index 14/revision 1, while all 19 DOM/query/request/removal checkpoints remain. The active path makes 294530 actual RPC calls; all 294530 requests finish and dispatch, none overflow, and the largest is 167278 bytes. MUI source bytes are unchanged but the received source is framework-instrumented. Exact original wire-call evidence is retained separately at `cached-final-receipt.json.bridge.json`; it is about 95MiB and was not placed inside registered frame snapshots.

The healthy final run has no timeout, missing tail, capture failure or cleanup error. Its sampled MUI mutant remains blocked by the intended original baseline defect: no MUI mutant kill is claimed before the production sx walker repair.

## Receiver scheduling and diagnostic representation

The parent approved a fresh-history cache keyed only by authored recipe revision. Actual Typography/createMuiThemeOptions/createTheme execute for both revisions. The same installed media CSS responds to width changes; actual MUI receives live size/undefined/omitted/restored props and normal root callbacks when the host invokes them. Cache state is cleared with the scene and each history uses a fresh page. There is no cross-history/source cache or cached framework decision. A callback count is a receiving diagnostic, not a typography law.

Public font/geometry checks and the .15px tolerance are unchanged. Method/site groups and wire-request counts are summarized in registered observations; exact original RPC data is kept once outside them. Large diagnostic strings use byte/SHA references only in diagnostic summaries. No byte/SHA value is a typography correctness gate, and actual RPC values stay exact. Arbitrary TCP chunk segmentation is retained raw while only the controlled prefix boundary and drain consequences enter deterministic HTTP observations.

The HTTP driver withholds the tail until the actual server has received 31 bytes, proving a Unicode sequence crosses a real data-event boundary. It checks exact bytes, budget, overflow, dispatch and ended status. HTTP/construction observations precede cleanup; cleanup is a distinct terminal observation, so a later close error cannot erase an earlier wrong answer. Independent reviewer controls exercise those distinctions.

## Preserved failures and limits

The original `../canonical-instrumented-red-*` run failed with a synchronous XHR NetworkError before any frame; it is receiving evidence only. After lifting the capacity, one attempt failed while serializing repeated diagnostic strings, and a later healthy raw receipt was unnecessarily 442MiB because cumulative per-request rows were copied into every frame. Their logs/raw audits remain preserved under `native-instrumented-*`, `pre-call-summary-*` and `cached-instrumented-*`; the compact projection is secondary evidence. Grouping diagnostic counts produces the final direct compact receipt without changing public measurements.

Two early wrapper scripts failed after CLI completion due a local command-record comprehension error. Those script failures do not change the CLI's saved results; the corrected final runner records source hashes and child status. An external low-cap config was refused before tests; the final low-cap control instead uses the validated operational budget with the canonical config. No refused/setup run is counted as a semantic rejection.

The earlier sampled browser-side `encode(undefined)` gap remains open: key ``oracles/browser-source-bridge.mjs#encode:return-undefined:return [ `undefined` ]~2``, original id M311. Direct HTTP undefined exercises Node encoding, not that browser encoder. The next real control route is the existing browser ABI probe's actual browser `.v(undefined)`→actual Node runtime→returned undefined. `open-browser-codec-gap.json` retains the exact old result. This gap is not dismissed or borrowed by the separate authored Node string-response kill.

No whole-bridge ABI, arbitrary concurrency, deterministic work, full 84-history typography campaign, other browser/OS, candidate GREEN or release-readiness claim is made. The production sx walker remains held for the parent. Targeted strict TypeScript and repository ESLint pass. Final source hashes, exact diff and artifact identities are in `final-source/`, `repair.diff` and `final-manifest.json`; independent review decides the bounded receiving closure.
