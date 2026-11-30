# Evidence archive review — 2026-11-25

The current two local archives pass this bounded packaging review. No unresolved archive finding remains. This review did not run browsers, change either archive or production, or publish anything.

## Current identities

| Archive | Tar files | Gzip bytes | Gzip SHA-256 |
| --- | ---: | ---: | --- |
| input-acquisition-20261125 | 104 | 342857 | `e003169db453676674469b7f5ac7d5dfcda8c7684c72cf687eca20c2d04ae777` |
| partial-font-refresh-20261125 | 236 | 536817 | `1b7bdc404bb8c49bf6a15d814d07fb7b26bc9186a7f1cd68a2f2f8db4a6e5ca4` |

Every decompressed member matches the manifest's byte count and SHA-256. There are no duplicate, missing, unexpected, unsafe-path, or non-file members. The six acquisition source copies and seven partial-refresh source copies match their manifest and the repository's current bytes. Archived selected records still match local scratch bytes at the final check.

The partial-refresh production source is SHA-256 `6f5c4d24f037ac1eebdc3f6f65a05bcd54efef0371bd104ae8f0cf300b477e50`; its final 75-check oracle is `ca766d27cd81b1cfdf07b9055a4ac39ed3c968412b76c21d82e433f8b4a5a928`.

## AR001 — Local ledgers included in rejected partial archive — fixed

The original partial archive included `review-enforcement-ledger.md` and `review-enforcement-v2-ledger.md`, contradicting its stated local-ledger exclusion. It was 539779 bytes, SHA-256 `04fa92518219429aedcd04c873e485a456c396c0a0b9918a09e81b551ee1f2d2`.

The parent changed the scratch packer to exclude filenames containing `ledger` and regenerated the partial archive. The current archive excludes those two files and `repair-ledger.md`. Full original review reports remain included. The rejected archive, rejected manifest, and original machine findings remain in this local review folder. The acquisition archive did not change. This disposition does not erase the original finding.

## Fonts, preservation, and exclusions

The partial archive includes exactly the selected normal 400 resources for Inter (23664 bytes), Playfair Display (21856 bytes), and Work Sans (19900 bytes), plus each matching license. All six font/license byte streams match the selected local demo manifest resources; all licenses name the relevant project and contain the SIL Open Font License. Acquisition contains no font assets.

An independent recomputation against `work/apparent-size-20261123/frozen-study-hashes.json` found all 63 study files unchanged. This independently confirms the archived preservation checks; it does not merely trust their recorded result. The baseline's SHA-256 is `12d7cfb1210d4011cd930f07c1babc8887239f4d9adccebd2de58669919a4da2`.

Neither archive has local-ledger, dependency-tree, browser-profile, study-session, or participant filename hits. Common credential-pattern checks found no GitHub tokens/PATs, private keys, or AWS access keys. These are bounded inventory and pattern checks, not a universal certification that no sensitive string could exist. Frozen study contents and participant downloads are not included as archive members.

## README accuracy and retained history

All relative README links resolve, including `../../decisions-needed.md`, which contains HELP-003. The READMEs accurately distinguish the relevant stages and limits:

- Acquisition: the original request comparison fails 34/40; the overall original suite is 36 failed and 8 passed out of 44 because calibration checks also ran. The repaired registered suite is 44/44, the helper 603/603, and the final gap record has eight owned kills, zero owned gaps, and 457 unowned warnings. Full platform and Firefox reviews remain included.
- Partial refresh: separate GREEN logs retain 18-, 38-, and 75-check stages. The final original-source replay is one failure and 74 skipped checks, not a rerun of all 75. The rejected all-skipped filter attempt and rejected transport/projection attempt remain included.
- Independent final enforcement evidence records 386 pure controls and 59 actual calibration bindings. Full reviews and reviewed oracle versions remain included.
- The final neighboring matrix records Chrome 139/139, WebKit 139/139, and Firefox 138/139. The Firefox frame callback-count trace failure is visible; the README does not claim all-green Firefox, actual Safari, Windows, or old browser floors.
- Idle Playfair's stale 1.5px result, Work Sans's zero result, and the nondistinguishing selected-failure diagnostics remain separate and are linked to HELP-003. Automatic browser-bundle mutation transport remains explicitly unresolved.

No post-freeze files were found missing within the three selected evidence roots (`acquisition-repair`, `partial-font-refresh`, `lifecycle-neighbors`). Work in other implementation folders is outside these two archive scopes; this review makes no completeness claim over those unrelated ongoing tasks.

## Reproduction and local outputs

- `check-archives.py` regenerates `archive-checks.json` from the current archives and local source/evidence paths.
- `independent-frozen-study-check.json` records all 63 independently recomputed hashes.
- `archive-checks-before-ledger-fix.json`, `rejected-ledger-inclusion-records.tar.gz`, and `rejected-ledger-inclusion-archive-manifest.json` preserve the rejected candidate and AR001 evidence.

The review establishes local packaging integrity and agreement with the identified source/evidence bytes. It does not independently execute the archived tests, authenticate a remote runner, or broaden the browser/product claims in the READMEs.
