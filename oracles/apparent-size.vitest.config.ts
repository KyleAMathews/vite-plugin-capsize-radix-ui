import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [
      `oracles/apparent-size.oracle.test.ts`,
      `oracles/normalization-premise.oracle.test.ts`,
      `oracles/font-normalization.oracle.test.ts`,
      `oracles/code-anchors.oracle.test.ts`,
      `oracles/code-size-relationship.oracle.test.ts`,
      `oracles/font-source-build.oracle.test.ts`,
      `oracles/font-source-measure.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 60000,
  },
})
