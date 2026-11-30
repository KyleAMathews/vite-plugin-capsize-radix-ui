import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/deterministic-leading.oracle.test.ts`],
    maxWorkers: 1,
  },
})
