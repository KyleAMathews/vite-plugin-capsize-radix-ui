import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/reference-composition.oracle.test.ts`,
      `oracles/spacing-budget.oracle.test.ts`,
    ],
    testTimeout: 60000,
    hookTimeout: 60000,
    maxWorkers: 1,
  },
})
