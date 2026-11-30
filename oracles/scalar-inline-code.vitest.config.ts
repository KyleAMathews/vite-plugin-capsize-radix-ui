import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.scratch-vite/scalar-inline-code`,
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/scalar-inline-code.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 90000,
    hookTimeout: 60000,
  },
})
