# Retained acquisition corrections

Attempt 1 completed the real held/delivered/failure paint captures, but its prefix
Range was measured inside a wrapping 290px reference paragraph; at 18.5px that
prefix had already wrapped. Those widths are not the promised wrap threshold.
It also incorrectly treated a computed `calc(A - 1ex)` padding change as an
authored-setting change. The rule and profile tokens stay fixed while the font's
used ex changes; this is an instrument premise error, not a product failure.
All original records/script/logs remain in attempt-1/.

The corrected run measures the target prefix nowrap, restores wrapping before
applying widths, and tests invariant authored tokens/physical size/leading/margins.
Computed font-relative padding remains observable and is not falsely frozen.
Neighbor displacement is relative to its own panel; absolute page movement is
retained separately because the first row's maximum height can move row 2.
