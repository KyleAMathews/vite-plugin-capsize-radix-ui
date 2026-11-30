import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/project-inspection.oracle.test.ts`],
    testTimeout: 30000,
    maxWorkers: 1,
  },
})
