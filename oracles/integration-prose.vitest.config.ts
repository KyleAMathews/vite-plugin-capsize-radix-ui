import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/integration-prose.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
