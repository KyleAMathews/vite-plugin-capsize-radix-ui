import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/font-source-build.oracle.test.ts`],
    maxWorkers: 1,
  },
})
