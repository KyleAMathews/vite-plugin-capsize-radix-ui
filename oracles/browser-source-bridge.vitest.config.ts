import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/browser-source-bridge.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 15000,
    hookTimeout: 15000,
  },
})
