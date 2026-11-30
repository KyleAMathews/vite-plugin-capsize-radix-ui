### HELP-009 — Native inline relative leading after font normalization

The native-size investigation confirms that Radix Em and Quote have a unitless line-height of1.25, independently of their inherited nominal font-size. The existing adopted inline-code law preserves the authored surrounding line height; it does not decide how the engine should translate this native unitless leading when font normalization changes physical CSS font-size.

Two concrete interpretations differ:

- Preserve the native literal1.25. Its resulting line period is1.25 times the normalized physical CSS font-size, so it can vary across fonts.
- Preserve the native reference period. Generate1.25 times the inherited Inter-equivalent nominal size, compensating for the physical font-size adjustment. This keeps that component's line period consistent across fonts.

For inherited Heading6 at nominal26.908685px, the second gives33.635857px. The authored body1.45 and heading1.1 periods would instead be39.017594px and29.599554px; inheriting either would be a separate override of the component's own1.25 default.

Recommendation: normalize the native1.25 period against the nominal size, retaining a component's intentional leading relationship while making font swaps consistent. This is a proposed rule, not an adopted production change. The source/code inherited-size repair proceeds without adding a leading writer. No test is weakened to treat the existing behavior as resolved.

Evidence: task `work/implementation-20261125/native-control-specialized-harness-successor-20261126/native-premise-probe.json` and the separate native Em/source successor. Code/Kbd explicit size policies remain technical receiving follow-up; no additional product decision is inferred merely from their different native defaults.
