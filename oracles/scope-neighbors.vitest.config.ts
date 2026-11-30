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
      `oracles/headless-integration.oracle.test.ts`,

      `oracles/integration-config.oracle.test.ts`,
      `oracles/reference-composition.oracle.test.ts`,

      `oracles/context-rendering.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
