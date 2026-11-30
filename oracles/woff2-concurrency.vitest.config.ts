import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.cache/vite-woff2-concurrency`,
  test: {
    include: [`oracles/woff2-concurrency.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
  },
})
