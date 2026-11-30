import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    testNamePattern: process.env.ORACLE_CASE,
    include: ["oracles/devtools-recipes.oracle.test.ts"],
    maxWorkers: 1,
    testTimeout: 60000,
    hookTimeout: 60000,
  },
})
