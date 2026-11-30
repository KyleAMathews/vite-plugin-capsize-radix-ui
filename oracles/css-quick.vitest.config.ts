import { defineConfig } from "vitest/config"

// Inner loop for the CSS oracles: both files in parallel, reduced campaigns.
export default defineConfig({
  test: {
    include: [
      `oracles/css-lowering.oracle.test.ts`,
      `oracles/css-optimizer.oracle.test.ts`,
    ],
    env: { CSS_ORACLE_QUICK: `1` },
    maxWorkers: 2,
    testTimeout: 300000,
    hookTimeout: 120000,
  },
})
