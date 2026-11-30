# Experimental static font preparation — November 29, 2026

The main project now exposes `prepareStaticFontAsset` and
`prepareStaticFontFamily` from the Node build entry. Both require explicit
`strategy: "experimental-upm-v1"`. CSS normalization remains the default;
`compileFontSource` still embeds original bytes unchanged. See
[font-source usage](../../font-sources.md#experimental-asset-normalization).

The helpers transform supplied static TrueType assets, retain glyph/advance/
shaping/hint payloads and legal metadata, assign private identities and return
measurements of the final bytes. The family helper supplies one CSS registration
alias across provided weights/styles without inferring missing faces. This is
the low-level build handoff; transparent binding that keeps authored family
labels in theme definitions and DevTools remains follow-up work.

## Adopted repairs and receiving

- Shared codec ownership copies pooled output before releasing its lease, across
  static preparation, compression, native-input preparation and separate module
  formats. The original global decoder queue key is retained. Six original
  native-input outputs are byte-identical before and after extraction.
- Empty optional tables no longer cause valid sources to be refused merely
  because their directory entries precede occupied glyph data. All 36 new valid
  source cases and the 168 earlier structural histories pass. Independent review
  checked actual source construction, checksums and returned table payloads.
- Canonical receiving passes **628 asset + 80 family + 20 concurrency checks**.
  Source/oracle types, targeted lint, package, standalone DevTools and demo builds
  pass. The packed artifact exposes both helpers in ESM/CommonJS and passes SSR,
  final-byte identity and strict type receiving with existing dependencies.
- Prepared Inter/Josefin Sans/Source Serif 4 normal400 bytes match the three
  exact assets used in the earlier bounded five-browser platform experiment.
  This preserves that experiment's resource premise; it expands no browser claim.

`adoption.json` records exact changed files; `source-sha256.json` identifies the
complete adopted source graph. `result.json` records canonical outcomes and
remaining limits. The packed consumer reused installed dependencies after cache
misses and npm503 prevented a fresh install. It is not a new published version.

## Review and remaining gaps

Family and empty-table reviews closed without findings. The saved independent
codec review found no current-product defect, verified20/20 checks and fresh
ESM/CommonJS/legacy receiving, but its evidence verdict remains provisional.
Its selected source-fault run rejects8/9: bypassing the shared lease during final
verification decoding remains an unobserved timing case. The review worker then
stopped with an automated content flag; no flagged campaign was retried. The
saved review and exact survivor remain in this record.

The earlier broader asset-parser campaign also has unresolved automatic gaps.
Its summary is historical evidence, not a claim about a fresh full campaign on
this merged source. Recorded limits do not close those gaps. There is no complete
font-validator, full changed-function refactor audit, arbitrary-codec recovery,
native-input paint/caret, fallback, Windows, actual Safari or stable-browser
certificate. Runtime typography and the sizing study were not redesigned.

Full raw probes and earlier RED results remain in this chat's
`work/night-20261128/{asset,family,font-integration,canonical-font-adoption}`.
