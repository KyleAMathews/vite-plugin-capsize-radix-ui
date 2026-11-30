# Review ledger — working tree based on f9d823e, November24

S1 (review-controls, enforcement gap): "fixture records x/y but padding-alignment check never compares them to pre-normalization position". Proposed fix: record initial native rect and compare every checkpoint. Confirmed by source. Action: fix now; lasting value: frame-position observation. Extended fixture/check now records and compares initial x/y. Disposition: confirmed-open pending final runs and frame-translation fault.

S2 (review-controls, authored override defect): "start padding:4px10px, normalize, then input.style.paddingBlockStart='8px' ... sum8 instead of authored sum12 ... restoring stored padding-top changes physical/logical cascade order". Proposed fix: preserve declaration order/ownership; extend grammar to logical/shorthand changes. Independent Chrome probe and extended logical-red.log reproduce:2 semantic failures/2 neighboring passes. Action: fix now; lasting value: physical/logical/shorthand delta dimension. Disposition: confirmed-open pending repair and final runs.

S3 (review-controls, positive probe): shorthand replacement, physical padding-top updates and detached restoration passed independent Chrome probe. Keep these as neighboring witnesses; not a new law. Disposition: accepted-design under existing authored-padding/lifecycle law, with final broader oracle runs pending.
