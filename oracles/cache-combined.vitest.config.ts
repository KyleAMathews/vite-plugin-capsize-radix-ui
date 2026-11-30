import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/receiving-cache.oracle.test.ts`,
      `oracles/integration-fixture-resources.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 90000,
    hookTimeout: 90000,
  },
})
