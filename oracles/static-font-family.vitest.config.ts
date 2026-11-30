import { defineConfig } from "vitest/config"
export default defineConfig({
  test: {
    include: [`oracles/static-font-family.oracle.test.ts`],
    maxWorkers: 1,
  },
})
