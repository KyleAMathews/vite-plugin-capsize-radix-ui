# Bounded valid-font codec isolation repair — 2026-11-29

The frozen candidate repairs the observed valid-font concurrency defect. The
public concurrency oracle passes **12/12**, the controlled owned-operation
oracle passes **8/8**, and the existing family receiver passes **80/80** against
the repaired dependency. Whole-source and oracle TypeScript and changed-file
ESLint pass. Six valid native-input outputs are byte-identical before and after
queue extraction, including resources, CSS, measurements and provenance.

The selected fault check is deliberately partial: **8 of 9 faults rejected,
zero crashes, one open gap**. This is not a complete codec or asset audit, and
the open fault prevents a full concurrency-enforcement closure claim. The
production tuple remains frozen for independent review; no canonical, asset
worker, package, install, publication or readonly-symlink writes occurred.

## Source boundary

`src/typography/woff2-owned.ts` extracts the existing owned native decoder
operation. It retains the exact global key
`Symbol.for('typography-next.owned-woff2-decoder-queues.v1')` and its WeakMap keyed
by the decoder function. Compression and decompression now share that owner.
Each output is copied inside the queued callback before releasing the tail;
provider rejection remains visible while the tail permits the next operation.

`native-input-source.ts` only imports that operation, removes its duplicate queue
body and migrates its existing decode call. `static-font-asset.ts` only imports
the operation and routes the source decode, compression and final verification
decode through it. `codec-only.patch` contains precisely these changes and the
new helper. It does not contain the stopped worker's structural artifact work.

The before sources and hashes were saved before copying the latest asset source.
At copy time that source was identical to the existing family copy:
`323ff291fbd8932796a16c53d0821473b53c4e133901862a9a619e0596561462`.
The transformation strategy/arithmetic, family aggregation, final measurement
implementation and byte-preserving `compileFontSource` remain unchanged.

| Frozen production file              | SHA256                                                             |
| ----------------------------------- | ------------------------------------------------------------------ |
| `woff2-owned.ts`                    | `f0c444d5bf45dd589360f23a55a7088d6d2371eb5b6098d548557dd4a2576b5e` |
| `static-font-asset.ts`              | `5d12fb745bbba4ee2e8967e0119163a558b93467434b2faa44c8d2b733901be3` |
| `native-input-source.ts`            | `5542e2b60b4b80f48d133ef2777976e39aa3d2672141bb6bd5b857dc20b94e85` |
| `static-font-family.ts` (unchanged) | `8a5b95a37662b2b60ad2480a992d2433963deca993530bc439ace186be1b720d` |

`frozen-source-hashes.json` pins the source and oracle tuple.

## RED and GREEN

`CODEC-PLAN.md` preceded the new receiving oracle and production repair. The
existing exact-source/final-byte and concurrent-isolation promises were reused;
no new backend, theme flag, measurement or tolerance was selected.

`RED.log` records four direct law failures on unchanged production, using only
valid real fonts: same-family faces, different resources, different family
requests and mixed family/native/static work. The relevant serial controls all
returned ready. Concurrent results instead refused valid neighbors with a
standalone-SFNT error. A calibration whose clean history also failed is retained
but is not counted as another product witness. No malformed binary, setup error
or timeout is classified as RED.

`GREEN.log` records 12/12 after repair, including eight declared batch states,
two bound calibrations, reach and determinism. `controls-GREEN.log` records the
final combined 20/20. The pure public model predicts source identities and
outline metrics independently; its serial relation is supplementary. Every
result is checked for its own provenance, resource hash, measurement and source
geometry. All started promises are drained. The helper property separately
holds a controlled pooled provider on explicit gates, including a legacy global
lease and a provider availability failure. It echoes valid font bytes and does
not exercise malformed font parsing. Fresh owner, legacy owner, success and
failure release are each reached twice.

`family-GREEN.log` records 80/80 existing family checks against the repaired
dependency. The native queue extraction changes no observed output bytes across
Inter, Josefin Sans and Source Serif 4 at weights 400 and 700 normal:
`native-before-after.cjs/.json/.log` compares the before-repair bundled native
entry with a fresh current bundle using identical valid inputs and exact anchors.

## Selected fault evidence and remaining gap

`fault-command.txt` replays the nine explicitly selected authored faults. The
`--only` run performs no automatic changed-function sweep. Its source of truth
is `selected-faults/results.json` and `summary.md`; both registered oracle files
passed first, with zero nondeterministic baseline results.

The owned-copy, queue bypass, wrong owner, private global key, poisoned rejection
tail, static source-decode bypass, compression bypass and native decode bypass
faults are rejected by the registered concurrent-isolation and/or owned-operation
laws. These are self-generated fault controls, not independent authorship.

The exact open key is
`src/typography/static-font-asset.ts#authored:codec-static-final-decode-bypass`,
authored ID `authored:codec-static-final-decode-bypass`, at line 401 in the frozen
source. It replaces:

```ts
await ownedWoff2(codec.decompress, codec.decompress, finalBytes)
```

with:

```ts
Buffer.from(await codec.decompress(finalBytes))
```

The tool classifies it `not-observed`: the current simultaneous batch histories
do not expose a changed final public result for this bypass. This is an open
timing-observation gap in an in-scope operation, not a closed or excluded case.
The production code correctly retains that lease. No additional arrival-timing
campaign was run after the parent directed this bounded effort to stop. The
other eight kills do not close this gap.

## Independent receiving and scope

The saved independent review under `review/` found no product defect in the
bounded source repair. Its fresh Node ESM/CJS and pre-repair native ESM/CJS
six-job batches match serial controls and reverse order. Separate source/final
geometry predictions, stable returned buffers and a controlled provider error
with three recovering valid neighbors pass. `review/REVIEW.md` remains
provisional for evidence closure; its positive source/probe observations do not
convert the selected fault survivor into a kill.

The family reviewer independently checked a valid Josefin Sans four-face Chrome
handoff against this dependency, with exact embedded-face selection and width
equality. That result and the new 80-check rerun are distinct from the historical
81-fault family audit performed against the earlier dependency.

This repair does not close the incomplete whole asset/structural audit, validate
malformed binaries, certify paint or arbitrary font domains, implement public
family exports, or cover worker realms and direct noncooperating codec callers.
The parent's separate valid zero-length optional-table follow-up was not copied
or tested here. Canonical adoption and complete asset/API review remain with the
parent. Sources and oracles are frozen; no further campaign is running.
