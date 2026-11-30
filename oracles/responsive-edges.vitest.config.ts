import { defineConfig } from "vitest/config"
export default defineConfig({
  test: { include: [`oracles/responsive-edges.oracle.test.ts`], maxWorkers: 1 },
})
