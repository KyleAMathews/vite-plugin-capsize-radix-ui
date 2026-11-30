# Devtools review ledger (append only)

S1 — review_history_drivers: `fc.ArbitraryValue` absent in installed fast-check; typed calibration incorrectly requires mutable trace. True by review-types.log; fix-now, test harness typing. Production behavior unaffected.

P1 — review_demo_headless: heading default UI hard-codes1.1 while defaultValue permits numeric alternatives/normal. Pending reproduction; preserve dynamic default labels and settings.

P2 — review_demo_headless: untyped Reset button can submit a host form. Pending reproduction; ordinary reusable control semantics.

P3 — review_demo_headless: themeundefined+readytrue (type-valid) allows normal→custom, emitting leading0. Confirmed by real-panel probe. Add missing-theme histories and reference-control observations before changing production.

S2 — review_history_drivers: target preset metadata is shared between production input and expected model; a target.title mutation survives all21 checks. Confirmed by authored mutant review-mutants/metadata.json and review-metadata-gap-final. Fix enforcement using independently reconstructed per-history presets, opaque metadata axis and before/after target snapshots. Keep original survivor record.

D1 — author client receiving probe: diagram map camel-cases CSS customproperty keys, losing source normalization in client React. SSR reserializes the malformed key back to valid CSS, so an attempted fourth SSR-only source-style property passed and cannot establish this client claim. Removed that provisional check rather than claiming client proof; retained snapshot of attempted audit. Client RED is diagram-client-red.json. Preserve --keys in mapping; real built-client regression checks inline style property. Broader registered client-style mutation receiving remains open.

Final evaluation: S1=fixed-now (oracle typechecks); S2=fixed-now (isolated model/target snapshots,21checks/7faults; independent original-fault rejection). P1=fixed-now (dynamic default label/hint); P2=fixed-now (typebutton, real browser0submits); P3=fixed-now (missing/pending/unverified role geometry unavailable); P4=fixed-now (intermediate pendingNaN/unverifiednull diagnostics corrected before frozen final review); P5=fixed-now (three independent SSR properties). D1=fixed-now for demonstrated client behavior (CSS --keys preserved; retained RED and repaired receiving); full registered client-style mutation coverage remains a separate follow-up, not a whole-class closure claim. Other review notes—packaging, mixed-role evidence, broader UI mutations, crossOS and high-frequency edits—remain explicit TODOs. Independent state and final panel rechecks report no bounded blocker.
