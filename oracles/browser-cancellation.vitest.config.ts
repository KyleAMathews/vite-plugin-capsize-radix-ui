import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/browser-cancellation.oracle.test.ts`],
    testTimeout: 30000,
    hookTimeout: 30000,
    maxWorkers: 1,
  },
})
