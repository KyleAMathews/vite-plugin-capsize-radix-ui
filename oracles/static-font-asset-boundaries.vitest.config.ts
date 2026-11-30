import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/static-font-asset-boundaries.oracle.test.ts`],
    maxWorkers: 1,
  },
})
