import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [
      `oracles/base-ui-spacing.oracle.test.ts`,
      `oracles/integration-spacing.oracle.test.ts`,
    ],
    maxWorkers: 1,
  },
})
