import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/installed-family.oracle.test.ts`],
    testTimeout: 60000,
    hookTimeout: 60000,
    maxWorkers: 1,
  },
})
