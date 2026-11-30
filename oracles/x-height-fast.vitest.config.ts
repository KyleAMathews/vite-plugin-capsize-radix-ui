import reference from "./reference-all.vitest.config"
import { defineConfig } from "vitest/config"
export default defineConfig({
  ...reference,
  test: {
    ...reference.test,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/geometry.oracle.test.ts`,
      `oracles/theme-style.oracle.test.ts`,
      `oracles/code-anchors.oracle.test.ts`,
      `oracles/typography.oracle.test.ts`,
      `oracles/typography-surface.oracle.test.ts`,
      `oracles/prior-surface.oracle.test.ts`,
      `oracles/integration-config.oracle.test.ts`,
      `oracles/font-coverage.oracle.test.ts`,
      `oracles/font-normalization.oracle.test.ts`,
      `oracles/normalization-premise.oracle.test.ts`,
    ],
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
