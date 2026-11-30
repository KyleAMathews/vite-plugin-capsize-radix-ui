import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/base-ui-spacing.oracle.test.ts`,
      `oracles/integration-spacing.oracle.test.ts`,
      `oracles/headless-integration.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
