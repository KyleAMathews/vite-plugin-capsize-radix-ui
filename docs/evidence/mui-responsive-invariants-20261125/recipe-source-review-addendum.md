# Recipe source review: narrow follow-up

The four substantive findings from `recipe-source-review.md` are addressed in the revised model and observations. The new receiving gate judges independent glyph output, aggregate evidence readiness and actual upright source style, and distinguishes setup/cleanup failures from product compilation failures. I found one remaining checkpoint-recording detail: a compilation violation names `compiled`, but the driver currently records only `layout`.

This is a read-only source/evidence review. I ran no tests, browsers, mutations or installation and made no canonical edits. No production optimizer has been adopted in the reviewed source.

## Repairs confirmed

1. **Normalization representation is free.** Source-case model values for nominal body, heading and small-button CSS font-size are now `null`, so their browser font-size observations are only required to remain finite and positive. The model independently supplies the expected appearance-scaled glyph em from the authored reference size and exact supplied face. Known-face expected advances use that independent magnitude, not observed font-size. This removes the identified restriction on a correct alternate normalization representation.

2. **Actual complete fixture runs anchor the glyph comparison.** The receiver locates the text node for `Quiet letters`, `Heading` and native small-button `Go`, measures its Range, and records its actual parent's native tracking, kerning, text transform, family, weight and style. The trusted font inputs now include `Go` and transformed run profiles. Expected known-face widths use those independently shaped profiles and the independently predicted normalized em. Current fixture text is one nonblank text node per specimen; this is complete-run evidence for that finite DOM, not arbitrary split-descendant text/shaping coverage.

3. **Missing evidence keeps the adopted allowed set.** Missing-face expected glyph em remains null. The check requires finite positive rendered width and nominal size while retaining independent leading/spacing/native geometry and unverified identity checks. It does not invent a missing-evidence exact size. The older descriptive documentation tension noted in the initial review remains a documentation reconciliation item, not authority to narrow this allowed set.

4. **Aggregate readiness is visible.** The model independently derives each public role's `status` from its requested face entries. The check compares aggregate status as well as role, family, each face's readiness and resource. A new calibration changes a `none` history's aggregate status to ready and must be rejected.

5. **The actual run must be upright.** Every measured source run, including native button text, checks normal style together with the expected selected family and weight. A new received-style calibration distinguishes synthetic/inherited italic even if its advances remain unchanged.

6. **Failure kinds are separated.** Compilation exceptions are retained as `compileError`. Page/font acquisition and cleanup diagnostics remain setup exceptions rather than layout-law violations. A complete result missing an expected phase remains a layout failure, which is appropriate. The compile-failure path also retains cleanup diagnostics rather than allowing them to erase the original failure.

The source selection, known-size and provenance calibrations remain. The known-size corruption now changes the actual recorded source width, so it exercises the glyph-output check instead of pinning nominal font-size.

## Remaining checkpoint detail

The registered driver is still:

```ts
driver: async (h, observe) => observe(`layout`, await receive(h))
```

The compilation-error branch returns `violation('compiled', ...)`, but no observation with checkpoint `compiled` exists in that trace. Error classification is now correct; observation/checkpoint fidelity is not yet complete for this branch (ORC-005/010). Record the compilation outcome at the boundary it names, or otherwise align the reported violation with a checkpoint actually recorded by the driver. This does not prescribe a serialization or measurement mechanism and needs no new product law.

This was identified by reading source. The successful focused run does not enter compilation failure and therefore does not verify this branch. A future wrong compilation result should fail at its recorded compilation boundary, not depend on a missing or invented trace checkpoint.

## Updated evidence status

The saved `before-source-recipes-review-fixed.json` has completed successfully:29 selected passes,0 failures,198 unselected. Those29 are24 source histories across the two existing laws plus the five source calibrations. The new aggregate-status and upright-style calibrations pass, as do source role, known glyph-size and provenance corruptions.

The earlier225/225 extended result remains evidence for the previous oracle revision. It must not be relabeled as a full pass of this revised receiver. The current focused29-pass result is on unchanged production and is not candidate-pruner correctness evidence or a production-mutant kill. Broader native/recipe neighbors and any eventual before/after optimization evidence remain separately scoped.

## Reviewed hashes

| File | SHA256 |
| --- | --- |
| `oracles/recipe-receiving.oracle.test.tsx` | `cc91ad5c94addfb4e351b2baccd11960cccdfb2d67be1ccba27619826f2984af` |
| `oracles/code-font-inputs.ts` | `d602310665ac01781604f7ad75287f5bf6f2fe00eaca6d59df116b837dc7187d` |
| `src/typography/mui.ts` | `b11727b150444f335f4e34548ab1b3f5d1ae530afa71263511795cb7c66480d7` |

The earlier checklist disposition is updated as follows: ORC-002/011's normalization projection concern and ORC-005's aggregate/style observation gaps are repaired; ORC-006 has passing new checker calibrations; ORC-010's error-kind classification is repaired, with the recorded-checkpoint detail above still open. Other finite-domain, real-provider and closure limits remain unchanged. No new CSS-shape requirement or typography law was introduced.
