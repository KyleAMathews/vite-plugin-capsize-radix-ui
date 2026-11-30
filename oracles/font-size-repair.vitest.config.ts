import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    testNamePattern: process.env.ORACLE_CASE,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/geometry.oracle.test.ts`,
      `oracles/theme-style.oracle.test.ts`,
      `oracles/normalization-premise.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 180000,
    hookTimeout: 60000,
  },
})
