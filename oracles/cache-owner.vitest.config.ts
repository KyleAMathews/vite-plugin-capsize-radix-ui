import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/receiving-cache.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 30000,
  },
})
