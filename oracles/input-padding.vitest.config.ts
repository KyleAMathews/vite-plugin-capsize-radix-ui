import { defineConfig } from "vitest/config"
export default defineConfig({
  test: { include: [`oracles/input-padding.oracle.test.ts`], maxWorkers: 1 },
})
