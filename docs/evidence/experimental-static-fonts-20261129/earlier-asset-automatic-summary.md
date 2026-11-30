# Oracle check report

Run 37a3d0be7ef5. Inputs: 1 source files, 2 oracle files, 0 ordinary test files, 20 authored mutants, seed (none), pool threads; a partial run (--only or --sample).

143 mutants (1 authored). 106 killed by a law on a reproducible route, 0 crashed production, **37 gaps**.

## Baseline

```text
oracle-gaps: baseline pass oracles/static-font-asset-structure.oracle.test.ts: 171 tests
oracle-gaps: baseline pass oracles/static-font-asset.oracle.test.ts: 339 tests, 60 skipped
oracle-gaps: baseline all 2 oracle files pass
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn readTables (src/typography/static-font-asset.ts)

- **not-judged**, line 35: ` bytes.length < 12 || bytes.readUInt32BE(0) !== 0x00010000 ` → ` false `
  - Key: `` src/typography/static-font-asset.ts#readTables:if-false:if ( bytes . length < 12 || bytes . readUInt32BE ( 0 ) !== 0x00010000 ) throw Error ( `Only standalone TrueType SFNT outlines are supported` ) ``; rerun: `--only typography/static-font-asset.ts:M3`
  - Make a law in `static-font-asset-verification > inter-400-normal-malformed` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-verification > inter-400-normal-malformed; static-font-asset-verification > inter-400-normal-actual-collection; static-font-asset-verification > inter-400-italic-malformed
- **not-judged**, line 35: ` || ` → ` && `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( bytes . length < 12 || bytes . readUInt32BE ( 0 ) !== 0x00010000 ) throw Error ( `Only standalone TrueType SFNT outlines are supported` ) ``; rerun: `--only typography/static-font-asset.ts:M4`
  - Make a law in `static-font-asset-verification > inter-400-normal-actual-collection` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-verification > inter-400-normal-actual-collection; static-font-asset-verification > inter-400-italic-actual-collection; static-font-asset-verification > inter-700-normal-actual-collection
- **not-infected**, line 35: ` < ` → ` <= `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( bytes . length < 12 || bytes . readUInt32BE ( 0 ) !== 0x00010000 ) throw Error ( `Only standalone TrueType SFNT outlines are supported` )~2 ``; rerun: `--only typography/static-font-asset.ts:M5`
  - Add a history whose operands are equal, where `<` and `<=` disagree. Operands seen: ` 66912 ` and ` 12 `; ` 67012 ` and ` 12 `; ` 66916 ` and ` 12 `.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-judged**, line 36: `` Error(`Only standalone TrueType SFNT outlines are support... `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Only standalone TrueType SFNT outlines are supported` ) ``; rerun: `--only typography/static-font-asset.ts:M8`
  - Make a law in `static-font-asset-verification > inter-400-normal-malformed` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-verification > inter-400-normal-malformed; static-font-asset-verification > inter-400-normal-actual-collection; static-font-asset-verification > inter-400-italic-malformed
- **branch-never-taken**, line 38: ` !count || bytes.length < 12 + count * 16 ` → ` false `
  - Key: `` src/typography/static-font-asset.ts#readTables:if-false:if ( ! count || bytes . length < 12 + count * 16 ) throw Error ( `Invalid SFNT directory` ) ``; rerun: `--only typography/static-font-asset.ts:M11`
  - Add an owner history where the condition on line 38 is true, so the branch it guards runs.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-distinguished**, line 38: ` || ` → ` && `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( ! count || bytes . length < 12 + count * 16 ) throw Error ( `Invalid SFNT directory` ) ``; rerun: `--only typography/static-font-asset.ts:M12`
  - Add an owner history where one operand of `||` on line 38 is falsy and the other is truthy, so `&&` and `||` give different results, and assert on the result.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-infected**, line 38: ` < ` → ` <= `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( ! count || bytes . length < 12 + count * 16 ) throw Error ( `Invalid SFNT directory` )~2 ``; rerun: `--only typography/static-font-asset.ts:M14`
  - Add a history whose operands are equal, where `<` and `<=` disagree. Operands seen: ` 66912 ` and ` 268 `; ` 67012 ` and ` 268 `; ` 66916 ` and ` 268 `.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-observed**, line 38: ` + ` → ` - `
  - Key: `` src/typography/static-font-asset.ts#readTables:arithmetic-swap:if ( ! count || bytes . length < 12 + count * 16 ) throw Error ( `Invalid SFNT directory` ) ``; rerun: `--only typography/static-font-asset.ts:M15`
  - Observe the value this code changes in `static-font-asset-mandatory-structure > inter-short-original`, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **unreached**, line 39: `` Error(`Invalid SFNT directory`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Invalid SFNT directory` ) ``; rerun: `--only typography/static-font-asset.ts:M16`
  - Add an owner test that runs line 39 and asserts on its result.
- **not-observed**, line 49: ` + ` → ` - `
  - Key: `` src/typography/static-font-asset.ts#readTables:arithmetic-swap:if ( result . has ( tag ) || start < 12 + count * 16 || start + length > bytes . length || spans . some ( ( [ a , b ] ) => length > 0 && start < b && start + length > a ) ) throw Error ( `Invalid SFNT table bounds` ) ``; rerun: `--only typography/static-font-asset.ts:M33`
  - Observe the value this code changes in `static-font-asset-mandatory-structure > inter-short-original`, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-distinguished**, line 51: ` spans.some(([a, b]) => length > 0 && start < b && start +... ` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:if ( result . has ( tag ) || start < 12 + count * 16 || start + length > bytes . length || spans . some ( ( [ a , b ] ) => length > 0 && start < b && start + length > a ) ) throw Error ( `Invalid SFNT table bounds` )~2 ``; rerun: `--only typography/static-font-asset.ts:M35`
  - Add an owner history where the call on line 51 returns a value that changes an asserted result when it is `undefined`, and assert on the result.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-infected**, line 51: ` > ` → ` >= `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( result . has ( tag ) || start < 12 + count * 16 || start + length > bytes . length || spans . some ( ( [ a , b ] ) => length > 0 && start < b && start + length > a ) ) throw Error ( `Invalid SFNT table bounds` )~8 ``; rerun: `--only typography/static-font-asset.ts:M38`
  - Add a history whose operands are equal, where `>` and `>=` disagree. Operands seen: ` 22470 ` and ` 0 `; ` 7244 ` and ` 0 `; ` 116 ` and ` 0 `.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-judged**, line 53: `` Error(`Invalid SFNT table bounds`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Invalid SFNT table bounds` ) ``; rerun: `--only typography/static-font-asset.ts:M41`
  - Make a law in `static-font-asset-verification > inter-400-normal-directory-bounds` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-verification > inter-400-normal-directory-bounds; static-font-asset-verification > inter-400-normal-duplicate-table; static-font-asset-verification > inter-400-italic-directory-bounds
- **not-distinguished**, line 54: ` spans.push([start, start + length]) ` → ` ; `
  - Key: ` src/typography/static-font-asset.ts#readTables:delete-call:spans . push ( [ start , start + length ] ) `; rerun: `--only typography/static-font-asset.ts:M42`
  - Add an owner history where the call on line 54 changes an asserted result when it does not run, and assert on the result.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-distinguished**, line 59: `` result.has(`gvar`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:if ( result . has ( `fvar` ) || result . has ( `gvar` ) || result . has ( `CFF ` ) || result . has ( `CFF2` ) ) throw Error ( `Variable and CFF outlines are unsupported` )~2 ``; rerun: `--only typography/static-font-asset.ts:M52`
  - Add an owner history where the call on line 59 returns a value that changes an asserted result when it is `undefined`, and assert on the result.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-distinguished**, line 60: `` result.has(`CFF `) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:if ( result . has ( `fvar` ) || result . has ( `gvar` ) || result . has ( `CFF ` ) || result . has ( `CFF2` ) ) throw Error ( `Variable and CFF outlines are unsupported` )~3 ``; rerun: `--only typography/static-font-asset.ts:M53`
  - Add an owner history where the call on line 60 returns a value that changes an asserted result when it is `undefined`, and assert on the result.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-distinguished**, line 61: `` result.has(`CFF2`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:if ( result . has ( `fvar` ) || result . has ( `gvar` ) || result . has ( `CFF ` ) || result . has ( `CFF2` ) ) throw Error ( `Variable and CFF outlines are unsupported` )~4 ``; rerun: `--only typography/static-font-asset.ts:M54`
  - Add an owner history where the call on line 61 returns a value that changes an asserted result when it is `undefined`, and assert on the result.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-judged**, line 63: `` Error(`Variable and CFF outlines are unsupported`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Variable and CFF outlines are unsupported` ) ``; rerun: `--only typography/static-font-asset.ts:M55`
  - Make a law in `static-font-asset-verification > inter-400-normal-actual-variable` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-verification > inter-400-normal-actual-variable; static-font-asset-verification > inter-400-italic-actual-variable; static-font-asset-verification > inter-700-normal-actual-variable
- **not-judged**, line 75: ` !result.has(tag) || result.get(tag)!.length < minimum ` → ` false `
  - Key: `` src/typography/static-font-asset.ts#readTables:if-false:if ( ! result . has ( tag ) || result . get ( tag ) ! . length < minimum ) throw Error ( `Required TrueType table missing or truncated` ) ``; rerun: `--only typography/static-font-asset.ts:M57`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-maxp-short` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-maxp-short; static-font-asset-mandatory-structure > inter-long-maxp-short; static-font-asset-mandatory-structure > josefin-sans-short-maxp-short
- **not-judged**, line 75: ` || ` → ` && `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( ! result . has ( tag ) || result . get ( tag ) ! . length < minimum ) throw Error ( `Required TrueType table missing or truncated` ) ``; rerun: `--only typography/static-font-asset.ts:M58`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-maxp-short` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-maxp-short; static-font-asset-mandatory-structure > inter-long-maxp-short; static-font-asset-mandatory-structure > josefin-sans-short-maxp-short
- **not-judged**, line 76: `` Error(`Required TrueType table missing or truncated`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Required TrueType table missing or truncated` ) ``; rerun: `--only typography/static-font-asset.ts:M63`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-maxp-short` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-maxp-short; static-font-asset-mandatory-structure > inter-long-maxp-short; static-font-asset-mandatory-structure > josefin-sans-short-maxp-short
- **not-infected**, line 80: ` < ` → ` <= `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( head . readUInt32BE ( 12 ) !== 0x5f0f3cf5 || head . readUInt16BE ( 18 ) < 16 || head . readUInt16BE ( 18 ) > 16384 ) throw Error ( `Invalid TrueType header` )~4 ``; rerun: `--only typography/static-font-asset.ts:M71`
  - Add a history whose operands are equal, where `<` and `<=` disagree. Operands seen: ` 2048 ` and ` 16 `; ` 1000 ` and ` 16 `; ` 15 ` and ` 16 `.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-infected**, line 81: ` > ` → ` >= `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( head . readUInt32BE ( 12 ) !== 0x5f0f3cf5 || head . readUInt16BE ( 18 ) < 16 || head . readUInt16BE ( 18 ) > 16384 ) throw Error ( `Invalid TrueType header` )~5 ``; rerun: `--only typography/static-font-asset.ts:M73`
  - Add a history whose operands are equal, where `>` and `>=` disagree. Operands seen: ` 2048 ` and ` 16384 `; ` 1000 ` and ` 16384 `; ` 16385 ` and ` 16384 `.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
- **not-judged**, line 83: `` Error(`Invalid TrueType header`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Invalid TrueType header` ) ``; rerun: `--only typography/static-font-asset.ts:M75`
  - Make a law in `static-font-asset-verification > inter-400-normal-head-upm-low` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-verification > inter-400-normal-head-upm-low; static-font-asset-verification > inter-400-normal-head-upm-high; static-font-asset-verification > inter-400-italic-head-upm-low
- **not-judged**, line 101: `` Error(`Unsupported mandatory TrueType version or data for... `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Unsupported mandatory TrueType version or data format` ) ``; rerun: `--only typography/static-font-asset.ts:M105`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-hhea-reserved-24` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-hhea-reserved-24; static-font-asset-mandatory-structure > inter-short-hhea-reserved-26; static-font-asset-mandatory-structure > inter-short-hhea-reserved-28
- **not-judged**, line 108: `` Error( `Inconsistent TrueType glyph and horizontal metric... `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Inconsistent TrueType glyph and horizontal metric counts/lengths` ) ``; rerun: `--only typography/static-font-asset.ts:M116`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-metrics-0` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-metrics-0; static-font-asset-mandatory-structure > inter-short-metrics-65535; static-font-asset-mandatory-structure > inter-short-maxp-4-0
- **not-judged**, line 114: ` loca.length < (glyphs + 1) * width ` → ` false `
  - Key: `` src/typography/static-font-asset.ts#readTables:if-false:if ( loca . length < ( glyphs + 1 ) * width ) throw Error ( `Incomplete TrueType glyph locations` ) ``; rerun: `--only typography/static-font-asset.ts:M121`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-short` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-short; static-font-asset-mandatory-structure > inter-short-loca-one-byte-short; static-font-asset-mandatory-structure > inter-long-loca-short
- **not-judged**, line 114: ` + ` → ` - `
  - Key: `` src/typography/static-font-asset.ts#readTables:arithmetic-swap:if ( loca . length < ( glyphs + 1 ) * width ) throw Error ( `Incomplete TrueType glyph locations` ) ``; rerun: `--only typography/static-font-asset.ts:M123`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-one-byte-short` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-one-byte-short; static-font-asset-mandatory-structure > inter-long-loca-one-byte-short; static-font-asset-mandatory-structure > josefin-sans-short-loca-one-byte-short
- **not-judged**, line 115: `` Error(`Incomplete TrueType glyph locations`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Incomplete TrueType glyph locations` ) ``; rerun: `--only typography/static-font-asset.ts:M124`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-short` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-short; static-font-asset-mandatory-structure > inter-short-loca-one-byte-short; static-font-asset-mandatory-structure > inter-long-loca-short
- **not-judged**, line 117: ` i <= glyphs ` → ` false `
  - Key: `` src/typography/static-font-asset.ts#readTables:loop-false:for ( let i = 0 ; i <= glyphs ; i ++ ) { const offset = locaFormat === 0 ? loca . readUInt16BE ( i * 2 ) * 2 : loca . readUInt32BE ( i * 4 ) if ( offset < previous || offset > glyf . length ) throw Error ( `Invalid TrueType glyph location bounds/order` ) previous = offset } ``; rerun: `--only typography/static-font-asset.ts:M125`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf; static-font-asset-mandatory-structure > inter-short-loca-descending-end; static-font-asset-mandatory-structure > inter-long-loca-beyond-glyf
- **not-judged**, line 117: ` <= ` → ` < `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:for ( let i = 0 ; i <= glyphs ; i ++ ) { const offset = locaFormat === 0 ? loca . readUInt16BE ( i * 2 ) * 2 : loca . readUInt32BE ( i * 4 ) if ( offset < previous || offset > glyf . length ) throw Error ( `Invalid TrueType glyph location bounds/order` ) previous = offset } ``; rerun: `--only typography/static-font-asset.ts:M126`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf; static-font-asset-mandatory-structure > inter-short-loca-descending-end; static-font-asset-mandatory-structure > inter-long-loca-beyond-glyf
- **not-judged**, line 119: ` loca.readUInt16BE(i * 2) ` → ` undefined `
  - Key: ` src/typography/static-font-asset.ts#readTables:value-undefined:const offset = locaFormat === 0 ? loca . readUInt16BE ( i * 2 ) * 2 : loca . readUInt32BE ( i * 4 ) `; rerun: `--only typography/static-font-asset.ts:M128`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf; static-font-asset-mandatory-structure > inter-short-loca-descending-end; static-font-asset-mandatory-structure > josefin-sans-short-loca-beyond-glyf
- **not-judged**, line 119: ` loca.readUInt32BE(i * 4) ` → ` undefined `
  - Key: ` src/typography/static-font-asset.ts#readTables:value-undefined:const offset = locaFormat === 0 ? loca . readUInt16BE ( i * 2 ) * 2 : loca . readUInt32BE ( i * 4 )~2 `; rerun: `--only typography/static-font-asset.ts:M129`
  - Make a law in `static-font-asset-mandatory-structure > inter-long-loca-beyond-glyf` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-long-loca-beyond-glyf; static-font-asset-mandatory-structure > inter-long-loca-descending-end; static-font-asset-mandatory-structure > josefin-sans-long-loca-beyond-glyf
- **not-judged**, line 120: ` offset < previous || offset > glyf.length ` → ` false `
  - Key: `` src/typography/static-font-asset.ts#readTables:if-false:if ( offset < previous || offset > glyf . length ) throw Error ( `Invalid TrueType glyph location bounds/order` ) ``; rerun: `--only typography/static-font-asset.ts:M131`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf; static-font-asset-mandatory-structure > inter-short-loca-descending-end; static-font-asset-mandatory-structure > inter-long-loca-beyond-glyf
- **not-judged**, line 120: ` || ` → ` && `
  - Key: `` src/typography/static-font-asset.ts#readTables:binary-swap:if ( offset < previous || offset > glyf . length ) throw Error ( `Invalid TrueType glyph location bounds/order` ) ``; rerun: `--only typography/static-font-asset.ts:M132`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts, /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf; static-font-asset-mandatory-structure > inter-short-loca-descending-end; static-font-asset-mandatory-structure > inter-long-loca-beyond-glyf
- **not-judged**, line 121: `` Error(`Invalid TrueType glyph location bounds/order`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Invalid TrueType glyph location bounds/order` ) ``; rerun: `--only typography/static-font-asset.ts:M135`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-loca-beyond-glyf; static-font-asset-mandatory-structure > inter-short-loca-descending-end; static-font-asset-mandatory-structure > inter-long-loca-beyond-glyf
- **not-judged**, line 127: `` Error(`Unsupported or truncated OS/2 version`) `` → ` undefined `
  - Key: `` src/typography/static-font-asset.ts#readTables:value-undefined:throw Error ( `Unsupported or truncated OS/2 version` ) ``; rerun: `--only typography/static-font-asset.ts:M142`
  - Make a law in `static-font-asset-mandatory-structure > inter-short-OS/2-0-5` reject the changed value.
  - Owners: /Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/night-20261128/asset/oracles/static-font-asset-structure.oracle.test.ts
  - Changed observations in: static-font-asset-mandatory-structure > inter-short-OS/2-0-5; static-font-asset-mandatory-structure > inter-short-OS/2-0-6; static-font-asset-mandatory-structure > inter-long-OS/2-0-5

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| mandatory source structure | 91 |
| source verification | 15 |