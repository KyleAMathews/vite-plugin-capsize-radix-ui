// The reference-all suite, filtered to one planned shard's tests.
// scripts/run-oracles.mjs writes the shard's name pattern to a file and sets
// ORACLE_SHARD_PATTERN, which avoids argument-length limits for long lists.
import fs from "node:fs"
import { mergeConfig } from "vitest/config"
import base from "./reference-all.vitest.config"

const pattern = process.env.ORACLE_SHARD_PATTERN
export default mergeConfig(base, {
  test: pattern
    ? { testNamePattern: new RegExp(fs.readFileSync(pattern, `utf8`)) }
    : {},
})
