import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: [`oracles/code-reduced-consumer.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 900000,
    hookTimeout: 120000,
  },
})
