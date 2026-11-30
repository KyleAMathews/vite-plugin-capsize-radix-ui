import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/font-source-receiving.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
