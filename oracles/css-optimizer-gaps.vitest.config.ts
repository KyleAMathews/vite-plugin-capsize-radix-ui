import { defineConfig } from "vitest/config"

// Both oracles that own src/typography/css-optimizer.ts, for the gap check.
export default defineConfig({
  test: {
    include: [
      `oracles/css-lowering.oracle.test.ts`,
      `oracles/css-optimizer.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 900000,
    hookTimeout: 120000,
  },
})
