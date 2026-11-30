import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    setupFiles: [`oracles/browser-test-setup.ts`],
    include: [`oracles/integration.oracle.test.ts`],
    testNamePattern:
      /native control evidence guard|: (numeric ready|distinct body and heading fonts|distinct authored weights|normal ready|normal missing|zero spacing|nonlinear fifth step|fractional density|shallow profile|deep profile|custom oversized profile|breakpoint (519|520|521))$/,
    maxWorkers: 1,
    testTimeout: 180000,
    hookTimeout: 180000,
  },
})
