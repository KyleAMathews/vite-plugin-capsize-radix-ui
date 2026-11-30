import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/recipe-inspection.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 30000,
  },
})
