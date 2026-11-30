# Probe premise corrections

No production or expected source-size formula changed.

1. `setup-probe.json` retains the initial36failures on exact metadata. The shadcn selection did not load Radix native CSS, so adding an rt-r-weight class did not make an ordinary font-weight request. The prototype had inferred a requested700/300/500 weight from an inert class alone. The fixture now supplies explicit authored ordinary font-weight on every weight target; responsive regular is400→700→400. Targets, source families, expected weights, widths and line checks remain. `setup-probe-corrected.json` records156/156 observations passing on preserved production. This does not claim that shadcn supports Radix classes as an integration API.

2. `before-no-leading-fallback.json` retains12failures from plain Radix alias consumers with no compiler source metadata. The current source does not publish the leading alias at that unmeasured plain boundary; a `var()` without fallback was invalid there. Imposing a new unconditional alias-availability promise would exceed this preservation experiment. The ordinary consumer now authors `line-height:var(--leading-relaxed,1.625)`. Its expected line distance remains reference size×1.625, and missing metadata still gets no exact normalized glyph assertion. This reaches a defined CSS consumer result without changing missing-source policy. Exact-metadata alias behavior still has no fallback dependency.

The first browser launch failed under filesystem sandbox with SIGABRT/EPERM before a page existed; it is acquisition failure, not RED or a semantic rejection. Subsequent runs use explicitly selected headless Chrome through the existing launch helper with sandbox escalation.
