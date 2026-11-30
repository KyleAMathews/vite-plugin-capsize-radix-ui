import reference from "./reference-all.vitest.config"
import { defineConfig } from "vitest/config"
export default defineConfig({
  ...reference,
  test: {
    ...reference.test,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/reference-composition.oracle.test.ts`,
      `oracles/prose.oracle.test.ts`,
      `oracles/spacing-budget.oracle.test.ts`,
      `oracles/typography-surface.oracle.test.ts`,
      `oracles/prior-surface.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
