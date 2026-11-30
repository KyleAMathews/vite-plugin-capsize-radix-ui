import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/browser-history*.oracle.test.ts`],
    exclude: [`oracles/browser-history-receiving.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
})
