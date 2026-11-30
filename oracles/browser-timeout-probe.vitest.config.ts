import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/fixtures/browser-timeout.test.ts`],
    maxWorkers: 1,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
})
