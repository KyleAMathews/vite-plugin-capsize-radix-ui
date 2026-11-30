import { defineConfig } from "vitest/config"
// This DOM-only receiver imports no native component/provider packages.
export default defineConfig({
  cacheDir: `.scratch-vite/isolated-source`,
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/isolated-source-consumers.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 90000,
    hookTimeout: 60000,
  },
})
