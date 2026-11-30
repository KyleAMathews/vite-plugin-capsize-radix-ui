import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [
      `oracles/single-font-resource.oracle.test.ts`,
      `oracles/shared-input-view.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 30000,
  },
})
