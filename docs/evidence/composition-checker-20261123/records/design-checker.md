# Checker model strengthening

Named-law preservation at the existing layout checkpoint: authored reference
baselines/heights and protected extents. No input, budget, precision or policy
change. No product implementation change.

The explicit-lines model admits one new derived part: a list of line counts for
each top-level block. Its jobs are total required marker count, required block
count and contiguous first/last correspondence. Removing it admits equal empty
or zero baseline arrays that disagree with separately read block endpoints.
Plans already contain explicit line leaves; wrappers add no lines. Fixed
nested fixture corresponds to[2,10,4,2], ordinary shapes[2,2], tree maps its
leaf sums. The reduced representation derives totals from the one list rather
than repeating total and top-level counts. Reach uses actual wrapper depth,
not serialized input width. Nearby invalid input zero leaf lines remains outside
the unchanged grammar.

Design grammar trigger: existing model is simplified (counts derived from
per-block list). Comparison: existing well-formed matching observations remain
accepted; newly rejected traces have omitted/nonfinite markers or endpoints
inconsistent with their segment. This is strengthening enforcement of the
adopted law, not a different law. A full analytic recursive-layout AST is an
adjacent form; it costs a separate implementation of browser list/rhythm layout
and is unnecessary to validate this receiving correspondence. No semantic
spacing or rounding rule is changed. No claim of minimality or whole callback
mutation closure.
