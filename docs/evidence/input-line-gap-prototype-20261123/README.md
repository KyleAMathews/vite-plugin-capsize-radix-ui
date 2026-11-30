# Internal line-gap input experiment —2026-11-23

Research only. No production binary transform or new oracle law is adopted here. The existing compileFontSource exact-byte contract stays intact. Source, scripts, raw results and review audit are retained separately by run, with a base-commit/current-normalizer hash record.

Increasing OS/2 typographic line gap, or both typographic/hhea gaps, to make total internal metrics2em preserves the tested ink without changing ascender/descender fields. Prior ascender-based protection increased Chrome intrinsic widths and caret heights; these gap-only variants do not. The fixed2em value demonstrates a mechanism, not a minimal measured-envelope policy.

Four normal static faces: Josefin Sans and Epilogue400/700. Two selected reference-size/frame settings:16/44and11.313708498984761/24. Three macOS engines, DPR1. H/valueÅgypqj/placeholderÅgypqj, original WOFF2 and unchanged SFNT controls. Two gap variants×four faces×three cases×three engines×two size settings=144distinct tested mode/face/sample/engine/size comparisons; repeated small runs are not new configurations. Every tested gap-only paint/width/frame comparison passes. Original H already paints fully, providing a non-clipping control. Pixel scan uses a dark threshold plus a one-pixel neighborhood, not perceptual equivalence.

Independent byte audit: all1,094glyph paths/advances unchanged, sampled shaping IDs/advances/offsets unchanged, no unexpected byte offsets beyond intended gap fields and required checksum bookkeeping. Original WOFF2→unchanged SFNT outlines/advances/shaping match. Ascent/descent, Windows metrics and fsSelection remain unchanged.

The earlier fill-based small-editing run has one immediate Firefox zero-scroll result; it is retained, not silently rewritten. Current keyboard script/report uses pressSequentially and two animation frames before reading scroll. All48records retain selection1..2/value,99length/caret98after deletion,116trusted input events, active focus and positive horizontal scrolling. Final long-text contents and selection paint are not observed. The new run resolves the earlier immediate-scroll concern at the settled checkpoint.

Gap-only caret heights match originals in Chromium/WebKit; some caret positions shift1px, so no pixel-identical placement claim. Firefox screenshots show no caret for any variant, including originals: caret appearance remains unverified. Increasing ascenders produces taller carets in the retained adverse control.

CSS alternative: FontFace lineGapOverride on original WOFF2 bytes removes all6Chromium paint deficits, readback97.5%/100%or200%. Firefox accepts the descriptor and retains already-complete paint, not a demonstrated Firefox repair. Tested WebKit exposes no lineGapOverride property; both CSS variants keep the original6deficits. Binary-gap variants pass there. CSS variants have no editing/caret observations in this run.

Both independent oracle reviewers checked the source/data interpretation. Their findings required actual keystrokes, trusted-event/focus observations, a rendered-scroll checkpoint, descriptor readback and narrower caret wording. All findings and the earlier observation remain in the append-only scratch ledger.

Limits: plain type=text inputs with line-height:normal, zero padding/border, static faces, short Latin samples, DPR1and macOS. Actual adapter padding/overflow, explicit leading, live swaps, measured minimal envelope, additional scripts/fonts/weights, variable fonts, positive Firefox caret capture, selection paint and other operating systems remain unverified. Derived assets must remain isolated from ordinary prose because their natural internal line metrics intentionally differ.
