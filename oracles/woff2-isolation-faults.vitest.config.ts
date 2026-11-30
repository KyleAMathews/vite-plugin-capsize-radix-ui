import { defineConfig } from "vitest/config"
export default defineConfig({
  cacheDir: `.cache/vite-woff2-isolation-faults`,
  test: {
    include: [
      `oracles/woff2-owned.oracle.test.ts`,
      `oracles/woff2-concurrency.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 120000,
  },
})
