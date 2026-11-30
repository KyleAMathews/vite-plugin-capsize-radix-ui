import { owningRoot, owningProductSource } from "./oracle-owning-source"
import { defineConfig } from "vitest/config"
import { browserSource } from "./browser-source-plugin"
import { receivingSetupProjection } from "./input-acquisition-harness"
import componentConfig from "./devtools-panel.vitest.config"
export default defineConfig({
  root: owningRoot,
  plugins: [owningProductSource(), browserSource(), receivingSetupProjection()],
  resolve: componentConfig.resolve,
  test: {
    server: componentConfig.test?.server,
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [
      `oracles/*.oracle.test.ts`,
      `oracles/*.oracle.test.tsx`,
      `oracles/*.oracle.test.mjs`,
      `tests/*.test.ts`,
    ],
    testTimeout: 60000,
    hookTimeout: 60000,
    maxWorkers: 1,
  },
})
