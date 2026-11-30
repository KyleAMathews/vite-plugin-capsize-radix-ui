import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    testNamePattern: process.env.ORACLE_CASE,
    include: [
      `oracles/code-rendering.oracle.test.ts`,
      `oracles/mixed-scope.oracle.test.ts`,
      `oracles/integration-config.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
