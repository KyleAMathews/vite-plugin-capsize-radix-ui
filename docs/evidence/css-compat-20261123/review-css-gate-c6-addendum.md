# C6 bounded recheck

Reviewer `/root/review_css_gate`, 2026-11-23. Supplements the original and follow-up CSS gate reviews without replacing them. No repository, production, oracle or frozen study edits.

**C6 repaired and independently rechecked.** Extracted the current `checkCss` helper in memory and ran the original malformed witness `a{color:red`: it now rejects with `CSS parsing failed: calibration.css`. A valid multiline active `font-size-adjust` declaration still returns its intended `declaration-property-value-disallowed-list` warning, while portable ordinary font size returns zero warnings.

Executed the actual current calibration block independently, including malformed-CSS rejection, all ten feature controls with formatting variants, the plugin-specific control, portable CSS, all-host reset controls and all-host descriptor outcomes. It completed successfully. Source inspection confirms supplemental feature controls now require their designated rule rather than any warning; `CssSyntaxError` warnings are rejected before that comparison.

This closes the bounded calibration-classification finding. It makes no new production compatibility or rendering claim; the parent's rebuilt full gate remains correctly RED with 2,374 findings.
