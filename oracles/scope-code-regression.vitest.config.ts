import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    testNamePattern: process.env.ORACLE_CASE ?? `code-block-controls`,
    setupFiles: [
      `oracles/browser-test-setup.ts`,
      // OLD_SCOPE_EMITTER: path to a setup file that installs the old scope emitter.
      ...(process.env.OLD_SCOPE_EMITTER ? [process.env.OLD_SCOPE_EMITTER] : []),
    ],
    include: [`oracles/code-rendering.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
