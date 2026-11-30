# Final bounded follow-up — guarded rounding and holdouts

Reviewed November 29, 2026. This follows
[the original review](review-portable-round.md), preserving it and all earlier
receipts. I reread checklist v1 and the glossary for this follow-up. No production,
experiment input or experiment result was modified by the review.

**Verdict:** R1's guard correction is correct, and the expanded bounded results
are supported. No remaining finding blocks the stated research conclusion. This
is not approval of a complete production backend, full target-window coverage,
all native inline leading, native controls/paint, or automatic asset handoff.

## R1 correction

Both final leaf helpers (`probe-guarded.cjs` and
`probe-holdout-guarded.cjs`) and both generated capability branches now also test:

```css
(margin-top: round(down, 1.25px, 1px))
```

The guard excludes an unsupported `round()` token stream before it can override
the valid default custom property. It does not require an internal B formula as
a new oracle law. The existing geometry/spacing laws and all their tolerances
stay unchanged.

Independent parsing checks all5,088generated app-region branches across the
16plans and both final leaf helpers. Every rounding capability branch carries
the guard. Comparing frozen v2andv3payloads shows that all authored settings,
font data, prepared-source metadata, original compiler CSS and histories remain
the same; candidate CSS changes only those support conditions. A filesystem-
write-captured replay of the complete guarded public-compiler generator again
reproduces `generated-v3-inputs.json` byte-for-byte.

The guarded generated receiver was actually run in Chrome125andFirefox153.
Those two receipts each retain192/192passing inherited-leading geometry cases.
The combined three-engine arithmetic record uses the earlier unguarded generated
Chrome132receipt for that engine, not an invented guarded generated132run. The
separate guarded Chrome132holdout below provides actual guarded leaf receiving.
These data do not establish how an unreceived pre-round engine renders its
default fallback; only guard selection is resolved by this change.

## New frozen holdout

The input was frozen separately from the development set. It crosses:

- Two body faces: Inter and Josefin Sans, with the supplied Source Serif4face
  used as alternate text/code source.
- Five fractional reference sizes9.125,17.3,23.125,31.99and72px.
- Leading0.95,1.25and1.6, two profiles, and2-line followed by5-line blocks.
- Four retained shapes: plain, mixed-source, zero-line-height code and a fixed
  32pxalternate inline request. At72pxroot that last request is smaller; the
  shape is not uniformly “larger inline” throughout this holdout.

That is240candidate histories per engine, plus240native-ex controls. The current
native-ex control uses the same symmetric assets; its failures, including tight
WebKit cases, remain distinct from the successful margin candidate. It is not a
production native-path comparison with ordinary font files.

| Actual engine | Candidate geometry | Candidate reference spacing | Sensors | Receiver version |
| --- | ---: | ---: | ---: | --- |
| Chrome125.0.6422.141 |240/240|240/240|240/240|v3 before support-guard addition|
| Firefox153.0 |240/240|240/240|240/240|v3 before support-guard addition|
| Chrome132.0.6834.159 |240/240|240/240|240/240|guarded|
| WebKit26.5 |240/240|240/240|240/240|guarded|

I independently recomputed all1,920retained rows and their per-block/row pass
flags from raw geometry and authored inputs, including every sensor-removal
control and the unchanged first-inset/adjacent-spacing bounds. Each receipt has
480uniqueCartesian rows, stable script/input/font/executable identities, actual
requested browser/version identity, DPR1/scale1and the required viewport, no
receiving/page/cleanup error and successful browser close.

The holdout retains the exact same font bytes and measurements. Its old ambiguous
font-level `sha256` field is now correctly named `ordinarySha256`; served
symmetric bytes, file paths, base64 and measurements did not change. My first
follow-up mechanical comparison required literal font-object equality and
flagged this metadata-only qualification. That review result is retained. The
corrected comparison explicitly normalizes this known field rename, checks all
remaining data and exact served bytes, and passes. No candidate or model was
changed to clear it.

## Generated geometry, composition and inline code

`review-portable-round-final-qualified-audit.cjs` records9,219mechanical checks
with **zero failures** in its new sibling JSON. It leaves the first review audit
and all experiment outputs unchanged. It checks the guard-only payload delta,
current source/bundle hashes, exact guarded generator replay, the four holdout
receipts above, final guarded Chrome125/Firefox153generated receipts and the
retained generated Chrome132receipt.

The independent combined generated arithmetic is:

| Observation | Count | Failures |
| --- | ---: | ---: |
| First four inherited-leading block A/L/D geometry |576|0|
| First reference-baseline inset |144|0|
| Adjacent last/first-baseline spacing |432|0|
| Inline-code lowercase relationship |144|0|

For inline code I parsed actual lowercase `x` outlines and UPM independently
from each exact symmetric asset, then compared the observed physical CSS ems:

```text
(codePhysicalSize × codeActualX / codeUPM)
/ (bodyPhysicalSize × bodyActualX / bodyUPM) ≈ 0.92
```

All144ratios are within0.0001of0.92; the largest observed error is about
0.000002993. The code's used line height remains zero in these scenes. This is
an outline/physical-em relationship, not a claim of exact raster-pixel height.
The standalone leaf/holdout code witness still uses the earlier1.0lowercase
relation and zero strut; it does not independently receive the facade's0.92rule.
The generated public-facade scenes supply that separate0.92evidence.

## Remaining limits and checklist disposition

The original review's applicable checklist outcomes remain in force. The guard
repair adds no law, narrows no history grammar, changes no expected geometry,
removes no observation and weakens no tolerance. ORC-001/002/005/010/011/014are
supported at the explicit bounded research boundary by the exact compiler replay,
actual historical engines/hosts and independent raw-observation formulations.
ORC-004/013/015remain finite-enumeration evidence; no random or all-size oracle
claim is made. ORC-007/008are not triggered by a generated/stateful registered
oracle. ORC-006/012/016do not turn these failed-candidate controls and mechanical
checks into automatic production-mutant kills or a fully audited oracle.

In particular:

- App-region/text-box capability combinations remain received implementation
  proxies, not standard guarantees about font rounding across all versions,
  operating systems, backends or future engines.
- Actual generated alternate-face mixing is semantic-only; Radix/MUI mixed
  shapes exercise another native body role in the same family.
- The explicit-native-leading rows stay diagnostic. A fixed-root-L equation is
  insufficient to judge a descendant with its own leading. These retained rows
  require their separate mixed-leading/Inter reference boundary.
- No conditional block-variant emission/registration is yet supplied end to end
  by the production font-source compiler. Prepared binding in this research
  generator is not that complete automatic handoff.
- No full controls/editors, native carets/paint, font loading/fallback, recursive
  list/quote propagation, soft-wrap boundary, all39fonts, bold/italic/script
  coverage, target-window completion, DPR/zoom breadth or cross-OS certificate
  follows. The modern native path must keep the intended ordinary/protected
  sources; tight native-ex-on-symmetric controls are not an approved substitute.

The guarded rounding candidate is therefore a stronger implementation lead under
the unchanged layout guarantees. Its successful research boundary is clear; the
production integration and remaining shared-law receivers are still unfinished.
