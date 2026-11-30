import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/devtools-state.oracle.test.ts`],
    testTimeout: 30000,
    maxWorkers: 1,
  },
})
