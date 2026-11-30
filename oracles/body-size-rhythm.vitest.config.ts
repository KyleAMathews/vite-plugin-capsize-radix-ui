import reference from "./reference-all.vitest.config"
import { defineConfig } from "vitest/config"
export default defineConfig({
  ...reference,
  test: {
    ...reference.test,
    include: [
      `oracles/theme-measures.oracle.test.ts`,
      `oracles/deterministic-leading.oracle.test.ts`,
      `oracles/typography.oracle.test.ts`,
      `oracles/prose.oracle.test.ts`,
      `oracles/base-ui-spacing.oracle.test.ts`,
      `oracles/integration-spacing.oracle.test.ts`,
      `oracles/context-quantities.oracle.test.ts`,
      `oracles/typography-surface.oracle.test.ts`,
      `oracles/prior-surface.oracle.test.ts`,
    ],
    maxWorkers: 1,
  },
})
