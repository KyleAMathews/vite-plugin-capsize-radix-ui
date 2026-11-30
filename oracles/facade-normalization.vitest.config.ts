import reference from "./reference-all.vitest.config"
import { defineConfig } from "vitest/config"
export default defineConfig({
  ...reference,
  test: {
    ...reference.test,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/typography.oracle.test.ts`,
      `oracles/typography-surface.oracle.test.ts`,
      `oracles/prior-surface.oracle.test.ts`,
      `oracles/integration-config.oracle.test.ts`,
      `oracles/font-normalization.oracle.test.ts`,
    ],
    testNamePattern: process.env.ORACLE_CASE,
    maxWorkers: 1,
    testTimeout: 60000,
  },
})
