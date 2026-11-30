import reference from "./reference-all.vitest.config"
import { defineConfig } from "vitest/config"
import panel from "./devtools-panel.vitest.config"
export default defineConfig({
  ...reference,
  resolve: panel.resolve,
  test: {
    ...reference.test,
    server: panel.test?.server,
    maxWorkers: 1,
    include: [
      `oracles/theme-measures.oracle.test.ts`,
      `oracles/context-quantities.oracle.test.ts`,
      `oracles/typography.oracle.test.ts`,
      `oracles/typography-surface.oracle.test.ts`,
      `oracles/prior-surface.oracle.test.ts`,
      `oracles/prose.oracle.test.ts`,
      `oracles/project-inspection.oracle.test.ts`,
      `oracles/base-ui-spacing.oracle.test.ts`,
      `oracles/devtools-state.oracle.test.ts`,
      `oracles/devtools-panel.oracle.test.tsx`,
      `oracles/responsive.oracle.test.ts`,
      `oracles/recipe-schema.oracle.test.ts`,
      `oracles/input-padding.oracle.test.ts`,
    ],
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
