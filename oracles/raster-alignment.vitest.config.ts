import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/raster-alignment.oracle.test.ts`],
    testTimeout: 60000,
    hookTimeout: 60000,
    maxWorkers: 1,
  },
})
