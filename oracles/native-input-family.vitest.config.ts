import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/native-input-family.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
  },
})
