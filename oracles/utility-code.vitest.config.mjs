import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.scratch-vite/utility-code`,
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/utility-code.oracle.test.mjs`],
    maxWorkers: 1,
    testTimeout: 90000,
    hookTimeout: 60000,
  },
})
