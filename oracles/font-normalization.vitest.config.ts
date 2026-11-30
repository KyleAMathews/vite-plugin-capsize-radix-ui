import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      "oracles/font-normalization.oracle.test.ts",
      "oracles/normalization-premise.oracle.test.ts",
    ],
    maxWorkers: 1,
  },
})
