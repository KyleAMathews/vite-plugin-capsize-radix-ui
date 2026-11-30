import { defineConfig } from "vitest/config"
import { receivingSetupProjection } from "./input-acquisition-harness"
export default defineConfig({
  plugins: [receivingSetupProjection()],
  test: {
    include: [`oracles/input-acquisition.oracle.test.ts`],
    maxWorkers: 1,
  },
})
