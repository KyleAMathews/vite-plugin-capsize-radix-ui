import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/native-input-family.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
    testNamePattern:
      /fixed seed 20261123: (?:both ready catalogue|duplicate ready catalogue|same family context|partial|conflicting|different headings)$/,
  },
})
