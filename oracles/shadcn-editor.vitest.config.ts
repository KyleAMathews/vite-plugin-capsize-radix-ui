import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/demo-editor-paint.oracle.test.ts`],
    testNamePattern: process.env.ORACLE_CASE ?? /^demo-shadcn-/,
    maxWorkers: 1,
    testTimeout: 90000,
    hookTimeout: 120000,
  },
})
