import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    testNamePattern: process.env.ORACLE_CASE ?? `code-block-controls`,
    setupFiles: [
      `oracles/browser-test-setup.ts`,
      ...(process.env.OLD_SCOPE_EMITTER
        ? [
            `/Users/kyle.mathews/Documents/Codex/2026-11-20/lo/work/scope-20261123/old-emitter.setup.ts`,
          ]
        : []),
    ],
    include: [`oracles/code-rendering.oracle.test.ts`],
    maxWorkers: 1,
    testTimeout: 120000,
    hookTimeout: 120000,
  },
})
